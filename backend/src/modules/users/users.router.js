const router = require("express").Router();
const ctrl = require("./users.controller");
const { auth } = require("../../middleware/auth");

router.get("/me", auth, ctrl.getMe);
router.put("/me", auth, ctrl.updateMe);

module.exports = router;
