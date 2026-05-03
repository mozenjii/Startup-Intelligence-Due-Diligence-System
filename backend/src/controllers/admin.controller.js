const sql = require("mssql");
const { getPool } = require("../db/sql");

const {
  tableConfigs,
  buildInsertQuery,
  buildUpdateQuery,
  buildDeleteQuery,
  updateSourceCredibility,
  deleteMilestone,
} = require("../queries/admin.queries");

const hasValue = (value) => value !== undefined && value !== null && value !== "";

const normalizeValue = (field, value) => {
  if (!hasValue(value)) {
    return null;
  }

  if (field.type === sql.Bit) {
    if (typeof value === "string") {
      return value.toLowerCase() === "true" || value === "1";
    }

    return Boolean(value);
  }

  return value;
};

const validateRequired = (payload, fields) => {
  const missing = fields
    .filter((field) => field.required && !hasValue(payload[field.key]))
    .map((field) => field.key);

  return missing;
};

const bindFields = (request, fields, payload) => {
  fields.forEach((field) => {
    request.input(field.key, field.type, normalizeValue(field, payload[field.key]));
  });

  return request;
};

const bindProvidedFields = (request, fields, payload) => {
  fields
    .filter((field) => Object.prototype.hasOwnProperty.call(payload, field.key))
    .forEach((field) => {
      request.input(field.key, field.type, normalizeValue(field, payload[field.key]));
    });

  return request;
};

const getProvidedFields = (config, payload) =>
  config.fields.filter((field) => Object.prototype.hasOwnProperty.call(payload, field.key));

const validateAnyRequired = (payload, config) => {
  if (!config.anyRequired) {
    return [];
  }

  return config.anyRequired.some((key) => hasValue(payload[key])) ? [] : [config.anyRequired.join(" or ")];
};

const createAdminRecord = async (req, res) => {
  try {
    const config = tableConfigs[req.params.resource];

    if (!config) {
      return res.status(404).json({ message: "Unknown admin resource" });
    }

    const missing = [
      ...validateRequired(req.body, config.fields),
      ...config.fields
        .filter((field) => field.requiredOnCreate && !hasValue(req.body[field.key]))
        .map((field) => field.key),
      ...validateAnyRequired(req.body, config),
    ];

    if (missing.length > 0) {
      return res.status(400).json({
        message: "Missing required fields",
        fields: missing,
      });
    }

    const pool = await getPool();
    const request = bindFields(pool.request(), config.fields, req.body);
    const result = await request.query(buildInsertQuery(config, config.fields));

    res.status(201).json({
      message: "Record created successfully",
      data: {
        [config.id]: result.recordset[0].id,
      },
    });
  } catch (error) {
    console.error("Admin create error:", error);
    res.status(500).json({ message: "Failed to create record" });
  }
};

const updateAdminRecord = async (req, res) => {
  try {
    const config = tableConfigs[req.params.resource];
    const id = Number(req.params.id);

    if (!config) {
      return res.status(404).json({ message: "Unknown admin resource" });
    }

    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Valid id is required" });
    }

    const fields = getProvidedFields(config, req.body);

    if (fields.length === 0) {
      return res.status(400).json({ message: "At least one valid field is required" });
    }

    const pool = await getPool();
    const request = bindProvidedFields(pool.request(), fields, req.body);
    request.input("id", config.idType || sql.BigInt, id);

    const result = await request.query(buildUpdateQuery(config, fields));

    res.json({
      message: "Record updated successfully",
      data: result.recordset[0] || null,
    });
  } catch (error) {
    console.error("Admin update error:", error);
    res.status(500).json({ message: "Failed to update record" });
  }
};

