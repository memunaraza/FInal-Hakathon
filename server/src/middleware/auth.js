const jwt = require("jsonwebtoken");
const User = require("../models/User");

// 1) Authentication: valid access token -> req.user (loaded fresh from the DB, so a deleted user is locked out)
exports.protect = async (req, res, next) => {
  let payload;
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Not authenticated" });

  try {
    payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const user = await User.findById(payload.id).select("+walletBalance");
    if (!user) return res.status(401).json({ message: "User no longer exists" });

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

// 2) Role check: restrictTo("admin"), restrictTo("customer", "admin")
// 3) Ownership checks live in the controllers (canAccess in bookingController), because they need the document.
exports.restrictTo =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: "Forbidden" });
    next();
  };
