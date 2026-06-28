const router = require("express").Router();
const ctrl = require("./services.controller");

// Public
router.get("/", ctrl.list);

module.exports = router;
