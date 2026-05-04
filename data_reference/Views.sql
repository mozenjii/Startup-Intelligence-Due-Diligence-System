use SIDS;

-- MARKET ANALYSIS
-- Top Funded Insutries  Views
CREATE OR ALTER VIEW vw_TopFundedIndustries AS
SELECT TOP 100 PERCENT
    s.category_code,
    COUNT(*) AS startup_count,
    SUM(s.funding_total) AS total_funding_usd
FROM Startups AS s
WHERE s.category_code IS NOT NULL
GROUP BY s.category_code;


-- Emerging Sectors
CREATE or ALTER VIEW vw_EmergingSectors AS
SELECT
    s.category_code,
    COUNT(*) active_startups,
    AVG(s.funding_total) avg_funding_usd
FROM Startups s
WHERE s.first_funding_at >= '2011-5-5'
  AND s.category_code IS NOT NULL
GROUP BY s.category_code
HAVING COUNT(*) >= 20;


-- Geographic Funding Trends
CREATE VIEW vw_GeographicFundingTrends AS
SELECT
    s.country_code,
    COUNT(*) startup_count,
    SUM(s.funding_total) total_funding_usd
FROM Startups s
WHERE s.country_code IS NOT NULL
GROUP BY s.country_code;

-- Yealy Funding Trends
CREATE VIEW vw_FundingGrowthOverTime AS
SELECT
    YEAR(s.first_funding_at) funding_year,
    COUNT(*) startups_first_funded,
    SUM(s.funding_total) total_funding_usd
FROM Startups s
WHERE s.first_funding_at IS NOT NULL
GROUP BY YEAR(s.first_funding_at);


-- DEAL SOURCING
-- Early Stage Startups
CREATE VIEW vw_EarlyStageInvestmentCandidates AS
SELECT DISTINCT
    s.startup_id,
    s.name,
    s.category_code,
    s.funding_total,
    fr.round_type,
    fr.announced_date
FROM Startups AS s
INNER JOIN Funding_Rounds AS fr
    ON s.startup_id = fr.startup_id
WHERE fr.round_type IN ('seed', 'series_a', 'angel')
  AND s.funding_total BETWEEN 100000 AND 10000000;


  -- Founders with elite background
CREATE VIEW vw_FounderBackgroundCandidates AS
SELECT DISTINCT
    s.startup_id,
    s.name,
    s.category_code,
    s.funding_total,
    fr.round_type,
    CONCAT(f.first_name, ' ', ISNULL(f.last_name, '')) AS founder_name,
    f.biography
FROM Startups AS s
INNER JOIN Funding_Rounds AS fr
    ON s.startup_id = fr.startup_id
INNER JOIN Startup_Founders AS sf
    ON s.startup_id = sf.startup_id
INNER JOIN Founders AS f
    ON sf.founder_id = f.founder_id
WHERE (
        ISNULL(f.biography, '') LIKE '%Stanford%'
        OR ISNULL(f.biography, '') LIKE '%MIT%'
        OR ISNULL(f.biography, '') LIKE '%Google%'
        OR ISNULL(f.biography, '') LIKE '%finance%'
        OR ISNULL(f.biography, '') LIKE '%investment%'
        OR ISNULL(f.biography, '') LIKE '%phd%'
        OR ISNULL(f.biography, '') LIKE '%%'
      );

-- High Confidence Startups
CREATE VIEW vw_HighConfidenceStartups AS
SELECT
    s.startup_id,
    s.name,
    src.source_name,
    src.credibility_score,
    s.funding_total
FROM Startups AS s
INNER JOIN Sources AS src
    ON s.source_id = src.source_id
WHERE src.verified_status    = 1
  AND src.credibility_score  >= 4.00
  AND s.startup_id IN (
        SELECT m.startup_id
        FROM Milestones AS m
        GROUP BY m.startup_id
        HAVING COUNT(*) >= 2
      );

-- Founder Funding Traceability
CREATE VIEW vw_DueDiligenceScreen AS
SELECT
    s.startup_id,
    s.name,
    s.funding_total,
    (
        SELECT SUM(ISNULL(fr2.funding_amount, 0))
        FROM Funding_Rounds AS fr2
        WHERE fr2.startup_id = s.startup_id
    )                              AS recorded_round_total,
    COUNT(DISTINCT sf.founder_id)  AS founder_count
FROM Startups AS s
INNER JOIN Startup_Founders AS sf
    ON s.startup_id = sf.startup_id
WHERE s.startup_id IN (
        SELECT fr.startup_id
        FROM Funding_Rounds AS fr
        GROUP BY fr.startup_id
        HAVING COUNT(*) >= 2
      )
