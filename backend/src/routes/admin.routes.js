const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const roleMiddleware = require("../middleware/role.middleware");

const {
  createDealExecution,
  updateSourceCredibilityById,
  deleteMilestoneById,
  createAdminRecord,
  updateAdminRecord,
  deleteAdminRecord,
} = require("../controllers/admin.controller");

router.use(authMiddleware, roleMiddleware("admin"));

router.post("/deal-execution", createDealExecution);
router.put("/sources/:id/credibility", updateSourceCredibilityById);
router.delete("/milestones/:id", deleteMilestoneById);

router.post("/:resource", createAdminRecord);
router.put("/:resource/:id", updateAdminRecord);
router.delete("/:resource/:id", deleteAdminRecord);

module.exports = router;
