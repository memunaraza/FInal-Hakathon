// validate(schema)          -> checks req.body
// validate(schema, "query") -> checks req.query
// The parsed (cleaned) data replaces the original, so unknown fields are dropped.
exports.validate =
  (schema, source = "body") =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      });
    }
    Object.defineProperty(req, source, {
      configurable: true,
      enumerable: true,
      writable: true,
      value: result.data,
    });
    next();
  };

// Rejects malformed ids before they reach the database
exports.validId =
  (param = "id") =>
  (req, res, next) => {
    if (!/^[a-f\d]{24}$/i.test(req.params[param])) return res.status(400).json({ message: "Invalid id" });
    next();
  };