GROUP BY s.startup_id, s.name, s.funding_total;


--Funded with Milestones
CREATE OR ALTER VIEW vw_FundedWithMilestones AS
SELECT
    s.startup_id,
    s.name
FROM Startups AS s
WHERE s.startup_id IN (
        SELECT fr.startup_id
        FROM Funding_Rounds AS fr
        INTERSECT
        SELECT m.startup_id
        FROM Milestones AS m
      );


-- Funded with no milestones
CREATE OR ALTER VIEW vw_FundedNoMilestones AS
SELECT
    s.startup_id,
    s.name,
    s.funding_total
FROM Startups AS s
WHERE s.startup_id IN (
        SELECT fr.startup_id
        FROM Funding_Rounds AS fr
        EXCEPT
        SELECT m.startup_id
        FROM Milestones AS m
      );


-- Top Funded Start-ups
CREATE VIEW vw_TopFundedStartups AS
SELECT TOP 15
    s.startup_id,
    s.name,
    s.category_code,
    s.funding_total,
    s.funding_rounds_count
FROM Startups AS s
ORDER BY s.funding_total DESC, s.funding_rounds_count DESC;


-- Round Type Summary
CREATE VIEW vw_RoundTypeSummary AS
SELECT
    fr.round_type,
    COUNT(*)                  AS round_count,
    AVG(fr.funding_amount)    AS avg_round_size,
    MIN(fr.funding_amount)    AS min_round_size,
    MAX(fr.funding_amount)    AS max_round_size
FROM Funding_Rounds AS fr
WHERE fr.funding_amount IS NOT NULL
GROUP BY fr.round_type
HAVING COUNT(*) >= 5;


-- Year Wise Funding Trends
CREATE VIEW vw_YearWiseFundingTrends AS
SELECT
    YEAR(fr.announced_date)   AS funding_year,
    COUNT(*)                  AS rounds_announced,
    SUM(fr.funding_amount)    AS total_raised_usd
FROM Funding_Rounds AS fr
WHERE fr.announced_date IS NOT NULL
GROUP BY YEAR(fr.announced_date);


-- Above Average Funded Start-ups
CREATE VIEW vw_AboveAverageFundedStartups AS
SELECT
    s.startup_id,
    s.name,
    s.category_code,
    s.funding_total
FROM Startups AS s
WHERE s.category_code IS NOT NULL
  AND s.funding_total > (
        SELECT AVG(s2.funding_total)
        FROM Startups AS s2
        WHERE s2.category_code = s.category_code
      );


-- Top 20 best startups with exits
CREATE or ALTER VIEW vw_StartupBenchmark AS
SELECT TOP 20
    s.startup_id,
    s.name,
    COUNT(DISTINCT fr.funding_round_id)  AS round_count,
    COUNT(DISTINCT m.milestone_id)       AS milestone_count,
    CASE
        WHEN ipo.startup_id          IS NOT NULL THEN 'IPO'
        WHEN acq.acquired_startup_id IS NOT NULL THEN 'Acquired'
        ELSE 'Private'
    END                                  AS exit_status
FROM Startups AS s
LEFT JOIN Funding_Rounds AS fr   ON s.startup_id = fr.startup_id
LEFT JOIN Milestones     AS m    ON s.startup_id = m.startup_id
LEFT JOIN IPOs           AS ipo  ON s.startup_id = ipo.startup_id
LEFT JOIN Acquisitions   AS acq  ON s.startup_id = acq.acquired_startup_id
GROUP BY
    s.startup_id,
    s.name,
    ipo.startup_id,
    acq.acquired_startup_id
ORDER BY round_count DESC, milestone_count DESC, s.name ASC;


-- Serial Founders
CREATE VIEW vw_SerialFounders AS
SELECT
    f.founder_id,
    CONCAT(f.first_name, ' ', ISNULL(f.last_name, '')) AS founder_name,
    COUNT(DISTINCT sf.startup_id)                       AS startup_count
FROM Founders AS f
INNER JOIN Startup_Founders AS sf
    ON f.founder_id = sf.founder_id
GROUP BY f.founder_id, f.first_name, f.last_name
HAVING COUNT(DISTINCT sf.startup_id) > 1;


-- Active Funds who are investing
CREATE VIEW vw_ActiveFunds AS
SELECT
    fu.fund_id,
    fu.fund_name,
    COUNT(DISTINCT fr.startup_id)      AS startups_backed,
    SUM(ISNULL(i.investment_amount, 0)) AS total_invested_usd
FROM Funds AS fu
INNER JOIN Investments    AS i   ON fu.fund_id        = i.fund_id
INNER JOIN Funding_Rounds AS fr  ON i.funding_round_id = fr.funding_round_id
GROUP BY fu.fund_id, fu.fund_name
HAVING COUNT(DISTINCT fr.startup_id) > 3;

