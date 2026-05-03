const repeatFounders = `
  SELECT *
  FROM vw_SerialFounders
  ORDER BY startup_count DESC, founder_name ASC;
`;

const activeFunds = `
  SELECT *
  FROM vw_ActiveFunds
  ORDER BY startups_backed DESC, total_invested_usd DESC;
`;

module.exports = {
  repeatFounders,
  activeFunds,
};