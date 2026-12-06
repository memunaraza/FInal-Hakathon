require("dotenv").config();
const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");
const sockets = require("./sockets");

const required = ["MONGO_URI", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET", "CLIENT_URL"];
for (const k of required) {
  if (!process.env[k]) {
    console.error(`Missing env var: ${k}`);
    process.exit(1);
  }
}

// Express and Socket.IO share one HTTP server (one port)
const server = http.createServer(app);
sockets.init(server);

connectDB()
  .then(() => server.listen(process.env.PORT || 5000, () => console.log("Server running")))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
