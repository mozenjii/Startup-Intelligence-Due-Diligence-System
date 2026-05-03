const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getHighConfidenceStartups,
  getFundingFounderTraceability,
  getFundedWithMilestones,
  getFundedNoMilestones,
  getStartupDueDiligence,
} = require("../controllers/diligence.controller");

router.get("/high-confidence", authMiddleware, getHighConfidenceStartups);

router.get(
  "/funding-founder-traceability",
  authMiddleware,
  getFundingFounderTraceability
);

router.get(
  "/funded-with-milestones",
  authMiddleware,
  getFundedWithMilestones
);

router.get(
  "/funded-no-milestones",
  authMiddleware,
  getFundedNoMilestones
);

router.get("/startup/:id", authMiddleware, getStartupDueDiligence);

module.exports = router;