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

    const user = await User.create({ name, email: email.toLowerCase(), password, role });
    const accessToken = await issueTokens(user, res);
    res.status(201).json({ user: await publicUser(user), accessToken });
  } catch (e) {
    next(e);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password +refreshTokenHash +walletBalance");
    // same message for wrong email or wrong password (no user enumeration)
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const accessToken = await issueTokens(user, res);
    res.json({ user: await publicUser(user), accessToken });
  } catch (e) {
    next(e);
  }
};

// Refresh token rotation: every refresh gives a new refresh token; an old one stops working
exports.refresh = async (req, res, next) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(401).json({ message: "No refresh token" });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired refresh token" });
  }

  try {
    const user = await User.findById(payload.id).select("+refreshTokenHash +walletBalance");
    if (!user || user.refreshTokenHash !== sha256(token)) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }
    const accessToken = await issueTokens(user, res);
    res.json({ user: await publicUser(user), accessToken });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      let payload;
      try {
        payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      } catch (error) {
        if (!["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(error.name)) throw error;
      }
      if (payload) await User.findByIdAndUpdate(payload.id, { $unset: { refreshTokenHash: 1 } });
    }
    res.clearCookie("refreshToken", cookieOpts);
    res.json({ message: "Logged out" });
  } catch (e) {
    next(e);
  }
};

exports.me = async (req, res, next) => {
  try {
    res.json({ user: await publicUser(req.user) });
  } catch (error) {
    next(error);
  }
};
