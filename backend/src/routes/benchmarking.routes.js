const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getOutperformingCategory,
  getStartupPerformance,
} = require("../controllers/benchmarking.controller");

router.get("/outperforming-category", authMiddleware, getOutperformingCategory);
router.get("/startup-performance", authMiddleware, getStartupPerformance);

module.exports = router;