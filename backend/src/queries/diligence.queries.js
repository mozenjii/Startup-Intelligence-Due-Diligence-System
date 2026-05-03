const highConfidenceStartups = `
  SELECT *
  FROM vw_HighConfidenceStartups
  ORDER BY credibility_score DESC, funding_total DESC;
`;

const fundingFounderTraceability = `
  SELECT *
  FROM vw_DueDiligenceScreen
  ORDER BY recorded_round_total DESC, founder_count DESC;
`;

const fundedWithMilestones = `
  SELECT *
  FROM vw_FundedWithMilestones
  ORDER BY name ASC;
`;

const fundedNoMilestones = `
  SELECT *
  FROM vw_FundedNoMilestones
  ORDER BY funding_total DESC, name ASC;
`;

const startupDueDiligenceProcedure = "usp_GetStartupDueDiligence";

module.exports = {
  highConfidenceStartups,
  fundingFounderTraceability,
  fundedWithMilestones,
  fundedNoMilestones,
  startupDueDiligenceProcedure,
};