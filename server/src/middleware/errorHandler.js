exports.notFound = (req, res) => res.status(404).json({ message: "Route not found" });

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err.code === 11000) {
    status = 409;
    message = "Duplicate value: already exists";
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  } else if (err.code === "LIMIT_FILE_SIZE") {
    status = 400;
    message = "File is too large (max 3 MB)";
  } else if (err.name === "MulterError") {
    status = 400;
  }

  if (status >= 500) console.error(err);
  // never leak internal error text for 5xx in production
  const safe = status < 500 || process.env.NODE_ENV !== "production";
  res.status(status).json({ message: safe ? message : "Something went wrong" });
};
