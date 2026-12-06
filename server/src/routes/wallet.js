const router = require("express").Router();
const { z } = require("zod");
const { validate } = require("../middleware/validate");
const { protect, restrictTo } = require("../middleware/auth");
const pay = require("../controllers/paymentController");

const topupSchema = z.object({ amount: z.number().int().min(100).max(50000) });

router.use(protect, restrictTo("customer"));
router.get("/", pay.wallet);
router.post("/topup", validate(topupSchema), pay.topup);

module.exports = router;
