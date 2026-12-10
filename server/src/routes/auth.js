const router = require("express").Router();
const { z } = require("zod");
const { validate } = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimit");
const c = require("../controllers/authController");

const signupSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(100),
  role: z.enum(["customer", "provider", "admin"]).default("customer"),
  inviteCode: z.string().max(100).optional(),
});
const loginSchema = z.object({ email: z.string().trim().email().transform((email) => email.toLowerCase()), password: z.string().min(1) });

router.post("/signup", authLimiter, validate(signupSchema), c.signup);
router.post("/login", authLimiter, validate(loginSchema), c.login);
router.post("/refresh", c.refresh);
router.post("/logout", c.logout);
router.get("/me", protect, c.me);

module.exports = router;
