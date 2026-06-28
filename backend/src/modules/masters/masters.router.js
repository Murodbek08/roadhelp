const router = require("express").Router();
const ctrl = require("./masters.controller");
const { auth, requireRole } = require("../../middleware/auth");
const { upload } = require("../../middleware/upload");

// Usta bo'lib ro'yxatdan o'tish (passport + license fayllari)
router.post(
  "/register",
  auth,
  upload.fields([
    { name: "passport", maxCount: 1 },
    { name: "license", maxCount: 1 },
  ]),
  ctrl.register
);

// Yaqin ustalar (foydalanuvchi uchun)
router.get("/nearby", auth, ctrl.nearby);

// Usta amallari
router.put("/online", auth, requireRole("MASTER"), ctrl.setOnline);
router.put("/location", auth, requireRole("MASTER"), ctrl.updateLocation);
router.get("/profile", auth, requireRole("MASTER"), ctrl.profile);
router.get("/orders", auth, requireRole("MASTER"), ctrl.orders);
router.put("/services", auth, requireRole("MASTER"), ctrl.setServices);

module.exports = router;
