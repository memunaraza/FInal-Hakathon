const mongoose = require("mongoose");

// One document per sequence, e.g. { _id: "booking-2026", seq: 12 }
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.model("Counter", counterSchema);
