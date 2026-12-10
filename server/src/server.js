require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const required = ["MONGO_URI", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET", "CLIENT_URL"];
for (const k of required) {
  if (!process.env[k]) {
    console.error(`Missing env var: ${k}`);
    process.exit(1);
  }
}
if (
  process.env.JWT_ACCESS_SECRET.length < 32 ||
  process.env.JWT_REFRESH_SECRET.length < 32 ||
  process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET
) {
  console.error("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different values of at least 32 characters");
  process.exit(1);
}

// A placeholder value passes the required-variable check but leaves Mongoose
// waiting for a connection that can never succeed. Fail fast with an actionable
// message instead.
if (!/^mongodb(?:\+srv)?:\/\//i.test(process.env.MONGO_URI.trim())) {
  console.error("MONGO_URI must start with mongodb:// or mongodb+srv://");
  process.exit(1);
}

connectDB()
  .then(() => {
    const server = app.listen(process.env.PORT || 5000, () => console.log("Server running"));
    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(`Port ${process.env.PORT || 5000} is already in use. Stop the other server or set PORT to a free port.`);
      } else {
        console.error("HTTP server error:", error);
      }
      process.exit(1);
    });
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
