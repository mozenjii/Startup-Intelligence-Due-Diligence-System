const { getPool } = require("../db/sql");

const {
  outperformingCategory,
  startupPerformance,
} = require("../queries/benchmarking.queries");

const getOutperformingCategory = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(outperformingCategory);

    res.json({
      data: result.recordset,
      message: "Category outperformers retrieved successfully",
    });
  } catch (error) {
    console.error("Category outperformers error:", error);

    res.status(500).json({
      message: "Failed to fetch category outperformers",
    });
  }
};

const getStartupPerformance = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(startupPerformance);

    res.json({
      data: result.recordset,
      message: "Startup performance benchmark retrieved successfully",
    });
  } catch (error) {
    console.error("Startup performance benchmark error:", error);

    res.status(500).json({
      message: "Failed to fetch startup performance benchmark",
    });
  }
};

module.exports = {
  getOutperformingCategory,
  getStartupPerformance,
};