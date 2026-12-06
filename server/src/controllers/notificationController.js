const Notification = require("../models/Notification");
const { paginate } = require("../utils/queryFeatures");
const { emitToUser } = require("../sockets");

const unreadOf = (userId) => Notification.countDocuments({ user: userId, read: false });

// GET /api/notifications?read=false&page=1   -> list + unreadCount
exports.list = async (req, res, next) => {
  try {
    const result = await paginate(Notification, { user: req.user._id }, req.query, { filterFields: ["read", "type"] });
    res.json({ ...result, unreadCount: await unreadOf(req.user._id) });
  } catch (e) {
    next(e);
  }
};

// PATCH /api/notifications/:id/read   (only your own notification can be changed)
exports.markRead = async (req, res, next) => {
  try {
    const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: { read: true } }, { new: true });
    if (!n) return res.status(404).json({ message: "Notification not found" });
    const unreadCount = await unreadOf(req.user._id);
    emitToUser(req.user._id, "notification:unread", { unreadCount }); // keeps other open tabs in sync
    res.json({ notification: n, unreadCount });
  } catch (e) {
    next(e);
  }
};

// PATCH /api/notifications/read-all
exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
    emitToUser(req.user._id, "notification:unread", { unreadCount: 0 });
    res.json({ unreadCount: 0 });
  } catch (e) {
    next(e);
  }
};
