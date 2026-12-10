const mongoose = require("mongoose");

const walletTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["topup", "payment", "refund"], required: true },
    amount: { type: Number, required: true, min: 1 }, // always positive; "type" tells the direction
    balanceAfter: { type: Number, required: true, min: 0 },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    note: { type: String, maxlength: 200 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model("WalletTransaction", walletTransactionSchema);
