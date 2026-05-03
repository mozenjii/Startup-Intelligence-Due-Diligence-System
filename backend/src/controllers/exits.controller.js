const { getPool } = require("../db/sql");

const {
  acquisitions,
  acquisitionTrends,
  timeToIPO,
  exitComparison,
  dualExitStartups,
} = require("../queries/exits.queries");

const getAcquisitions = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(acquisitions);

    res.json({
      data: result.recordset,
      message: "Acquisitions retrieved successfully",
    });
  } catch (error) {
    console.error("Acquisitions error:", error);
    res.status(500).json({ message: "Failed to fetch acquisitions" });
  }
};

const getAcquisitionTrends = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(acquisitionTrends);

    res.json({
      data: result.recordset,
      message: "Acquisition trends retrieved successfully",
    });
  } catch (error) {
    console.error("Acquisition trends error:", error);
    res.status(500).json({ message: "Failed to fetch acquisition trends" });
  }
};

const getTimeToIPO = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(timeToIPO);

    res.json({
      data: result.recordset,
      message: "Time to IPO retrieved successfully",
    });
  } catch (error) {
    console.error("Time to IPO error:", error);
    res.status(500).json({ message: "Failed to fetch time to IPO" });
  }
};

const getExitComparison = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(exitComparison);

    res.json({
      data: result.recordset,
      message: "Exit comparison retrieved successfully",
    });
  } catch (error) {
    console.error("Exit comparison error:", error);
    res.status(500).json({ message: "Failed to fetch exit comparison" });
  }
};

const getDualExitStartups = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(dualExitStartups);

    res.json({
      data: result.recordset,
      message: "Dual exit startups retrieved successfully",
    });
  } catch (error) {
    console.error("Dual exit startups error:", error);
    res.status(500).json({ message: "Failed to fetch dual exit startups" });
  }
};

module.exports = {
    getAcquisitions,
    getAcquisitionTrends,
    getTimeToIPO,
    getExitComparison,
    getDualExitStartups,
};