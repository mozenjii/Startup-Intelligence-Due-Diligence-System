const topFundedStartups = `
  SELECT TOP 15 *
  FROM vw_TopFundedStartups
  ORDER BY funding_total DESC, funding_rounds_count DESC;
`;

const roundTypeSummary = `
  SELECT *
  FROM vw_RoundTypeSummary
  ORDER BY avg_round_size DESC;
`;

const yearWiseFundingTrends = `
  SELECT *
  FROM vw_YearWiseFundingTrends
  ORDER BY funding_year ASC;
`;

module.exports = {
  topFundedStartups,
  roundTypeSummary,
  yearWiseFundingTrends,
};