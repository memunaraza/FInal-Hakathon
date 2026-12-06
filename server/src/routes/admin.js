const router = require("express").Router();
const { z } = require("zod");
const { validate, validId } = require("../middleware/validate");
const { protect, restrictTo } = require("../middleware/auth");
const c = require("../controllers/adminController");

const rejectSchema = z.object({ reason: z.string().trim().min(3).max(300) });

// every admin route: logged in AND role = admin
router.use(protect, restrictTo("admin"));

router.get("/stats", c.stats);
router.get("/users", c.listUsers);
router.get("/bookings", c.listBookings);
router.get("/bookings/export.csv", c.exportBookings);

router.get("/providers", c.listProviders);
router.patch("/providers/:id/verify", validId(), c.verifyProvider);
router.patch("/providers/:id/reject", validId(), validate(rejectSchema), c.rejectProvider);

module.exports = router;
