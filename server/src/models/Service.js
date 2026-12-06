const mongoose = require("mongoose");
const { CATEGORIES } = require("../config/constants");

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    description: { type: String, maxlength: 500, default: "" },
    basePrice: { type: Number, required: true, min: 1 }, // PKR
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);
