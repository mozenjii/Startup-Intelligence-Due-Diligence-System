const sql = require("mssql");

const tableConfigs = {
  sources: {
    table: "Sources",
    id: "source_id",
    fields: [
      { key: "source_name", type: sql.VarChar(255), required: true },
      { key: "source_url", type: sql.VarChar(1000) },
      { key: "source_description", type: sql.NVarChar(sql.MAX) },
      { key: "credibility_score", type: sql.Decimal(3, 2) },
      { key: "verified_status", type: sql.Bit },
    ],
  },
  startups: {
    table: "Startups",
    id: "startup_id",
    transactionDelete: true,
    fields: [
      { key: "name", type: sql.VarChar(255), required: true },
      { key: "domain", type: sql.VarChar(255) },
      { key: "homepage_url", type: sql.VarChar(500) },
      { key: "description", type: sql.NVarChar(sql.MAX) },
      { key: "overview", type: sql.NVarChar(sql.MAX) },
      { key: "category_code", type: sql.VarChar(100) },
      { key: "tag_list", type: sql.VarChar(500) },
      { key: "status", type: sql.VarChar(50) },
      { key: "founded_at", type: sql.Date },
      { key: "closed_at", type: sql.Date },
      { key: "country_code", type: sql.VarChar(10) },
      { key: "funding_total", type: sql.Decimal(18, 2) },
      { key: "funding_rounds_count", type: sql.Int },
      { key: "first_funding_at", type: sql.Date },
      { key: "last_funding_at", type: sql.Date },
      { key: "source_id", type: sql.BigInt },
    ],
  },
  founders: {
    table: "Founders",
    id: "founder_id",
    fields: [
      { key: "first_name", type: sql.VarChar(150) },
      { key: "last_name", type: sql.VarChar(150) },
      { key: "gender", type: sql.VarChar(50) },
      { key: "linkedin_url", type: sql.VarChar(500) },
      { key: "twitter_url", type: sql.VarChar(500) },
      { key: "biography", type: sql.NVarChar(sql.MAX) },
      { key: "source_id", type: sql.BigInt },
    ],
    anyRequired: ["first_name", "last_name"],
  },
  funds: {
    table: "Funds",
    id: "fund_id",
    fields: [
      { key: "fund_name", type: sql.VarChar(255), required: true },
      { key: "fund_type", type: sql.VarChar(100) },
      { key: "date", column: "date", type: sql.Date },
      { key: "headquarters", type: sql.VarChar(255) },
      { key: "assets_under_management", type: sql.Decimal(18, 2) },
      { key: "investment_focus", type: sql.VarChar(500) },
      { key: "website_url", type: sql.VarChar(500) },
      { key: "source_id", type: sql.BigInt },
    ],
  },
  "funding-rounds": {
    table: "Funding_Rounds",
    id: "funding_round_id",
    fields: [
      { key: "startup_id", type: sql.BigInt, required: true },
      { key: "round_type", type: sql.VarChar(100) },
      { key: "funding_amount", type: sql.Decimal(18, 2) },
      { key: "announced_date", type: sql.Date },
      { key: "pre_money_valuation", type: sql.Decimal(18, 2) },
      { key: "post_money_valuation", type: sql.Decimal(18, 2) },
    ],
  },
  investments: {
    table: "Investments",
    id: "investment_id",
    fields: [
      { key: "funding_round_id", type: sql.BigInt, required: true },
      { key: "fund_id", type: sql.BigInt, required: true },
      { key: "investment_amount", type: sql.Decimal(18, 2) },
      { key: "is_lead_investor", type: sql.Bit },
      { key: "date", column: "date", type: sql.Date },
    ],
  },
  "startup-founders": {
    table: "Startup_Founders",
    id: "startup_founder_id",
    fields: [
      { key: "startup_id", type: sql.BigInt, required: true },
      { key: "founder_id", type: sql.BigInt, required: true },
      { key: "role", type: sql.VarChar(150) },
    ],
  },
  milestones: {
    table: "Milestones",
    id: "milestone_id",
    fields: [
      { key: "startup_id", type: sql.BigInt, required: true },
      { key: "type", type: sql.VarChar(150), required: true },
      { key: "date", column: "date", type: sql.Date },
      { key: "description", type: sql.NVarChar(sql.MAX) },
      { key: "source_id", type: sql.BigInt },
    ],
  },
  acquisitions: {
    table: "Acquisitions",
    id: "acquisition_id",
    fields: [
      { key: "acquiring_startup_id", type: sql.BigInt },
      { key: "acquired_startup_id", type: sql.BigInt },
      { key: "price", type: sql.Decimal(18, 2) },
      { key: "date", column: "date", type: sql.Date },
      { key: "source_id", type: sql.BigInt },
    ],
  },
  ipos: {
    table: "IPOs",
    id: "ipo_id",
    fields: [
      { key: "startup_id", type: sql.BigInt, required: true },
      { key: "date", column: "date", type: sql.Date },
      { key: "stock_exchange", type: sql.VarChar(150) },
      { key: "ipo_valuation", type: sql.Decimal(18, 2) },
      { key: "capital_raised", type: sql.Decimal(18, 2) },
    ],
  },
  users: {
    table: "Users",
    id: "user_id",
    idType: sql.Int,
    fields: [
      { key: "username", type: sql.VarChar(75), required: true },
      { key: "password", type: sql.VarChar(200), requiredOnCreate: true },
      { key: "role", type: sql.VarChar(10), required: true },
    ],
    publicColumns: "user_id, username, role",
  },
};

const bracket = (identifier) => `[${identifier}]`;

const buildInsertQuery = (config, fields) => {
  const columns = fields.map((field) => bracket(field.column || field.key)).join(", ");
  const values = fields.map((field) => `@${field.key}`).join(", ");

  return `
    INSERT INTO ${config.table} (${columns})
    VALUES (${values});
    SELECT CAST(SCOPE_IDENTITY() AS BIGINT) AS id;
  `;
};

const buildUpdateQuery = (config, fields) => {
  const assignments = fields
    .map((field) => `${bracket(field.column || field.key)} = @${field.key}`)
    .join(", ");

  return `
    UPDATE ${config.table}
    SET ${assignments}
    WHERE ${config.id} = @id;

    SELECT ${config.publicColumns || "*"}
    FROM ${config.table}
    WHERE ${config.id} = @id;
  `;
};

const buildDeleteQuery = (config) => `
  DELETE FROM ${config.table}
  WHERE ${config.id} = @id;

  SELECT @@ROWCOUNT AS rows_deleted;
`;

const updateSourceCredibility = `
  UPDATE Sources
  SET credibility_score = @credibility_score,
      verified_status = @verified_status
  WHERE source_id = @id;

  SELECT *
  FROM Sources
  WHERE source_id = @id;
`;

const deleteMilestone = buildDeleteQuery(tableConfigs.milestones);

module.exports = {
  tableConfigs,
  buildInsertQuery,
  buildUpdateQuery,
  buildDeleteQuery,
  updateSourceCredibility,
  deleteMilestone,
};
