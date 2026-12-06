const Notification = require("../models/Notification");
const User = require("../models/User");
const { emitToUser, emitToRoom } = require("../sockets");

// Saves the notification in MongoDB AND pushes it live over the socket.
async function notify(userId, { type, title, message, booking, event, data }) {
  const notification = await Notification.create({ user: userId, type, title, message, booking });
  const unreadCount = await Notification.countDocuments({ user: userId, read: false });
  emitToUser(userId, "notification:new", { notification, unreadCount });
  if (event) emitToUser(userId, event, data);
  return notification;
}

// A failed notification must never break the main request
const notifyMany = (userIds, payload) =>
  Promise.all(userIds.map((id) => notify(id, payload).catch((e) => console.error("notify failed:", e.message))));

const notifyAdmins = async (payload) => {
  const admins = await User.find({ role: "admin" }).select("_id");
  return notifyMany(admins.map((a) => a._id), payload);
};

// Live status change for customer, assigned provider and admins
function broadcastBooking(b) {
  const payload = {
    id: b._id,
    trackingNumber: b.trackingNumber,
    status: b.status,
    paymentStatus: b.paymentStatus,
    updatedAt: b.updatedAt,
  };
  emitToUser(b.customer, "booking:updated", payload);
  if (b.provider) emitToUser(b.provider, "booking:updated", payload);
  emitToRoom("admins", "booking:updated", payload);
}

module.exports = { notify, notifyMany, notifyAdmins, broadcastBooking };
