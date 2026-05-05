const listStartups = `
  WITH ranked_startups AS (
    SELECT TOP (@limit)
      s.startup_id,
      s.name,
      s.category_code,
      s.country_code,
      s.status,
      s.funding_total,
      s.funding_rounds_count,
      s.last_funding_at
    FROM Startups AS s
    WHERE (
      @search IS NULL
      OR s.name LIKE '%' + @search + '%'
      OR s.category_code LIKE '%' + @search + '%'
      OR s.country_code LIKE '%' + @search + '%'
      OR s.status LIKE '%' + @search + '%'
    )
    ORDER BY s.funding_total DESC, s.startup_id
  )
  SELECT TOP (@limit)
    s.startup_id,
    s.name,
    s.category_code,
    s.country_code,
    s.status,
    s.funding_total,
    s.funding_rounds_count,
    s.last_funding_at,
    latest_round.round_type AS latest_round_type,
    latest_round.announced_date AS latest_round_date,
    latest_investor.fund_name AS lead_fund_name,
    latest_investor.fund_type AS investor_type
  FROM ranked_startups AS s
  OUTER APPLY (
    SELECT TOP 1 fr.funding_round_id, fr.round_type, fr.announced_date
    FROM Funding_Rounds AS fr
    WHERE fr.startup_id = s.startup_id
    ORDER BY fr.announced_date DESC, fr.funding_round_id DESC
  ) AS latest_round
  OUTER APPLY (
    SELECT TOP 1 f.fund_name, f.fund_type
    FROM Investments AS i
    INNER JOIN Funds AS f ON f.fund_id = i.fund_id
    WHERE i.funding_round_id = latest_round.funding_round_id
    ORDER BY i.is_lead_investor DESC, i.investment_amount DESC, i.investment_id DESC
  ) AS latest_investor
  ORDER BY s.funding_total DESC, s.startup_id;
`;

const getStartupById = `
  SELECT startup_id, name
  FROM Startups
  WHERE startup_id = @startup_id;
`;

module.exports = {
  listStartups,
  getStartupById,
};
