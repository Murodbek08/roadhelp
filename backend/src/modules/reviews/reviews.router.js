const router = require("express").Router();
const ctrl = require("./reviews.controller");
const { auth } = require("../../middleware/auth");

router.post("/", auth, ctrl.create);
router.get("/master/:id", ctrl.byMaster);

module.exports = router;
