const mongoose = require("mongoose");

const bookingCounterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.model("BookingCounter", bookingCounterSchema, "counters");
