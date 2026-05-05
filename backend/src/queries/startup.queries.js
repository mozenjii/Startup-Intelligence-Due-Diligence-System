const listStartups = `
  SELECT TOP (@limit)
    startup_id,
    name,
    category_code,
    country_code,
    status,
    funding_total,
    funding_rounds_count,
    last_funding_at
  FROM Startups
  WHERE (
    @search IS NULL
    OR name LIKE '%' + @search + '%'
    OR category_code LIKE '%' + @search + '%'
    OR country_code LIKE '%' + @search + '%'
  )
  ORDER BY startup_id;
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
