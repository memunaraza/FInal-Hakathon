const Booking = require("../models/Booking");
const Review = require("../models/Review");
const ProviderProfile = require("../models/ProviderProfile");
const { notify } = require("../services/notify");

// POST /api/bookings/:id/review   { rating: 1-5, comment? }   (customer, completed bookings only)
exports.create = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, customer: req.user._id });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.status !== "Completed" || !booking.provider) {
      return res.status(409).json({ message: "You can review only completed bookings" });
    }

    let review;
    try {
      review = await Review.create({
        booking: booking._id, customer: req.user._id, provider: booking.provider,
        rating: req.body.rating, comment: req.body.comment,
      });
    } catch (e) {
      if (e.code === 11000) return res.status(409).json({ message: "You already reviewed this booking" });
      throw e;
    }

    // Aggregation: running sum + count on the provider profile (average = sum / count)
    await ProviderProfile.updateOne({ user: booking.provider }, { $inc: { ratingSum: review.rating, ratingCount: 1 } });

    notify(booking.provider, {
      type: "provider_review", title: "New review",
      message: `You got ${review.rating}/5 for ${booking.trackingNumber}`, booking: booking._id,
    }).catch((e) => console.error("Review notification could not be saved:", e.message));

    res.status(201).json({ review });
  } catch (e) {
    next(e);
  }
};
