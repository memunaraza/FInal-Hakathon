const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sha256, safeEqual, cookieOpts, publicUser, issueTokens } = require("../utils/tokens");

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, role, inviteCode } = req.body;

    // Admin accounts can only be created with the secret invite code from the server .env
    if (role === "admin") {
      const expected = process.env.ADMIN_INVITE_CODE;
      if (!expected || !safeEqual(inviteCode || "", expected)) {
        return res.status(403).json({ message: "Invalid invite code" });
      }
    }

    const user = await User.create({ name, email, password, role });
    const accessToken = await issueTokens(user, res);
    res.status(201).json({ user: publicUser(user), accessToken });
  } catch (e) {
    next(e);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password +refreshTokenHash");
    // same message for wrong email or wrong password (no user enumeration)
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const accessToken = await issueTokens(user, res);
    res.json({ user: publicUser(user), accessToken });
  } catch (e) {
    next(e);
  }
};

// Refresh token rotation: every refresh gives a new refresh token; an old one stops working
exports.refresh = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.id).select("+refreshTokenHash");
    if (!user || user.refreshTokenHash !== sha256(token)) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }
    const accessToken = await issueTokens(user, res);
    res.json({ user: publicUser(user), accessToken });
  } catch {
    res.status(401).json({ message: "Invalid or expired refresh token" });
  }
};

exports.logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      try {
        const { id } = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        await User.findByIdAndUpdate(id, { $unset: { refreshTokenHash: 1 } });
      } catch {}
    }
    res.clearCookie("refreshToken", cookieOpts);
    res.json({ message: "Logged out" });
  } catch (e) {
    next(e);
  }
};

exports.me = (req, res) => res.json({ user: publicUser(req.user) });