const deleteStartupWithDependencies = async (pool, startupId) => {
  const transaction = new sql.Transaction(pool);
  let started = false;

  try {
    await transaction.begin();
    started = true;

    await new sql.Request(transaction)
      .input("id", sql.BigInt, startupId)
      .query(`
        DELETE i
        FROM Investments AS i
        INNER JOIN Funding_Rounds AS fr ON i.funding_round_id = fr.funding_round_id
        WHERE fr.startup_id = @id;
      `);

    const deleteStatements = [
      "DELETE FROM Funding_Rounds WHERE startup_id = @id;",
      "DELETE FROM Milestones WHERE startup_id = @id;",
      "DELETE FROM Startup_Founders WHERE startup_id = @id;",
      "DELETE FROM Wishlist WHERE startup_id = @id;",
      "DELETE FROM IPOs WHERE startup_id = @id;",
      "DELETE FROM Acquisitions WHERE acquiring_startup_id = @id OR acquired_startup_id = @id;",
      "DELETE FROM Startups WHERE startup_id = @id; SELECT @@ROWCOUNT AS rows_deleted;",
    ];

    let result;
    for (const statement of deleteStatements) {
      result = await new sql.Request(transaction).input("id", sql.BigInt, startupId).query(statement);
    }

    await transaction.commit();

    return result.recordset[0].rows_deleted;
  } catch (error) {
    if (started) {
      await transaction.rollback();
    }
    throw error;
  }
};

const deleteAdminRecord = async (req, res) => {
  try {
    const config = tableConfigs[req.params.resource];
    const id = Number(req.params.id);

    if (!config) {
      return res.status(404).json({ message: "Unknown admin resource" });
    }

    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Valid id is required" });
    }

    const pool = await getPool();
    let rowsDeleted;

    if (config.transactionDelete) {
      rowsDeleted = await deleteStartupWithDependencies(pool, id);
    } else {
      const result = await pool
        .request()
        .input("id", config.idType || sql.BigInt, id)
        .query(buildDeleteQuery(config));

      rowsDeleted = result.recordset[0].rows_deleted;
    }

    res.json({
      message: rowsDeleted ? "Record deleted successfully" : "Record not found",
      data: { rows_deleted: rowsDeleted },
    });
  } catch (error) {
    console.error("Admin delete error:", error);
    res.status(500).json({ message: "Failed to delete record" });
  }
};

const updateSourceCredibilityById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { credibility_score, verified_status } = req.body;

    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Valid source id is required" });
    }

    if (!hasValue(credibility_score) || Number(credibility_score) < 0 || Number(credibility_score) > 5) {
      return res.status(400).json({
        message: "credibility_score between 0 and 5 is required",
      });
    }

    if (!hasValue(verified_status)) {
      return res.status(400).json({ message: "verified_status is required" });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.BigInt, id)
      .input("credibility_score", sql.Decimal(3, 2), Number(credibility_score))
      .input("verified_status", sql.Bit, normalizeValue({ type: sql.Bit }, verified_status))
      .query(updateSourceCredibility);

    res.json({
      message: "Source credibility updated successfully",
      data: result.recordset[0] || null,
    });
  } catch (error) {
    console.error("Source credibility update error:", error);
    res.status(500).json({ message: "Failed to update source credibility" });
  }
};

const deleteMilestoneById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Valid milestone id is required" });
    }

    const pool = await getPool();
    const result = await pool.request().input("id", sql.BigInt, id).query(deleteMilestone);

    res.json({
      message: result.recordset[0].rows_deleted ? "Milestone deleted successfully" : "Milestone not found",
      data: result.recordset[0],
    });
  } catch (error) {
    console.error("Milestone delete error:", error);
    res.status(500).json({ message: "Failed to delete milestone" });
  }
};

const requireNestedFields = (body, requirements) => {
  const missing = [];

  requirements.forEach(([section, fields]) => {
    fields.forEach((field) => {
      if (!body[section] || !hasValue(body[section][field])) {
        missing.push(`${section}.${field}`);
      }
    });
  });

  return missing;
};

const insertAndReturnId = async (transaction, query, inputs, idName) => {
  const request = new sql.Request(transaction);

  inputs.forEach(([name, type, value]) => {
    request.input(name, type, normalizeValue({ type }, value));
  });

  const result = await request.query(query);
  return result.recordset[0][idName];
};

