const mongoose = require("mongoose");
const { CATEGORIES } = require("../config/constants");

const documentSchema = new mongoose.Schema({
  label: { type: String, maxlength: 80 },
  publicId: { type: String, required: true }, // Cloudinary id (file is stored as "authenticated" = private)
  format: String,
  resourceType: { type: String, default: "image" },
});

const providerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    categories: [{ type: String, enum: CATEGORIES }],
    areas: [{ type: String, lowercase: true, trim: true }],
    bio: { type: String, maxlength: 500, default: "" },
    experienceYears: { type: Number, min: 0, max: 60, default: 0 },
    documents: [documentSchema],

    status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending", index: true },
    rejectionReason: { type: String, maxlength: 300 },
    verifiedAt: Date,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Rating aggregation (updated with $inc when a review is added)
    ratingSum: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ProviderProfile", providerProfileSchema);
