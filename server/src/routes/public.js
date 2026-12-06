const router = require("express").Router();
const { publicLimiter } = require("../middleware/rateLimit");
const c = require("../controllers/publicController");

router.get("/track/:trackingNumber", publicLimiter, (req, res, next) => {
  if (!/^SH-\d{4}-\d{4,}$/.test(req.params.trackingNumber)) return res.status(400).json({ message: "Invalid tracking number" });
  next();
}, c.track);

module.exports = router;
