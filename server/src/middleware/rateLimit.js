const rateLimit = require("express-rate-limit");

const base = { standardHeaders: true, legacyHeaders: false };

exports.apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, max: 600 });

// login / signup: brute force protection
exports.authLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many attempts, try again later" },
});

// public tracking page (no login): stricter
exports.publicLimiter = rateLimit({
  ...base,
  windowMs: 60 * 1000,
  max: 30,
  message: { message: "Too many requests, slow down" },
});
