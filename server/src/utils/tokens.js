const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Wallet = require("../models/Wallet");

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

// Constant-time string comparison (used for the admin invite code)
const safeEqual = (a, b) => crypto.timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

const signAccess = (id) => jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
const signRefresh = (id) => jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

const publicUser = async (u) => {
  const result = { id: u._id, name: u.name, email: u.email, role: u.role };
  if (u.role === "customer") {
    const wallet = await Wallet.getOrCreateForUser(u);
    result.walletBalance = wallet.balance;
  }
  return result;
};

// New access + refresh token; only the HASH of the refresh token is stored in the DB
async function issueTokens(user, res) {
  const accessToken = signAccess(user._id);
  const refreshToken = signRefresh(user._id);
  user.refreshTokenHash = sha256(refreshToken);
  await user.save({ validateBeforeSave: false });
  res.cookie("refreshToken", refreshToken, { ...cookieOpts, maxAge: 7 * 24 * 60 * 60 * 1000 });
  return accessToken;
}

module.exports = { sha256, safeEqual, cookieOpts, publicUser, issueTokens };
