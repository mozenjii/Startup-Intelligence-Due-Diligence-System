const earlyStageInvestmentCandidates = `
  SELECT *
  FROM vw_EarlyStageInvestmentCandidates
  ORDER BY funding_total DESC, announced_date DESC;
`;

const founderBackgroundCandidates = `
  SELECT *
  FROM vw_FounderBackgroundCandidates
  ORDER BY funding_total DESC, founder_name ASC;
`;

const investmentCandidatesProcedure = "usp_GetInvestmentCandidates";

module.exports = {
  earlyStageInvestmentCandidates,
  founderBackgroundCandidates,
  investmentCandidatesProcedure,
};