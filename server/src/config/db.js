// const mongoose = require("mongoose");

// module.exports = async function connectDB() {
//   await mongoose.connect(process.env.MONGO_URI, {
//     // Do not keep the HTTP server startup hanging for the driver's default
//     // 30 seconds when the database host or credentials are unreachable.
//     serverSelectionTimeoutMS: 10_000,
//   });
//   console.log("MongoDB connected");
// };


module.exports = async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected:", mongoose.connection.host);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};