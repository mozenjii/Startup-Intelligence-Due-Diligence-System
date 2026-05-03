const sql = require("mssql");

const detailConfigs = {
  startup: {
    label: "Startup",
    idType: sql.BigInt,
    aliases: ["startup", "startups"],
    sections: [
      {
        key: "record",
        label: "Startup",
        query: `
          SELECT s.*, src.source_name, src.credibility_score, src.verified_status
          FROM Startups AS s
          LEFT JOIN Sources AS src ON s.source_id = src.source_id
          WHERE s.startup_id = @id;
        `,
      },
      {
        key: "founders",
        label: "Founders",
        query: `
          SELECT sf.startup_founder_id, sf.role, f.*
          FROM Startup_Founders AS sf
          INNER JOIN Founders AS f ON sf.founder_id = f.founder_id
          WHERE sf.startup_id = @id
          ORDER BY f.founder_id;
        `,
      },
      {
        key: "fundingRounds",
        label: "Funding Rounds",
        query: `
          SELECT *
          FROM Funding_Rounds
          WHERE startup_id = @id
          ORDER BY announced_date DESC, funding_round_id DESC;
        `,
      },
      {
        key: "investments",
        label: "Investments",
        query: `
          SELECT i.*, fr.round_type, fr.announced_date, f.fund_name, f.fund_type
          FROM Investments AS i
          INNER JOIN Funding_Rounds AS fr ON i.funding_round_id = fr.funding_round_id
          INNER JOIN Funds AS f ON i.fund_id = f.fund_id
          WHERE fr.startup_id = @id
          ORDER BY i.[date] DESC, i.investment_id DESC;
        `,
      },
      {
        key: "milestones",
        label: "Milestones",
        query: `
          SELECT m.*, src.source_name
          FROM Milestones AS m
          LEFT JOIN Sources AS src ON m.source_id = src.source_id
          WHERE m.startup_id = @id
          ORDER BY m.[date] DESC, m.milestone_id DESC;
        `,
      },
      {
        key: "exits",
        label: "Exit Records",
        query: `
          SELECT 'Acquisition' AS exit_type, acquisition_id AS record_id, [date], price AS amount, NULL AS stock_exchange
          FROM Acquisitions
          WHERE acquiring_startup_id = @id OR acquired_startup_id = @id

          UNION ALL

          SELECT 'IPO' AS exit_type, ipo_id AS record_id, [date], ipo_valuation AS amount, stock_exchange
          FROM IPOs
          WHERE startup_id = @id
          ORDER BY [date] DESC;
        `,
      },
    ],
  },
  founder: {
    label: "Founder",
    idType: sql.BigInt,
    aliases: ["founder", "founders"],
    sections: [
      {
        key: "record",
        label: "Founder",
        query: `
          SELECT f.*, src.source_name, src.credibility_score, src.verified_status
          FROM Founders AS f
          LEFT JOIN Sources AS src ON f.source_id = src.source_id
          WHERE f.founder_id = @id;
        `,
      },
      {
        key: "startups",
        label: "Linked Startups",
        query: `
          SELECT sf.startup_founder_id, sf.role, s.*
          FROM Startup_Founders AS sf
          INNER JOIN Startups AS s ON sf.startup_id = s.startup_id
          WHERE sf.founder_id = @id
          ORDER BY s.name;
        `,
      },
    ],
  },
  fund: {
    label: "Fund",
    idType: sql.BigInt,
    aliases: ["fund", "funds"],
    sections: [
      {
        key: "record",
        label: "Fund",
        query: `
          SELECT f.*, src.source_name, src.credibility_score, src.verified_status
          FROM Funds AS f
          LEFT JOIN Sources AS src ON f.source_id = src.source_id
          WHERE f.fund_id = @id;
        `,
      },
      {
        key: "investments",
        label: "Investments",
        query: `
          SELECT i.*, fr.startup_id, fr.round_type, fr.announced_date, s.name AS startup_name
          FROM Investments AS i
          INNER JOIN Funding_Rounds AS fr ON i.funding_round_id = fr.funding_round_id
          INNER JOIN Startups AS s ON fr.startup_id = s.startup_id
          WHERE i.fund_id = @id
          ORDER BY i.[date] DESC, i.investment_id DESC;
        `,
      },
    ],
  },
  source: {
    label: "Source",
    idType: sql.BigInt,
    aliases: ["source", "sources"],
    sections: [
      {
        key: "record",
        label: "Source",
        query: "SELECT * FROM Sources WHERE source_id = @id;",
      },
      {
        key: "startups",
        label: "Startups From Source",
        query: `
          SELECT TOP (25) *
          FROM Startups
          WHERE source_id = @id
          ORDER BY startup_id DESC;
        `,
      },
      {
        key: "founders",
        label: "Founders From Source",
        query: `
          SELECT TOP (25) *
          FROM Founders
          WHERE source_id = @id
          ORDER BY founder_id DESC;
        `,
      },
      {
        key: "funds",
        label: "Funds From Source",
        query: `
          SELECT TOP (25) *
          FROM Funds
          WHERE source_id = @id
          ORDER BY fund_id DESC;
        `,
      },
      {
        key: "milestones",
        label: "Milestones From Source",
        query: `
          SELECT TOP (25) *
          FROM Milestones
          WHERE source_id = @id
          ORDER BY milestone_id DESC;
        `,
      },
    ],
  },
  fundingRound: {
    label: "Funding Round",
    idType: sql.BigInt,
    aliases: ["funding-round", "funding-rounds", "funding_round", "funding_rounds", "fundinground"],
    sections: [
      {
        key: "record",
        label: "Funding Round",
        query: `
          SELECT fr.*, s.name AS startup_name, s.category_code, s.country_code
          FROM Funding_Rounds AS fr
          INNER JOIN Startups AS s ON fr.startup_id = s.startup_id
          WHERE fr.funding_round_id = @id;
        `,
      },
      {
        key: "investments",
        label: "Investments",
        query: `
          SELECT i.*, f.fund_name, f.fund_type
          FROM Investments AS i
          INNER JOIN Funds AS f ON i.fund_id = f.fund_id
          WHERE i.funding_round_id = @id
          ORDER BY i.investment_amount DESC, i.investment_id DESC;
        `,
      },
    ],
  },
  investment: {
    label: "Investment",
    idType: sql.BigInt,
    aliases: ["investment", "investments"],
    sections: [
      {
        key: "record",
        label: "Investment",
        query: `
          SELECT i.*, fr.startup_id, fr.round_type, fr.announced_date, s.name AS startup_name, f.fund_name, f.fund_type
          FROM Investments AS i
          INNER JOIN Funding_Rounds AS fr ON i.funding_round_id = fr.funding_round_id
          INNER JOIN Startups AS s ON fr.startup_id = s.startup_id
          INNER JOIN Funds AS f ON i.fund_id = f.fund_id
          WHERE i.investment_id = @id;
        `,
      },
    ],
  },
  startupFounder: {
    label: "Startup-Founder Link",
    idType: sql.BigInt,
    aliases: ["startup-founder", "startup-founders", "startup_founder", "startup_founders"],
    sections: [
      {
        key: "record",
        label: "Startup-Founder Link",
        query: `
          SELECT sf.*, s.name AS startup_name, f.first_name, f.last_name, f.linkedin_url
          FROM Startup_Founders AS sf
          INNER JOIN Startups AS s ON sf.startup_id = s.startup_id
          INNER JOIN Founders AS f ON sf.founder_id = f.founder_id
          WHERE sf.startup_founder_id = @id;
        `,
      },
    ],
  },
  milestone: {
    label: "Milestone",
    idType: sql.BigInt,
    aliases: ["milestone", "milestones"],
    sections: [
      {
        key: "record",
        label: "Milestone",
        query: `
          SELECT m.*, s.name AS startup_name, src.source_name, src.credibility_score
          FROM Milestones AS m
          INNER JOIN Startups AS s ON m.startup_id = s.startup_id
          LEFT JOIN Sources AS src ON m.source_id = src.source_id
          WHERE m.milestone_id = @id;
        `,
      },
    ],
  },
  acquisition: {
    label: "Acquisition",
    idType: sql.BigInt,
    aliases: ["acquisition", "acquisitions"],
    sections: [
      {
        key: "record",
        label: "Acquisition",
        query: `
          SELECT a.*, buyer.name AS acquiring_startup_name, target.name AS acquired_startup_name, src.source_name
          FROM Acquisitions AS a
          LEFT JOIN Startups AS buyer ON a.acquiring_startup_id = buyer.startup_id
          LEFT JOIN Startups AS target ON a.acquired_startup_id = target.startup_id
          LEFT JOIN Sources AS src ON a.source_id = src.source_id
          WHERE a.acquisition_id = @id;
        `,
      },
    ],
  },
  ipo: {
    label: "IPO",
    idType: sql.BigInt,
    aliases: ["ipo", "ipos"],
    sections: [
      {
        key: "record",
        label: "IPO",
        query: `
          SELECT ipo.*, s.name AS startup_name, s.category_code, s.country_code
          FROM IPOs AS ipo
          INNER JOIN Startups AS s ON ipo.startup_id = s.startup_id
          WHERE ipo.ipo_id = @id;
        `,
      },
    ],
  },
  user: {
    label: "User",
    idType: sql.Int,
    aliases: ["user", "users"],
    sections: [
      {
        key: "record",
        label: "User",
        query: "SELECT user_id, username, role FROM Users WHERE user_id = @id;",
      },
      {
        key: "wishlist",
        label: "Wishlist",
        query: `
          SELECT w.*, s.name AS startup_name, s.category_code, s.status
          FROM Wishlist AS w
          INNER JOIN Startups AS s ON w.startup_id = s.startup_id
          WHERE w.user_id = @id
          ORDER BY w.added_at DESC;
        `,
      },
    ],
  },
  wishlist: {
    label: "Wishlist Item",
    idType: sql.BigInt,
    aliases: ["wishlist", "wishlist-item", "wishlist-items"],
    sections: [
      {
        key: "record",
        label: "Wishlist Item",
        query: `
          SELECT w.*, u.username, s.name AS startup_name, s.category_code, s.status
          FROM Wishlist AS w
          INNER JOIN Users AS u ON w.user_id = u.user_id
          INNER JOIN Startups AS s ON w.startup_id = s.startup_id
          WHERE w.wishlist_id = @id;
        `,
      },
    ],
  },
};

const aliasLookup = Object.values(detailConfigs).reduce((lookup, config) => {
  config.aliases.forEach((alias) => {
    lookup[alias] = config;
  });
  return lookup;
}, {});

const normalizeEntity = (entity) => String(entity || "").trim().toLowerCase().replaceAll("_", "-");

const resolveDetailConfig = (entity) => aliasLookup[normalizeEntity(entity)];

module.exports = {
  resolveDetailConfig,
};
