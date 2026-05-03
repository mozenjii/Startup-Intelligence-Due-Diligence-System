const sql = require('mssql');
const { getPool } = require('../db/sql');

const {
  earlyStageInvestmentCandidates,
  founderBackgroundCandidates,
  investmentCandidatesProcedure,
} = require("../queries/dealSourcing.queries");

const getEarlyStageInvestmentCandidates = async (req, res) => {
  try {
    const pool = await getPool();

    const result = await pool
      .request()
      .query(earlyStageInvestmentCandidates);

    res.json({
      data: result.recordset,
      message: "Early-stage investment candidates retrieved successfully",
    });
  } catch (error) {
    console.error("Early-stage candidates error:", error);

    res.status(500).json({
      message: "Failed to fetch early-stage investment candidates",
    });
  }
};

const getInvestmentCandidates = async (req, res) => {
  try {
    const { roundType, minFunding, maxFunding, sector } = req.query;

    if (!roundType || !minFunding || !maxFunding) {
      return res.status(400).json({
        message: "roundType, minFunding, and maxFunding are required",
      });
    }

    const pool = await getPool();

    const request = pool
      .request()
      .input("round_type", sql.VarChar(50), roundType)
      .input("min_funding", sql.Decimal(18, 2), Number(minFunding))
      .input("max_funding", sql.Decimal(18, 2), Number(maxFunding));

    if (sector) {
      request.input("sector", sql.VarChar(100), sector);
    } else {
      request.input("sector", sql.VarChar(100), null);
    }

    const result = await request.execute(investmentCandidatesProcedure);

    res.json({
      data: result.recordset,
      message: "Investment candidates retrieved successfully",
    });
  } catch (error) {
    console.error("Investment candidates error:", error);

    res.status(500).json({
      message: "Failed to fetch investment candidates",
    });
  }
};

const getFounderBackgroundCandidates = async (req, res) => {
  try {
    const pool = await getPool();

    const result = await pool
      .request()
      .query(founderBackgroundCandidates);

    res.json({
      data: result.recordset,
      message: "Founder background candidates retrieved successfully",
    });
  } catch (error) {
    console.error("Founder background candidates error:", error);

    res.status(500).json({
      message: "Failed to fetch founder background candidates",
    });
  }
};

module.exports = {
  getEarlyStageInvestmentCandidates,
  getInvestmentCandidates,
  getFounderBackgroundCandidates,
};