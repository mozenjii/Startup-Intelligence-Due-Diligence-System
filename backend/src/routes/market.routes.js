const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const { getTopFundedIndustries, getEmergingSectors, getGeographicFundingTrends, getFundingGrowthOverTime } = require("../controllers/market.controller");

router.get("/top-funded-industries", authMiddleware, getTopFundedIndustries);
router.get("/emerging-sectors", authMiddleware, getEmergingSectors);
router.get("/geographic-funding-trends", authMiddleware, getGeographicFundingTrends);
router.get("/funding-growth-over-time", authMiddleware, getFundingGrowthOverTime);

module.exports = router;