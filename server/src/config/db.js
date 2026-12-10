const mongoose = require("mongoose");

module.exports = async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, {
    // Do not keep the HTTP server startup hanging for the driver's default
    // 30 seconds when the database host or credentials are unreachable.
    serverSelectionTimeoutMS: 10_000,
  });
  console.log("MongoDB connected");
};
