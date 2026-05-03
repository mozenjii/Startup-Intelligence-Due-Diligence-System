const outperformingCategory = `
  SELECT *
  FROM vw_AboveAverageFundedStartups
  ORDER BY category_code ASC, funding_total DESC;
`;

const startupPerformance = `
  SELECT TOP 20 *
  FROM vw_StartupBenchmark
  ORDER BY round_count DESC, milestone_count DESC, name ASC;
`;

module.exports = {
  outperformingCategory,
  startupPerformance,
};