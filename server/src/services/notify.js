const Notification = require("../models/Notification");
const User = require("../models/User");

async function notify(userId, { type, title, message, booking }) {
  return Notification.create({ user: userId, type, title, message, booking });
}

// A failed notification must never break the main request
const notifyMany = (userIds, payload) =>
  Promise.all(userIds.map((id) => notify(id, payload).catch((e) => {
    console.error("Notification could not be saved:", e.message);
    return null;
  })));

const notifyAdmins = async (payload) => {
  const admins = await User.find({ role: "admin" }).select("_id");
  return notifyMany(admins.map((a) => a._id), payload);
};

module.exports = { notify, notifyMany, notifyAdmins };
