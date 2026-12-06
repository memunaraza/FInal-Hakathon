const Booking = require("../models/Booking");
const Service = require("../models/Service");
const Counter = require("../models/Counter");
const StatusHistory = require("../models/StatusHistory");
const ProviderProfile = require("../models/ProviderProfile");
const { STATUS, TRANSITIONS } = require("../config/constants");
const { paginate } = require("../utils/queryFeatures");
const { notify, notifyMany, broadcastBooking } = require("../services/notify");
const { emitToUser } = require("../sockets");
const { refundBooking } = require("./paymentController");
const { canAccess } = require("./access");

const parties = [
  { path: "customer", select: "name" },
  { path: "provider", select: "name" },
];

// POST /api/bookings   (customer)
exports.create = async (req, res, next) => {
  try {
    const { serviceId, area, address, scheduledAt, notes } = req.body;
    const service = await Service.findOne({ _id: serviceId, active: true });
    if (!service) return res.status(404).json({ message: "Service not found" });

    // Tracking number: atomic counter per year -> SH-2026-0001, SH-2026-0002 ...
    const year = new Date().getFullYear();
    const counter = await Counter.findOneAndUpdate({ _id: `booking-${year}` }, { $inc: { seq: 1 } }, { new: true, upsert: true });
    const trackingNumber = `SH-${year}-${String(counter.seq).padStart(4, "0")}`;

    const booking = await Booking.create({
      trackingNumber,
      customer: req.user._id,
      service: service._id,
      serviceName: service.name,
      category: service.category,
      area,
      address,
      scheduledAt,
      notes,
      price: service.basePrice, // price always comes from the server
    });

    await StatusHistory.create({
      booking: booking._id, from: null, to: STATUS.REQUESTED,
      actor: req.user._id, actorRole: req.user.role, note: "Booking created",
    });

    // New-job alert for verified providers who offer this category in this area
    const profiles = await ProviderProfile.find({ status: "verified", categories: booking.category, areas: booking.area }).select("user");
    const jobData = {
      bookingId: booking._id, trackingNumber, serviceName: booking.serviceName,
      area: booking.area, scheduledAt: booking.scheduledAt,
    };
    notifyMany(profiles.map((p) => p.user), {
      type: "new_job",
      title: "New job available",
      message: `${booking.serviceName} in ${booking.area} (${trackingNumber})`,
      booking: booking._id,
      event: "job:new",
      data: jobData,
    }).catch(() => {});
    broadcastBooking(booking);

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

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Ownership: a provider is not assigned yet when accepting, every other move needs access
    if (to !== STATUS.ACCEPTED && !canAccess(user, booking)) return res.status(404).json({ message: "Booking not found" });

    // Is this move allowed, and is this role allowed to make it?
    const allowedRoles = TRANSITIONS[booking.status]?.[to];
    if (!allowedRoles) return res.status(400).json({ message: `Cannot change status from "${booking.status}" to "${to}"` });
    if (!allowedRoles.includes(user.role)) return res.status(403).json({ message: `A ${user.role} cannot set status "${to}"` });

    let updated;
    if (to === STATUS.ACCEPTED) {
      const profile = await ProviderProfile.findOne({ user: user._id, status: "verified" });
      if (!profile) return res.status(403).json({ message: "Only verified providers can accept jobs" });
      if (!profile.categories.includes(booking.category) || !profile.areas.includes(booking.area)) {
        return res.status(403).json({ message: "This job is outside your categories or areas" });
      }
      // Atomic claim: if two providers press Accept together, only one update matches
      updated = await Booking.findOneAndUpdate(
        { _id: booking._id, status: STATUS.REQUESTED, provider: null },
        { $set: { status: to, provider: user._id } },
        { new: true }
      );
      if (!updated) return res.status(409).json({ message: "This job is no longer available" });
    } else {
      // The filter includes the old status, so a parallel change makes this update match nothing
      updated = await Booking.findOneAndUpdate({ _id: booking._id, status: booking.status }, { $set: { status: to } }, { new: true });
      if (!updated) return res.status(409).json({ message: "Booking was changed by someone else, reload and try again" });
    }

    await StatusHistory.create({
      booking: booking._id, from: booking.status, to,
      actor: user._id, actorRole: user.role, note: note || "",
    });

    let result = updated;
    if (to === STATUS.CANCELLED) {
      await refundBooking(updated);
      result = await Booking.findById(updated._id);
    }

    // Tell everyone involved except the person who did it
    const recipients = [result.customer, result.provider].filter((id) => id && String(id) !== String(user._id));
    notifyMany(recipients, {
      type: "booking_update",
      title: `Booking ${to}`,
      message: `${result.trackingNumber} is now "${to}"`,
      booking: result._id,
    }).catch(() => {});
    broadcastBooking(result);

    res.json({ booking: result });
  } catch (e) {
    next(e);
  }
};
