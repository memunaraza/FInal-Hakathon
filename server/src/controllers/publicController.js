const Booking = require("../models/Booking");
const StatusHistory = require("../models/StatusHistory");

// GET /api/public/track/:trackingNumber   (no login)
// Limited info only: no names, no address, no price, no ids.
exports.track = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ trackingNumber: req.params.trackingNumber });
    if (!booking) return res.status(404).json({ message: "Tracking number not found" });

    const history = await StatusHistory.find({ booking: booking._id }).sort({ createdAt: 1 }).select("to createdAt -_id");
    res.json({
      trackingNumber: booking.trackingNumber,
      status: booking.status,
      service: booking.serviceName,
      category: booking.category,
      area: booking.area,
      scheduledAt: booking.scheduledAt,
      history: history.map((h) => ({ status: h.to, at: h.createdAt })),
    });
  } catch (e) {
    next(e);
  }
};
