const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getFundIndustryExposure,
  getPortfolioDiversification,
  getFundPortfolioSummary,
} = require("../controllers/portfolio.controller");

router.get("/industry-exposure", authMiddleware, getFundIndustryExposure);
router.get("/diversification", authMiddleware, getPortfolioDiversification);
router.get("/summary", authMiddleware, getFundPortfolioSummary);

module.exports = router;