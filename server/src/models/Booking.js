const mongoose = require("mongoose");
const { CATEGORIES, STATUS, STATUSES } = require("../config/constants");

const bookingSchema = new mongoose.Schema(
  {
    trackingNumber: { type: String, required: true, unique: true }, // SH-2026-0001
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    serviceName: { type: String, required: true }, // snapshot, so later edits to the service do not change old bookings
    category: { type: String, enum: CATEGORIES, required: true },
    area: { type: String, required: true, lowercase: true, trim: true },
    address: { type: String, required: true, trim: true, maxlength: 200 },
    scheduledAt: { type: Date, required: true },
    notes: { type: String, default: "", maxlength: 500 },
    price: { type: Number, required: true, min: 1 }, // taken from the service on the server, never from the client
    status: { type: String, enum: STATUSES, default: STATUS.REQUESTED, index: true },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "refunded"], default: "unpaid" },
  },
  { timestamps: true }
);

bookingSchema.index({ category: 1, area: 1, status: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
