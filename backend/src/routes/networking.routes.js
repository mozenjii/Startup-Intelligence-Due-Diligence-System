const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getRepeatFounders,
  getActiveFunds,
} = require("../controllers/networking.controller");

router.get("/repeat-founders", authMiddleware, getRepeatFounders);
router.get("/active-funds", authMiddleware, getActiveFunds);

module.exports = router;