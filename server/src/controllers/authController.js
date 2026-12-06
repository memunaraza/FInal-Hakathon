const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

const signAccess = (id) =>
  jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
const signRefresh = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

async function issueTokens(user, res) {
  const accessToken = signAccess(user._id);
  const refreshToken = signRefresh(user._id);
  user.refreshTokenHash = sha256(refreshToken);
  await user.save({ validateBeforeSave: false });
  res.cookie("refreshToken", refreshToken, cookieOpts);
  return accessToken;
}

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    // role is never taken from the client: everyone starts as "user"
    const user = await User.create({ name, email, password });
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
    // same message for wrong email or password (no user enumeration)
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const accessToken = await issueTokens(user, res);
    res.json({ user: publicUser(user), accessToken });
  } catch (e) {
    next(e);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.id).select("+refreshTokenHash");
    if (!user || user.refreshTokenHash !== sha256(token)) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }
    const accessToken = await issueTokens(user, res); // rotation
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
