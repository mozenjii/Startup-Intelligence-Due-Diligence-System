const sql = require("mssql");
const { getPool } = require("../db/sql");
const { listStartups } = require("../queries/startup.queries");

const getStartups = async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const search = typeof req.query.search === "string" && req.query.search.trim()
      ? req.query.search.trim()
      : null;

    const pool = await getPool();
    const result = await pool
      .request()
      .input("limit", sql.Int, limit)
      .input("search", sql.NVarChar(255), search)
      .query(listStartups);

    res.json({
      data: result.recordset,
      message: "Startups retrieved successfully",
    });
  } catch (error) {
    console.error("Startup list error:", error);
    res.status(500).json({ message: "Failed to fetch startups" });
  }
};

module.exports = {
  getStartups,
};
