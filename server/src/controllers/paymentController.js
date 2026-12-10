const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");
const ProviderProfile = require("../models/ProviderProfile");
const { paginate } = require("../utils/queryFeatures");
const { notify } = require("../services/notify");
const { canAccess } = require("./access");
const { withMongoTransaction } = require("../utils/transactions");

const KEY_FORMAT = /^[A-Za-z0-9_-]{8,100}$/;

const paymentBody = (payment, balance) => ({
  payment: {
    id: payment._id,
    booking: payment.booking,
    amount: payment.amount,
    status: payment.status,
    receiptNo: payment.receiptNo,
    paidAt: payment.paidAt,
  },
  balance,
});

/**
 * POST /api/bookings/:id/pay          header:  Idempotency-Key: <unique string per payment attempt>
 *
 * Why this cannot double charge:
 *  1. Same customer + same key  -> the stored result is returned again (a retry does nothing new).
 *  2. Payment.booking is unique -> two parallel requests with DIFFERENT keys still create only one payment.
 *  3. The wallet debit, payment, booking and ledger entry commit in one transaction.
 */
exports.payBooking = async (req, res, next) => {
  try {
    const key = req.get("Idempotency-Key");
    if (!key || !KEY_FORMAT.test(key)) {
      return res.status(400).json({ message: "Idempotency-Key header is required (8-100 chars: letters, numbers, - _)" });
    }

    const existing = await Payment.findOne({ customer: req.user._id, idempotencyKey: key });
    if (existing) return replay(res, req, existing);

    const result = await withMongoTransaction(async (session) => {
      const booking = await Booking.findOne({ _id: req.params.id, customer: req.user._id }).session(session);
      if (!booking) throw Object.assign(new Error("Booking not found"), { status: 404 });
      if (booking.status === "Cancelled") throw Object.assign(new Error("Cancelled bookings cannot be paid"), { status: 409 });
      if (booking.paymentStatus !== "unpaid") throw Object.assign(new Error("Booking is already paid"), { status: 409 });

      const payment = new Payment({
        booking: booking._id,
        customer: req.user._id,
        provider: booking.provider,
        amount: booking.price,
        status: "pending",
        idempotencyKey: key,
      });
      await payment.save({ session });

      const wallet = await Wallet.getOrCreateForUser(req.user, session);
      const debited = await Wallet.findOneAndUpdate(
        { _id: wallet._id, balance: { $gte: booking.price } },
        { $inc: { balance: -booking.price } },
        { new: true, session }
      );
      if (!debited) {
        throw Object.assign(new Error("Insufficient wallet balance"), {
          status: 402,
          balance: wallet.balance,
          required: booking.price,
        });
      }

      payment.status = "paid";
      payment.paidAt = new Date();
      payment.receiptNo = `RC-${booking.trackingNumber}`;
      await payment.save({ session });
      const bookingUpdate = await Booking.updateOne(
        { _id: booking._id, paymentStatus: "unpaid" },
        { $set: { paymentStatus: "paid" } },
        { session }
      );
      if (bookingUpdate.modifiedCount !== 1) {
        throw Object.assign(new Error("Booking was already paid"), { status: 409 });
      }
      await WalletTransaction.create([{
        user: req.user._id,
        type: "payment",
        amount: booking.price,
        balanceAfter: debited.balance,
        booking: booking._id,
        payment: payment._id,
        note: `Payment for ${booking.trackingNumber}`,
      }], { session });
      return { booking, payment, balance: debited.balance };
    });

    notify(req.user._id, {
      type: "payment",
      title: "Payment confirmed",
      message: `PKR ${result.payment.amount} paid for ${result.booking.trackingNumber}`,
      booking: result.booking._id,
    }).catch((e) => console.error("Payment notification could not be saved:", e.message));
    if (result.booking.provider) {
      notify(result.booking.provider, {
        type: "payment",
        title: "Payment received",
        message: `Customer paid PKR ${result.payment.amount} for ${result.booking.trackingNumber}`,
        booking: result.booking._id,
      }).catch((e) => console.error("Payment notification could not be saved:", e.message));
    }
    return res.status(201).json(paymentBody(result.payment, result.balance));
  } catch (e) {
    if (e.status === 402) {
      return res.status(402).json({ message: e.message, balance: e.balance, required: e.required });
    }
    if (e.code === 11000) {
      const again = await Payment.findOne({ customer: req.user._id, idempotencyKey: req.get("Idempotency-Key") });
      if (again) return replay(res, req, again);
      return res.status(409).json({ message: "A payment for this booking already exists" });
    }
    if (e.status) return res.status(e.status).json({ message: e.message });
    return next(e);
  }
};

