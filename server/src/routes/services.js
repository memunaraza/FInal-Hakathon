const router = require("express").Router();
const { z } = require("zod");
const { validate, validId } = require("../middleware/validate");
const { protect, restrictTo } = require("../middleware/auth");
const { CATEGORIES } = require("../config/constants");
const c = require("../controllers/serviceController");

const base = z.object({
  name: z.string().trim().min(2).max(80),
  category: z.enum(CATEGORIES),
  description: z.string().trim().max(500).optional(),
  basePrice: z.number().int().min(1).max(1000000),
  active: z.boolean().optional(),
});

router.use(protect);
router.get("/", c.list);
router.post("/", restrictTo("admin"), validate(base), c.create);
router.patch("/:id", restrictTo("admin"), validId(), validate(base.partial()), c.update);

module.exports = router;
