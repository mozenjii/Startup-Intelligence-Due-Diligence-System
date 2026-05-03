const acquisitions = `
    SELECT *
    FROM vw_AcquisitionTracking
    ORDER BY [date] DESC, price DESC;
`;

const acquisitionTrends = `
  SELECT *
  FROM vw_AcquisitionTrends
  ORDER BY acquisition_year ASC;
`;

const timeToIPO = `
  SELECT *
  FROM vw_TimeToIPO
  ORDER BY years_to_ipo ASC, capital_raised DESC;
`;

const exitComparison = `
  SELECT *
  FROM vw_ExitComparison
  ORDER BY exit_date DESC, name ASC;
`;

const dualExitStartups = `
  SELECT *
  FROM vw_DualExitStartups
  ORDER BY COALESCE(ipo_date, acquisition_date) DESC, name ASC;
`;

module.exports = {
  acquisitions,
  acquisitionTrends,
  timeToIPO,
  exitComparison,
  dualExitStartups,
};