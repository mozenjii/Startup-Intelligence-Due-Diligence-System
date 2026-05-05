const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const { getStartups } = require("../controllers/startup.controller");

router.get("/", authMiddleware, getStartups);

module.exports = router;