const createDealExecution = async (req, res) => {
  const missing = requireNestedFields(req.body, [
    ["source", ["source_name"]],
    ["startup", ["name"]],
    ["fund", ["fund_name"]],
    ["funding_round", ["funding_amount"]],
    ["investment", ["investment_amount"]],
    ["milestone", ["type"]],
  ]);

  if (!req.body.founder || (!hasValue(req.body.founder.first_name) && !hasValue(req.body.founder.last_name))) {
    missing.push("founder.first_name or founder.last_name");
  }

  if (missing.length > 0) {
    return res.status(400).json({
      message: "Missing required fields",
      fields: missing,
    });
  }

  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  let started = false;

  try {
    const { source, startup, founder, fund, funding_round, investment, milestone } = req.body;

    await transaction.begin();
    started = true;

    const sourceId = await insertAndReturnId(
      transaction,
      `
        INSERT INTO Sources (source_name, source_url, source_description, credibility_score, verified_status)
        OUTPUT INSERTED.source_id AS source_id
        VALUES (@source_name, @source_url, @source_description, @credibility_score, @verified_status);
      `,
      [
        ["source_name", sql.VarChar(255), source.source_name],
        ["source_url", sql.VarChar(1000), source.source_url],
        ["source_description", sql.NVarChar(sql.MAX), source.source_description],
        ["credibility_score", sql.Decimal(3, 2), source.credibility_score ?? 0],
        ["verified_status", sql.Bit, source.verified_status],
      ],
      "source_id"
    );

    const startupId = await insertAndReturnId(
      transaction,
      `
        INSERT INTO Startups (
          name, domain, homepage_url, description, overview, category_code, tag_list,
          status, founded_at, closed_at, country_code, source_id
        )
        OUTPUT INSERTED.startup_id AS startup_id
        VALUES (
          @name, @domain, @homepage_url, @description, @overview, @category_code, @tag_list,
          @status, @founded_at, @closed_at, @country_code, @source_id
        );
      `,
      [
        ["name", sql.VarChar(255), startup.name],
        ["domain", sql.VarChar(255), startup.domain],
        ["homepage_url", sql.VarChar(500), startup.homepage_url],
        ["description", sql.NVarChar(sql.MAX), startup.description],
        ["overview", sql.NVarChar(sql.MAX), startup.overview],
        ["category_code", sql.VarChar(100), startup.category_code],
        ["tag_list", sql.VarChar(500), startup.tag_list],
        ["status", sql.VarChar(50), startup.status],
        ["founded_at", sql.Date, startup.founded_at],
        ["closed_at", sql.Date, startup.closed_at],
        ["country_code", sql.VarChar(10), startup.country_code],
        ["source_id", sql.BigInt, sourceId],
      ],
      "startup_id"
    );

    const founderId = await insertAndReturnId(
      transaction,
      `
        INSERT INTO Founders (first_name, last_name, gender, linkedin_url, twitter_url, biography, source_id)
        OUTPUT INSERTED.founder_id AS founder_id
        VALUES (@first_name, @last_name, @gender, @linkedin_url, @twitter_url, @biography, @source_id);
      `,
      [
        ["first_name", sql.VarChar(150), founder.first_name],
        ["last_name", sql.VarChar(150), founder.last_name],
        ["gender", sql.VarChar(50), founder.gender],
        ["linkedin_url", sql.VarChar(500), founder.linkedin_url],
        ["twitter_url", sql.VarChar(500), founder.twitter_url],
        ["biography", sql.NVarChar(sql.MAX), founder.biography],
        ["source_id", sql.BigInt, sourceId],
      ],
      "founder_id"
    );

    await new sql.Request(transaction)
      .input("startup_id", sql.BigInt, startupId)
      .input("founder_id", sql.BigInt, founderId)
      .input("role", sql.VarChar(150), founder.role || null)
      .query(`
        INSERT INTO Startup_Founders (startup_id, founder_id, role)
        VALUES (@startup_id, @founder_id, @role);
      `);

    const fundId = await insertAndReturnId(
      transaction,
      `
        INSERT INTO Funds (
          fund_name, fund_type, [date], headquarters, assets_under_management,
          investment_focus, website_url, source_id
        )
        OUTPUT INSERTED.fund_id AS fund_id
        VALUES (
          @fund_name, @fund_type, @date, @headquarters, @assets_under_management,
          @investment_focus, @website_url, @source_id
        );
      `,
      [
        ["fund_name", sql.VarChar(255), fund.fund_name],
        ["fund_type", sql.VarChar(100), fund.fund_type],
        ["date", sql.Date, fund.date],
        ["headquarters", sql.VarChar(255), fund.headquarters],
        ["assets_under_management", sql.Decimal(18, 2), fund.assets_under_management],
        ["investment_focus", sql.VarChar(500), fund.investment_focus],
        ["website_url", sql.VarChar(500), fund.website_url],
        ["source_id", sql.BigInt, sourceId],
      ],
      "fund_id"
    );

    const fundingRoundId = await insertAndReturnId(
      transaction,
      `
        INSERT INTO Funding_Rounds (
          startup_id, round_type, funding_amount, announced_date, pre_money_valuation, post_money_valuation
        )
        OUTPUT INSERTED.funding_round_id AS funding_round_id
        VALUES (
          @startup_id, @round_type, @funding_amount, @announced_date, @pre_money_valuation, @post_money_valuation
        );
      `,
      [
        ["startup_id", sql.BigInt, startupId],
        ["round_type", sql.VarChar(100), funding_round.round_type],
        ["funding_amount", sql.Decimal(18, 2), funding_round.funding_amount],
        ["announced_date", sql.Date, funding_round.announced_date],
        ["pre_money_valuation", sql.Decimal(18, 2), funding_round.pre_money_valuation],
        ["post_money_valuation", sql.Decimal(18, 2), funding_round.post_money_valuation],
      ],
      "funding_round_id"
    );

    const investmentId = await insertAndReturnId(
      transaction,
      `
        INSERT INTO Investments (funding_round_id, fund_id, investment_amount, is_lead_investor, [date])
        OUTPUT INSERTED.investment_id AS investment_id
        VALUES (@funding_round_id, @fund_id, @investment_amount, @is_lead_investor, @date);
      `,
      [
        ["funding_round_id", sql.BigInt, fundingRoundId],
        ["fund_id", sql.BigInt, fundId],
        ["investment_amount", sql.Decimal(18, 2), investment.investment_amount],
        ["is_lead_investor", sql.Bit, investment.is_lead_investor],
        ["date", sql.Date, investment.date],
      ],
      "investment_id"
    );

    const milestoneId = await insertAndReturnId(
      transaction,
      `
        INSERT INTO Milestones (startup_id, type, [date], description, source_id)
        OUTPUT INSERTED.milestone_id AS milestone_id
        VALUES (@startup_id, @type, @date, @description, @source_id);
      `,
      [
        ["startup_id", sql.BigInt, startupId],
        ["type", sql.VarChar(150), milestone.type],
        ["date", sql.Date, milestone.date],
        ["description", sql.NVarChar(sql.MAX), milestone.description],
        ["source_id", sql.BigInt, sourceId],
      ],
      "milestone_id"
    );

    await transaction.commit();

    res.status(201).json({
      message: "Deal execution created successfully",
      data: {
        source_id: sourceId,
        startup_id: startupId,
        founder_id: founderId,
        fund_id: fundId,
        funding_round_id: fundingRoundId,
        investment_id: investmentId,
        milestone_id: milestoneId,
      },
    });
  } catch (error) {
    if (started) {
      await transaction.rollback();
    }

    console.error("Deal execution error:", error);
    res.status(500).json({ message: "Failed to create deal execution" });
  }
};

module.exports = {
  createDealExecution,
  updateSourceCredibilityById,
  deleteMilestoneById,
  createAdminRecord,
  updateAdminRecord,
  deleteAdminRecord,
};
