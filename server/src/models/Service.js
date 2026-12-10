const mongoose = require("mongoose");
const { CATEGORIES } = require("../config/constants");

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    subcategory: { type: String, trim: true, maxlength: 80, default: "" },
    description: { type: String, maxlength: 500, default: "" },
    basePrice: { type: Number, required: true, min: 1 }, // PKR
    imageUrl: { type: String, trim: true, maxlength: 2048, default: "" },
    areas: [{ type: String, lowercase: true, trim: true }],
    available: { type: Boolean, default: true, index: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);