-- Industry Wise Capital Exposure per Fund
CREATE VIEW vw_FundIndustryExposure AS
SELECT
    fu.fund_name,
    s.category_code,
    SUM(ISNULL(i.investment_amount, 0)) AS category_exposure_usd
FROM Funds AS fu
INNER JOIN Investments    AS i   ON fu.fund_id        = i.fund_id
INNER JOIN Funding_Rounds AS fr  ON i.funding_round_id = fr.funding_round_id
INNER JOIN Startups       AS s   ON fr.startup_id     = s.startup_id
GROUP BY fu.fund_name, s.category_code;

-- Diversification Per Fund
CREATE VIEW vw_PortfolioDiversification AS
SELECT
    fu.fund_id,
    fu.fund_name,
    COUNT(DISTINCT fr.startup_id)    AS startups_backed,
    COUNT(DISTINCT s.category_code)  AS categories_backed
FROM Investments AS i
RIGHT JOIN Funds fu  
ON i.fund_id= fu.fund_id
LEFT  JOIN Funding_Rounds fr  
ON i.funding_round_id = fr.funding_round_id
LEFT  JOIN Startups s   
ON fr.startup_id = s.startup_id
GROUP BY fu.fund_id, fu.fund_name;


-- Aquisition Tracking
CREATE VIEW vw_AcquisitionTracking AS
SELECT
    a.acquisition_id,
    acquirer.name  AS acquiring_company,
    acquired.name  AS acquired_company,
    a.price,
    a.[date]
FROM Acquisitions AS a
INNER JOIN Startups AS acquirer ON a.acquiring_startup_id = acquirer.startup_id
INNER JOIN Startups AS acquired ON a.acquired_startup_id  = acquired.startup_id;



-- Year-wise acquisition counts and disclosed values
CREATE VIEW vw_AcquisitionTrends AS
SELECT
    YEAR(a.[date]) acquisition_year,
    COUNT(*) acquisition_count,
    SUM(ISNULL(a.price, 0)) disclosed_acquisition_value
FROM Acquisitions AS a
WHERE a.[date] IS NOT NULL
GROUP BY YEAR(a.[date]);



-- Years from Founding to IPO for all startups
CREATE VIEW vw_TimeToIPO AS
SELECT
    s.startup_id,
    s.name,
    s.founded_at,
    ipo.[date] ipo_date,
    DATEDIFF(YEAR, s.founded_at, ipo.[date]) years_to_ipo,
    ipo.stock_exchange,
    ipo.capital_raised
FROM IPOs AS ipo
INNER JOIN Startups AS s ON ipo.startup_id = s.startup_id
WHERE s.founded_at  IS NOT NULL
  AND ipo.[date]    IS NOT NULL;



-- List all IPO & Acquisition exits
CREATE VIEW vw_ExitComparison AS
SELECT
    s.startup_id,
    s.name,
    'IPO' exit_type,
    ipo.[date] exit_date
FROM Startups AS s
INNER JOIN IPOs AS ipo ON s.startup_id = ipo.startup_id

UNION

SELECT
    s.startup_id,
    s.name,
    'Acquisition' exit_type,
    a.[date] exit_date
FROM Startups AS s
INNER JOIN Acquisitions AS a ON s.startup_id = a.acquired_startup_id;


-- Strt-ups with both an IPO and an acquisition
CREATE VIEW vw_DualExitStartups AS
WITH IPOExit AS (
    SELECT startup_id,           [date] AS ipo_date
    FROM IPOs
),
AcquisitionExit AS (
    SELECT acquired_startup_id AS startup_id, [date] AS acquisition_date
    FROM Acquisitions
)
SELECT
    COALESCE(i.startup_id, a.startup_id) AS startup_id,
    s.name,
    i.ipo_date,
    a.acquisition_date
FROM IPOExit AS i
FULL OUTER JOIN AcquisitionExit AS a
    ON i.startup_id = a.startup_id
INNER JOIN Startups AS s
    ON s.startup_id = COALESCE(i.startup_id, a.startup_id);



--WishList Summary
CREATE VIEW vw_WishlistSummary AS
SELECT
    w.wishlist_id,
    u.username,
    u.role,
    s.name          AS startup_name,
    s.category_code,
    s.country_code,
    s.funding_total,
    w.notes         AS analyst_note,
    w.added_at
FROM Wishlist   AS w
INNER JOIN Users    AS u ON w.user_id   = u.user_id
INNER JOIN Startups AS s ON w.startup_id = s.startup_id;