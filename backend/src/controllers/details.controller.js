const { getPool } = require("../db/sql");
const { resolveDetailConfig } = require("../queries/details.queries");

const getRecordDetail = async (req, res) => {
  try {
    const config = resolveDetailConfig(req.params.entity);
    const id = Number(req.params.id);

    if (!config) {
      return res.status(404).json({ message: "Unknown detail resource" });
    }

    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ message: "Valid record id is required" });
    }

    const pool = await getPool();
    const sections = [];

    for (const section of config.sections) {
      const result = await pool
        .request()
        .input("id", config.idType, id)
        .query(section.query);

      sections.push({
        key: section.key,
        label: section.label,
        rows: result.recordset,
      });
    }

    res.json({
      message: `${config.label} detail retrieved successfully`,
      data: {
        entity: config.label,
        id,
        sections,
      },
    });
  } catch (error) {
    console.error("Record detail error:", error);
    res.status(500).json({ message: "Failed to fetch record detail" });
  }
};

module.exports = {
  getRecordDetail,
};
