const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const { getRecordDetail } = require("../controllers/details.controller");

router.get("/:entity/:id", authMiddleware, getRecordDetail);

module.exports = router;
