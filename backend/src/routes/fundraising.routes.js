const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getTopFundedStartups,
  getRoundTypeSummary,
  getYearWiseFundingTrends,
} = require("../controllers/fundraising.controller");

router.get("/top-funded-startups", authMiddleware, getTopFundedStartups);
router.get("/round-type-stats", authMiddleware, getRoundTypeSummary);
router.get("/yearly-trends", authMiddleware, getYearWiseFundingTrends);

module.exports = router;