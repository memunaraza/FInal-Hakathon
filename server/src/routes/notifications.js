const router = require("express").Router();
const { validId } = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const c = require("../controllers/notificationController");

router.use(protect);
router.get("/", c.list);
router.patch("/read-all", c.markAllRead); // before "/:id/read" so it is never read as an id
router.patch("/:id/read", validId(), c.markRead);

module.exports = router;
