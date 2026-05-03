const sql = require("mssql");
const { getPool } = require("../db/sql");

const {
  highConfidenceStartups,
  fundingFounderTraceability,
  fundedWithMilestones,
  fundedNoMilestones,
  startupDueDiligenceProcedure,
} = require("../queries/diligence.queries");

const getHighConfidenceStartups = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(highConfidenceStartups);

    res.json({
      data: result.recordset,
      message: "High-confidence startups retrieved successfully",
    });
  } catch (error) {
    console.error("High-confidence startups error:", error);

    res.status(500).json({
      message: "Failed to fetch high-confidence startups",
    });
  }
};

const getFundingFounderTraceability = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(fundingFounderTraceability);

    res.json({
      data: result.recordset,
      message: "Funding-founder traceability retrieved successfully",
    });
  } catch (error) {
    console.error("Funding-founder traceability error:", error);

    res.status(500).json({
      message: "Failed to fetch funding-founder traceability",
    });
  }
};

const getFundedWithMilestones = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(fundedWithMilestones);

    res.json({
      data: result.recordset,
      message: "Funded startups with milestones retrieved successfully",
    });
  } catch (error) {
    console.error("Funded with milestones error:", error);

    res.status(500).json({
      message: "Failed to fetch funded startups with milestones",
    });
  }
};

const getFundedNoMilestones = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(fundedNoMilestones);

    res.json({
      data: result.recordset,
      message: "Funded startups with no milestones retrieved successfully",
    });
  } catch (error) {
    console.error("Funded no milestones error:", error);

    res.status(500).json({
      message: "Failed to fetch funded startups with no milestones",
    });
  }
};

const getStartupDueDiligence = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({
        message: "Valid startup id is required",
      });
    }

    const pool = await getPool();

    const result = await pool
      .request()
      .input("startup_id", sql.BigInt, Number(id))
      .execute(startupDueDiligenceProcedure);

    res.json({
      data: {
        sourceCredibility: result.recordsets[0] || [],
        milestones: result.recordsets[1] || [],
        fundingRounds: result.recordsets[2] || [],
        founders: result.recordsets[3] || [],
      },
      message: "Startup due diligence retrieved successfully",
    });
  } catch (error) {
    console.error("Startup due diligence error:", error);

    res.status(500).json({
      message: "Failed to fetch startup due diligence",
    });
  }
};

module.exports = {
  getHighConfidenceStartups,
  getFundingFounderTraceability,
  getFundedWithMilestones,
  getFundedNoMilestones,
  getStartupDueDiligence,
};