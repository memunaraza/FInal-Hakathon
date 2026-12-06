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

connectDB()
  .then(() => app.listen(process.env.PORT || 5000, () => console.log("Server running")))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
