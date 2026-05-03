const { getPool } = require("../db/sql");

const {
  topFundedStartups,
  roundTypeSummary,
  yearWiseFundingTrends,
} = require("../queries/fundraising.queries");

const getTopFundedStartups = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(topFundedStartups);

    res.json({
      data: result.recordset,
      message: "Top-funded startups retrieved successfully",
    });
  } catch (error) {
    console.error("Top-funded startups error:", error);

    res.status(500).json({
      message: "Failed to fetch top-funded startups",
    });
  }
};

const getRoundTypeSummary = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(roundTypeSummary);

    res.json({
      data: result.recordset,
      message: "Round type funding stats retrieved successfully",
    });
  } catch (error) {
    console.error("Round type stats error:", error);

    res.status(500).json({
      message: "Failed to fetch round type funding stats",
    });
  }
};

const getYearWiseFundingTrends = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(yearWiseFundingTrends);

    res.json({
      data: result.recordset,
      message: "Yearly funding trends retrieved successfully",
    });
  } catch (error) {
    console.error("Yearly funding trends error:", error);

    res.status(500).json({
      message: "Failed to fetch yearly funding trends",
    });
  }
};

module.exports = {
  getTopFundedStartups,
  getRoundTypeSummary,
  getYearWiseFundingTrends,
};