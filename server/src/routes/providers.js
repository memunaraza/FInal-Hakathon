const router = require("express").Router();
const { z } = require("zod");
const { validate, validId } = require("../middleware/validate");
const { protect, restrictTo } = require("../middleware/auth");
const { upload } = require("../utils/upload");
const { CATEGORIES } = require("../config/constants");
const c = require("../controllers/providerController");

// multipart fields arrive as strings: "home,health" -> ["home","health"]
const list = z.string().transform((s) => [...new Set(s.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean))]);

const applySchema = z.object({
  categories: list.refine((a) => a.length > 0 && a.every((x) => CATEGORIES.includes(x)), {
    message: `categories must be some of: ${CATEGORIES.join(", ")}`,
  }),
  areas: list.refine((a) => a.length > 0 && a.length <= 20, { message: "Provide 1 to 20 areas" }),
  bio: z.string().trim().max(500).optional().default(""),
  experienceYears: z.coerce.number().int().min(0).max(60).optional().default(0),
});

router.use(protect);

router.post("/apply", restrictTo("provider"), upload.array("documents", 5), validate(applySchema), c.apply);
router.get("/me", restrictTo("provider"), c.myProfile);
router.get("/", c.list);
router.get("/:id/reviews", validId(), c.reviews);

module.exports = router;
