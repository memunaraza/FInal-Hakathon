const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

let io = null;

/**
 * JWT-authenticated Socket.IO.
 * Client connects with:  io(API_URL, { auth: { token: accessToken } })
 *
 * Rooms:
 *   user:<userId>  every socket of that user (one account can be open on many devices)
 *   admins         all admin sockets
 *
 * Events sent by the server:
 *   notification:new  { notification, unreadCount }
 *   notification:unread { unreadCount }
 *   booking:updated   { id, trackingNumber, status, paymentStatus, updatedAt }
 *   job:new           { bookingId, trackingNumber, serviceName, area, scheduledAt }   (providers)
 *   provider:application { providerProfileId }                                          (admins)
 */
function init(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, credentials: true },
  });

  // Runs once per connection: no valid token = no connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(payload.id).select("role");
      if (!user) return next(new Error("User not found"));
      socket.user = { id: String(user._id), role: user.role };
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.user.id}`);
    if (socket.user.role === "admin") socket.join("admins");
    socket.emit("connected", { userId: socket.user.id, role: socket.user.role });
  });

  return io;
}

const emitToUser = (userId, event, payload) => io?.to(`user:${String(userId)}`).emit(event, payload);
const emitToRoom = (room, event, payload) => io?.to(room).emit(event, payload);

module.exports = { init, emitToUser, emitToRoom };
