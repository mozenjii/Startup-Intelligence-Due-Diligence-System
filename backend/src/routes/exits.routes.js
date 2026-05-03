const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
    getAcquisitions,
    getAcquisitionTrends,
    getTimeToIPO,
    getExitComparison,
    getDualExitStartups,
} = require("../controllers/exits.controller");

router.get("/acquisitions", authMiddleware, getAcquisitions);
router.get("/acquisition-trends", authMiddleware, getAcquisitionTrends);
router.get("/time-to-ipo", authMiddleware, getTimeToIPO);
router.get("/exit-comparison", authMiddleware, getExitComparison);
router.get("/dual-exit-startups", authMiddleware, getDualExitStartups);

module.exports = router;