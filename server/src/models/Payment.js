const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    // unique: a booking can only ever have ONE payment, even if two requests arrive at the same time
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    amount: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ["pending", "paid", "refunded"], default: "pending" },
    idempotencyKey: { type: String, required: true },
    receiptNo: String,
    paidAt: Date,
    refundedAt: Date,
  },
  { timestamps: true }
);

// Same customer + same key = same payment (retry-safe)
paymentSchema.index({ customer: 1, idempotencyKey: 1 }, { unique: true });

module.exports = mongoose.model("Payment", paymentSchema);
