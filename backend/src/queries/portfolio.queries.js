const fundIndustryExposure = `
  SELECT *
  FROM vw_FundIndustryExposure
  ORDER BY fund_name ASC, category_exposure_usd DESC;
`;

const portfolioDiversification = `
  SELECT *
  FROM vw_PortfolioDiversification
  ORDER BY startups_backed DESC, categories_backed DESC, fund_name ASC;
`;

const fundPortfolioSummaryProcedure = "usp_GetFundPortfolioSummary";

module.exports = {
  fundIndustryExposure,
  portfolioDiversification,
  fundPortfolioSummaryProcedure,
};