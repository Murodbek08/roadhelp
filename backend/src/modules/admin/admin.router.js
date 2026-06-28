const router = require("express").Router();
const { auth, requireRole } = require("../../middleware/auth");

const adminCtrl = require("./admin.controller");
const mastersCtrl = require("../masters/masters.controller");
const ordersCtrl = require("../orders/orders.controller");

// Barcha admin yo'llari ADMIN roli talab qiladi
router.use(auth, requireRole("ADMIN"));

// Stats
router.get("/stats", adminCtrl.stats);

// Masters
router.get("/masters", mastersCtrl.adminList);
router.get("/masters/:id", mastersCtrl.adminDetail);
router.put("/masters/:id/verify", mastersCtrl.adminVerify);
router.put("/masters/:id/block", mastersCtrl.adminBlock);

// Orders
router.get("/orders", ordersCtrl.adminList);

// Services
router.post("/services", adminCtrl.createService);
router.put("/services/:id", adminCtrl.updateService);

module.exports = router;
