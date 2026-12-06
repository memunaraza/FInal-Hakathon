exports.notFound = (req, res) => res.status(404).json({ message: "Route not found" });

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: "Email already registered" });
  res.status(err.status || 500).json({
    message: process.env.NODE_ENV === "production" ? "Something went wrong" : err.message,
  });
};
