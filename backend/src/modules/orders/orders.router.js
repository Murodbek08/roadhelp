const router = require("express").Router();
const ctrl = require("./orders.controller");
const { auth, requireRole } = require("../../middleware/auth");

// Foydalanuvchi
router.post("/", auth, ctrl.create);
router.get("/my", auth, ctrl.my);

// Usta — mavjud buyurtmalar (/:id dan OLDIN bo'lishi shart)
router.get("/available", auth, requireRole("MASTER"), ctrl.available);

router.get("/:id", auth, ctrl.getById);
router.put("/:id/cancel", auth, ctrl.cancel);

// Usta
router.put("/:id/accept", auth, requireRole("MASTER"), ctrl.accept);
router.put("/:id/start", auth, requireRole("MASTER"), ctrl.start);
router.put("/:id/complete", auth, requireRole("MASTER"), ctrl.complete);

module.exports = router;
