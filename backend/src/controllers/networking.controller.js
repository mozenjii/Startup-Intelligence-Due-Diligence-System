const { getPool } = require("../db/sql");

const {
  repeatFounders,
  activeFunds,
} = require("../queries/networking.queries");

const getRepeatFounders = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(repeatFounders);

    res.json({
      data: result.recordset,
      message: "Repeat founders retrieved successfully",
    });
  } catch (error) {
    console.error("Repeat founders error:", error);

    res.status(500).json({
      message: "Failed to fetch repeat founders",
    });
  }
};

const getActiveFunds = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(activeFunds);

    res.json({
      data: result.recordset,
      message: "Active funds retrieved successfully",
    });
  } catch (error) {
    console.error("Active funds error:", error);

    res.status(500).json({
      message: "Failed to fetch active funds",
    });
  }
};

module.exports = {
  getRepeatFounders,
  getActiveFunds,
};