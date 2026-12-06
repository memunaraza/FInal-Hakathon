const router = require("express").Router();
const { z } = require("zod");
const { validate, validId } = require("../middleware/validate");
const { protect, restrictTo } = require("../middleware/auth");
const { STATUSES } = require("../config/constants");
const c = require("../controllers/bookingController");
const pay = require("../controllers/paymentController");
const review = require("../controllers/reviewController");

const createSchema = z.object({
  serviceId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid service id"),
  area: z.string().trim().min(2).max(60).transform((s) => s.toLowerCase()),
  address: z.string().trim().min(5).max(200),
  scheduledAt: z.coerce.date().refine((d) => d.getTime() > Date.now(), { message: "scheduledAt must be in the future" }),
  notes: z.string().trim().max(500).optional().default(""),
});
const statusSchema = z.object({
  status: z.enum(STATUSES),
  note: z.string().trim().max(200).optional(),
});
const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional().default(""),
});

router.use(protect);

router.post("/", restrictTo("customer"), validate(createSchema), c.create);
router.get("/", c.list);
router.get("/:id", validId(), c.getOne);
router.patch("/:id/status", validId(), validate(statusSchema), c.updateStatus);

router.post("/:id/pay", restrictTo("customer"), validId(), pay.payBooking);
router.get("/:id/receipt", validId(), pay.receipt);
router.post("/:id/review", restrictTo("customer"), validId(), validate(reviewSchema), review.create);

module.exports = router;
