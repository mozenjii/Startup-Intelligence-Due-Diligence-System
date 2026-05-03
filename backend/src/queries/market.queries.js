
const topFundedIndustries = `SELECT * FROM vw_TopFundedIndustries ORDER BY total_funding_usd DESC, startup_count DESC`;
const emergingSectors = `SELECT * FROM vw_EmergingSectors ORDER BY avg_funding_usd DESC, active_startups DESC`;
const geographicFundingTrends = `SELECT * FROM vw_GeographicFundingTrends ORDER BY total_funding_usd DESC, startup_count DESC`;
const fundingGrowthOverTime = `SELECT * From vw_FundingGrowthOverTime ORDER BY funding_year`;

module.exports = {
  topFundedIndustries,
  emergingSectors,
  geographicFundingTrends,
  fundingGrowthOverTime
};