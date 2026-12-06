const router = require("express").Router();
const { z } = require("zod");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimit");
const c = require("../controllers/authController");

const signupSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/signup", authLimiter, validate(signupSchema), c.signup);
router.post("/login", authLimiter, validate(loginSchema), c.login);
router.post("/refresh", c.refresh);
router.post("/logout", c.logout);
router.get("/me", protect, c.me);

module.exports = router;
