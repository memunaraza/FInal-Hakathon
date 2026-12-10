const Booking = require("../models/Booking");
const Service = require("../models/Service");
const BookingCounter = require("../models/BookingCounter");
const StatusHistory = require("../models/StatusHistory");
const ProviderProfile = require("../models/ProviderProfile");
const { STATUS, TRANSITIONS } = require("../config/constants");
const { paginate } = require("../utils/queryFeatures");
const { notify, notifyMany } = require("../services/notify");
const { refundBooking } = require("./paymentController");
const { canAccess } = require("./access");
const { withMongoTransaction } = require("../utils/transactions");

const parties = [
  { path: "customer", select: "name" },
  { path: "provider", select: "name" },
];

// POST /api/bookings   (customer)
exports.create = async (req, res, next) => {
  try {
    const { serviceId, area, address, scheduledAt, notes } = req.body;
    const year = new Date().getFullYear();
    const { booking, providerIds } = await withMongoTransaction(async (session) => {
      const service = await Service.findOne({
        _id: serviceId,
        active: true,
        available: true,
        $or: [{ areas: area }, { areas: { $size: 0 } }],
      }).session(session);
      if (!service) throw Object.assign(new Error("Service not found or unavailable in this area"), { status: 404 });

      const counter = await BookingCounter.findOneAndUpdate(
        { _id: `booking-${year}` },
        { $inc: { seq: 1 } },
        { new: true, upsert: true, session }
      );
      const trackingNumber = `SH-${year}-${String(counter.seq).padStart(4, "0")}`;
      const [createdBooking] = await Booking.create([{
        trackingNumber,
        customer: req.user._id,
        service: service._id,
        serviceName: service.name,
        category: service.category,
        area,
        address,
        scheduledAt,
        notes,
        price: service.basePrice,
      }], { session });

      await StatusHistory.create([{
        booking: createdBooking._id,
        from: null,
        to: STATUS.REQUESTED,
        actor: req.user._id,
        actorRole: req.user.role,
        note: "Booking created",
      }], { session });

      const profiles = await ProviderProfile.find({
        status: "verified",
        categories: createdBooking.category,
        areas: createdBooking.area,
      }).select("user").session(session);
      return { booking: createdBooking, providerIds: profiles.map((profile) => profile.user) };
    });

    // New-job alert for verified providers who offer this category in this area
    notifyMany(providerIds, {
      type: "new_job",
      title: "New job available",
      message: `${booking.serviceName} in ${booking.area} (${booking.trackingNumber})`,
      booking: booking._id,
    }).catch((e) => console.error("New booking notifications could not be saved:", e.message));

    res.status(201).json({ booking });
  } catch (e) {
    next(e);
  }
};

// GET /api/bookings?status=&category=&area=&search=&page=&limit=
//   customer -> own bookings
//   provider -> bookings assigned to them;  ?scope=available -> open jobs matching their categories/areas
//   admin    -> everything
exports.list = async (req, res, next) => {
  try {
    const user = req.user;
    let base = {};
    let select;

    if (user.role === "customer") {
      base = { customer: user._id };
    } else if (user.role === "provider") {
      if (req.query.scope === "available") {
        const profile = await ProviderProfile.findOne({ user: user._id, status: "verified" });
        if (!profile) return res.status(403).json({ message: "Only verified providers can see available jobs" });
        base = { status: STATUS.REQUESTED, provider: null, category: { $in: profile.categories }, area: { $in: profile.areas } };
        select = "-address -notes"; // customer's exact address is shared only after accepting
      } else {
        base = { provider: user._id };
      }
    }

    res.json(
      await paginate(Booking, base, req.query, {
        searchFields: ["trackingNumber", "serviceName"],
        filterFields: ["status", "category", "area", "paymentStatus"],
        sortFields: ["createdAt", "scheduledAt", "price"],
        populate: parties,
        select,
      })
    );
  } catch (e) {
    next(e);
  }
};

// GET /api/bookings/:id
exports.getOne = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    // 404 (not 403) so nobody can probe which ids exist
    if (!booking || !canAccess(req.user, booking)) return res.status(404).json({ message: "Booking not found" });

    const [history, profile] = await Promise.all([
      StatusHistory.find({ booking: booking._id }).sort({ createdAt: 1 }).select("from to actorRole note createdAt"),
      booking.provider ? ProviderProfile.findOne({ user: booking.provider }).select("status ratingSum ratingCount") : null,
    ]);
    await booking.populate(parties);

    res.json({
      booking,
      history,
      providerInfo: profile
        ? {
            verified: profile.status === "verified",
            rating: profile.ratingCount ? Number((profile.ratingSum / profile.ratingCount).toFixed(1)) : null,
            ratingCount: profile.ratingCount,
          }
        : null,
    });
  } catch (e) {
    next(e);
  }
};

// PATCH /api/bookings/:id/status   { status, note? }
exports.updateStatus = async (req, res, next) => {
  try {
    const { status: to, note } = req.body;
    const user = req.user;

    const result = await withMongoTransaction(async (session) => {
      const booking = await Booking.findById(req.params.id).session(session);
      if (!booking) throw Object.assign(new Error("Booking not found"), { status: 404 });

      if (to !== STATUS.ACCEPTED && !canAccess(user, booking)) {
        throw Object.assign(new Error("Booking not found"), { status: 404 });
      }

      const allowedRoles = TRANSITIONS[booking.status]?.[to];
      if (!allowedRoles) {
        throw Object.assign(new Error(`Cannot change status from "${booking.status}" to "${to}"`), { status: 400 });
      }
      if (!allowedRoles.includes(user.role)) {
        throw Object.assign(new Error(`A ${user.role} cannot set status "${to}"`), { status: 403 });
      }

      const filter = { _id: booking._id, status: booking.status };
      const update = { $set: { status: to } };
      if (to === STATUS.ACCEPTED) {
        const profile = await ProviderProfile.findOne({ user: user._id, status: "verified" }).session(session);
        if (!profile) throw Object.assign(new Error("Only verified providers can accept jobs"), { status: 403 });
        if (!profile.categories.includes(booking.category) || !profile.areas.includes(booking.area)) {
          throw Object.assign(new Error("This job is outside your categories or areas"), { status: 403 });
        }
        filter.provider = null;
        update.$set.provider = user._id;
      }

      const updated = await Booking.findOneAndUpdate(filter, update, { new: true, session });
      if (!updated) {
        const message = to === STATUS.ACCEPTED
          ? "This job is no longer available"
          : "Booking was changed by someone else, reload and try again";
        throw Object.assign(new Error(message), { status: 409 });
      }

      await StatusHistory.create([{
        booking: booking._id,
        from: booking.status,
        to,
        actor: user._id,
        actorRole: user.role,
        note: note || "",
      }], { session });
      if (to === STATUS.CANCELLED) await refundBooking(updated, session);
      return Booking.findById(updated._id).session(session);
    });

    // Tell everyone involved except the person who did it
    const recipients = [result.customer, result.provider].filter((id) => id && String(id) !== String(user._id));
    notifyMany(recipients, {
      type: "booking_update",
      title: `Booking ${to}`,
      message: `${result.trackingNumber} is now "${to}"`,
      booking: result._id,
    }).catch((e) => console.error("Booking update notifications could not be saved:", e.message));
    res.json({ booking: result });
  } catch (e) {
    if (e.status) return res.status(e.status).json({ message: e.message });
    next(e);
  }
};
