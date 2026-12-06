// Example of a role-protected route. Copy this pattern for your feature routes.
const router = require("express").Router();
const User = require("../models/User");
const { protect, restrictTo } = require("../middleware/auth");

router.get("/users", protect, restrictTo("admin"), async (req, res, next) => {
  try {
    res.json({ users: await User.find().select("name email role createdAt") });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
