const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getEarlyStageInvestmentCandidates,
  getInvestmentCandidates,
  getFounderBackgroundCandidates,
} = require("../controllers/dealSourcing.controller");

router.get("/early-stage-candidates", authMiddleware, getEarlyStageInvestmentCandidates);
router.get("/investment-candidates", authMiddleware, getInvestmentCandidates);
router.get("/founder-background", authMiddleware, getFounderBackgroundCandidates);

module.exports = router;