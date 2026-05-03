const sql = require("mssql");
const { getPool } = require("../db/sql");

const {
  fundIndustryExposure,
  portfolioDiversification,
  fundPortfolioSummaryProcedure,
} = require("../queries/portfolio.queries");

const getFundIndustryExposure = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(fundIndustryExposure);

    res.json({
      data: result.recordset,
      message: "Fund industry exposure retrieved successfully",
    });
  } catch (error) {
    console.error("Fund industry exposure error:", error);

    res.status(500).json({
      message: "Failed to fetch fund industry exposure",
    });
  }
};

const getPortfolioDiversification = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(portfolioDiversification);

    res.json({
      data: result.recordset,
      message: "Portfolio diversification retrieved successfully",
    });
  } catch (error) {
    console.error("Portfolio diversification error:", error);

    res.status(500).json({
      message: "Failed to fetch portfolio diversification",
    });
  }
};

const getFundPortfolioSummary = async (req, res) => {
  try {
    const { fundId } = req.query;

    const pool = await getPool();
    const request = pool.request();

    request.input("fund_id", sql.BigInt, fundId ? Number(fundId) : null);

    const result = await request.execute(fundPortfolioSummaryProcedure);

    res.json({
      data: {
        industryExposure: result.recordsets[0] || [],
        diversificationSummary: result.recordsets[1] || [],
      },
      message: "Fund portfolio summary retrieved successfully",
    });
  } catch (error) {
    console.error("Fund portfolio summary error:", error);

    res.status(500).json({
      message: "Failed to fetch fund portfolio summary",
    });
  }
};

module.exports = {
  getFundIndustryExposure,
  getPortfolioDiversification,
  getFundPortfolioSummary,
};