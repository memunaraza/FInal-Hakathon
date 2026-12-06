const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const User = require("../models/User");
const WalletTransaction = require("../models/WalletTransaction");
const ProviderProfile = require("../models/ProviderProfile");
const { paginate } = require("../utils/queryFeatures");
const { notify, broadcastBooking } = require("../services/notify");
const { canAccess } = require("./access");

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
 *  3. The wallet is debited with ONE atomic update that also checks the balance
 *     (findOneAndUpdate with walletBalance >= amount), so it can never go negative.
 */
exports.payBooking = async (req, res, next) => {
  try {
    const key = req.get("Idempotency-Key");
    if (!key || !KEY_FORMAT.test(key)) {
      return res.status(400).json({ message: "Idempotency-Key header is required (8-100 chars: letters, numbers, - _)" });
    }

    // 1) Retry of a request we already handled?
    const existing = await Payment.findOne({ customer: req.user._id, idempotencyKey: key });
    if (existing) return replay(res, req, existing);

    const booking = await Booking.findOne({ _id: req.params.id, customer: req.user._id });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.status === "Cancelled") return res.status(409).json({ message: "Cancelled bookings cannot be paid" });
    if (booking.paymentStatus !== "unpaid") return res.status(409).json({ message: "Booking is already paid" });

    // 2) Reserve the payment (unique indexes decide the winner if two requests race)
    let payment;
    try {
      payment = await Payment.create({
        booking: booking._id,
        customer: req.user._id,
        provider: booking.provider,
        amount: booking.price,
        status: "pending",
        idempotencyKey: key,
      });
    } catch (e) {
      if (e.code !== 11000) throw e;
      const again = await Payment.findOne({ customer: req.user._id, idempotencyKey: key });
      if (again) return replay(res, req, again);
      return res.status(409).json({ message: "A payment for this booking already exists" });
    }

    // 3) Atomic debit (fails when the balance is too low)
    const debited = await User.findOneAndUpdate(
      { _id: req.user._id, walletBalance: { $gte: booking.price } },
      { $inc: { walletBalance: -booking.price } },
      { new: true }
    );
    if (!debited) {
      await Payment.deleteOne({ _id: payment._id }); // free the key, user can top up and retry
      return res.status(402).json({ message: "Insufficient wallet balance", balance: req.user.walletBalance, required: booking.price });
    }

    payment.status = "paid";
    payment.paidAt = new Date();
    payment.receiptNo = `RC-${booking.trackingNumber}`;
    await payment.save();

    booking.paymentStatus = "paid";
    await Booking.updateOne({ _id: booking._id }, { $set: { paymentStatus: "paid" } });
    await WalletTransaction.create({
      user: req.user._id, type: "payment", amount: booking.price, balanceAfter: debited.walletBalance,
      booking: booking._id, payment: payment._id, note: `Payment for ${booking.trackingNumber}`,
    });

    const fresh = await Booking.findById(booking._id);
    broadcastBooking(fresh);
    if (booking.provider) {
      notify(booking.provider, {
        type: "payment", title: "Payment received",
        message: `Customer paid PKR ${booking.price} for ${booking.trackingNumber}`, booking: booking._id,
      }).catch(() => {});
    }

    res.status(201).json(paymentBody(payment, debited.walletBalance));
  } catch (e) {
    next(e);
  }
};

async function replay(res, req, payment) {
  if (String(payment.booking) !== req.params.id) {
    return res.status(409).json({ message: "This Idempotency-Key was already used for a different booking" });
  }
  if (payment.status === "pending") {
    return res.status(409).json({ message: "This payment is still being processed, retry in a moment" });
  }
  const user = await User.findById(req.user._id).select("walletBalance");
  res.set("Idempotent-Replay", "true");
  return res.status(200).json(paymentBody(payment, user.walletBalance));
}

// Used by booking cancellation: gives the money back exactly once.
exports.refundBooking = async (booking) => {
  if (booking.paymentStatus !== "paid") return null;
  // flips paid -> refunded atomically, so two cancellations cannot refund twice
  const payment = await Payment.findOneAndUpdate(
    { booking: booking._id, status: "paid" },
    { $set: { status: "refunded", refundedAt: new Date() } },
    { new: true }
  );
  if (!payment) return null;

  const customer = await User.findByIdAndUpdate(booking.customer, { $inc: { walletBalance: payment.amount } }, { new: true });
  await WalletTransaction.create({
    user: booking.customer, type: "refund", amount: payment.amount, balanceAfter: customer.walletBalance,
    booking: booking._id, payment: payment._id, note: `Refund for ${booking.trackingNumber}`,
  });
  await Booking.updateOne({ _id: booking._id }, { $set: { paymentStatus: "refunded" } });
  return payment;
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
    res.json({ balance: req.user.walletBalance, ...history });
  } catch (e) {
    next(e);
  }
};

// POST /api/wallet/topup   (simulated money: there is no real payment gateway)
exports.topup = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { $inc: { walletBalance: amount } }, { new: true });
    await WalletTransaction.create({
      user: user._id, type: "topup", amount, balanceAfter: user.walletBalance, note: "Simulated top-up",
    });
    res.status(201).json({ balance: user.walletBalance });
  } catch (e) {
    next(e);
  }
};