async function replay(res, req, payment) {
  if (String(payment.booking) !== req.params.id) {
    return res.status(409).json({ message: "This Idempotency-Key was already used for a different booking" });
  }
  if (payment.status === "pending") {
    return res.status(409).json({ message: "This payment is still being processed, retry in a moment" });
  }
  const wallet = await Wallet.getOrCreateForUser(req.user);
  res.set("Idempotent-Replay", "true");
  return res.status(200).json(paymentBody(payment, wallet.balance));
}

// Used by booking cancellation: gives the money back exactly once.
exports.refundBooking = async (booking, session) => {
  if (booking.paymentStatus !== "paid") return null;
  const refund = async (transactionSession) => {
    const payment = await Payment.findOneAndUpdate(
      { booking: booking._id, status: "paid" },
      { $set: { status: "refunded", refundedAt: new Date() } },
      { new: true, session: transactionSession }
    );
    if (!payment) throw new Error("Paid booking has no refundable payment record");
    const wallet = await Wallet.findOneAndUpdate(
      { user: booking.customer },
      { $inc: { balance: payment.amount } },
      { new: true, session: transactionSession }
    );
    if (!wallet) throw new Error("Customer wallet not found while refunding payment");
    await WalletTransaction.create([{
      user: booking.customer,
      type: "refund",
      amount: payment.amount,
      balanceAfter: wallet.balance,
      booking: booking._id,
      payment: payment._id,
      note: `Refund for ${booking.trackingNumber}`,
    }], { session: transactionSession });
    await Booking.updateOne({ _id: booking._id }, { $set: { paymentStatus: "refunded" } }, { session: transactionSession });
    return payment;
  };
  return session ? refund(session) : withMongoTransaction(refund);
};

// GET /api/bookings/:id/receipt
exports.receipt = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("customer", "name").populate("provider", "name");
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (!canAccess(req.user, { customer: booking.customer._id, provider: booking.provider?._id })) {
      return res.status(404).json({ message: "Booking not found" });
    }
    const payment = await Payment.findOne({ booking: booking._id, status: { $in: ["paid", "refunded"] } });
    if (!payment) return res.status(404).json({ message: "No payment for this booking yet" });

    const profile = booking.provider ? await ProviderProfile.findOne({ user: booking.provider._id }).select("status") : null;
    res.json({
      receipt: {
        receiptNo: payment.receiptNo,
        trackingNumber: booking.trackingNumber,
        service: booking.serviceName,
        category: booking.category,
        area: booking.area,
        scheduledAt: booking.scheduledAt,
        bookingStatus: booking.status,
        amount: payment.amount,
        currency: "PKR",
        method: "Sahulat Wallet (simulated)",
        paymentStatus: payment.status, // paid | refunded
        paidAt: payment.paidAt,
        refundedAt: payment.refundedAt,
        customer: booking.customer.name,
        provider: booking.provider ? { name: booking.provider.name, verified: profile?.status === "verified" } : null,
      },
    });
  } catch (e) {
    next(e);
  }
};

// ---------------- wallet ----------------
// GET /api/wallet
exports.wallet = async (req, res, next) => {
  try {
    const history = await paginate(WalletTransaction, { user: req.user._id }, req.query, {
      filterFields: ["type"],
      select: "type amount balanceAfter booking note createdAt",
    });
    const wallet = await Wallet.getOrCreateForUser(req.user);
    res.json({ balance: wallet.balance, ...history });
  } catch (e) {
    next(e);
  }
};

// POST /api/wallet/topup   (simulated money: there is no real payment gateway)
exports.topup = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const wallet = await withMongoTransaction(async (session) => {
      const current = await Wallet.getOrCreateForUser(req.user, session);
      const updated = await Wallet.findByIdAndUpdate(current._id, { $inc: { balance: amount } }, { new: true, session });
      await WalletTransaction.create([{
        user: req.user._id, type: "topup", amount, balanceAfter: updated.balance, note: "Simulated top-up",
      }], { session });
      return updated;
    });
    res.status(201).json({ balance: wallet.balance });
  } catch (e) {
    next(e);
  }
};
