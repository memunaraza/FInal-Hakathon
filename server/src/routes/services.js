const router = require("express").Router();
const { z } = require("zod");
const { validate, validId } = require("../middleware/validate");
const { protect, restrictTo } = require("../middleware/auth");
const { CATEGORIES } = require("../config/constants");
const c = require("../controllers/serviceController");

const base = z.object({
  name: z.string().trim().min(2).max(80),
  category: z.enum(CATEGORIES),
  subcategory: z.string().trim().max(80).optional(),
  description: z.string().trim().max(500).optional(),
  basePrice: z.number().int().min(1).max(1000000),
  imageUrl: z.string().trim().url().max(2048).or(z.literal("")).optional(),
  areas: z.array(z.string().trim().min(2).max(60).transform((area) => area.toLowerCase())).max(100).optional(),
  available: z.boolean().optional(),
  active: z.boolean().optional(),
});
const querySchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  area: z.string().trim().min(2).max(60).transform((area) => area.toLowerCase()).optional(),
  minPrice: z.coerce.number().int().min(1).optional(),
  maxPrice: z.coerce.number().int().min(1).optional(),
  available: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  search: z.string().trim().max(50).optional(),
  sort: z.string().max(40).optional(),
}).refine((query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice, {
  message: "minPrice cannot be greater than maxPrice",
});

router.use(protect);
router.get("/", validate(querySchema, "query"), c.list);
router.post("/", restrictTo("admin"), validate(base), c.create);
router.patch("/:id", restrictTo("admin"), validId(), validate(base.partial()), c.update);
router.delete("/:id", restrictTo("admin"), validId(), c.remove);

module.exports = router;
