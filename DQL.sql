use SIDS;

SET NOCOUNT ON;

-- 1. MARKET INTELLIGENCE

-- Functionality 1: Top-funded industries
SELECT TOP 10
    s.category_code,
    COUNT(*) AS startup_count,
    SUM(s.funding_total) AS total_funding_usd
FROM Startups AS s
WHERE s.category_code IS NOT NULL
GROUP BY s.category_code
ORDER BY total_funding_usd DESC, startup_count DESC;

-- Functionality 2: Emerging startup sectors with significant activity
SELECT
    s.category_code,
    COUNT(*) AS active_startups,
    AVG(s.funding_total) AS avg_funding_usd
FROM Startups AS s
WHERE s.first_funding_at >= '2010-01-01'
  AND s.category_code IS NOT NULL
GROUP BY s.category_code
HAVING COUNT(*) >= 20
ORDER BY active_startups DESC, avg_funding_usd DESC;

-- Functionality 3: Geographic funding trends by country
SELECT
    s.country_code,
    COUNT(*) AS startup_count,
    SUM(s.funding_total) AS total_funding_usd
FROM Startups AS s
WHERE s.country_code IS NOT NULL
GROUP BY s.country_code
ORDER BY total_funding_usd DESC, startup_count DESC;

-- Functionality 4: Funding growth pattern over time
SELECT
    YEAR(s.first_funding_at) AS funding_year,
    COUNT(*) AS startups_first_funded,
    SUM(s.funding_total) AS total_funding_usd
FROM Startups AS s
WHERE s.first_funding_at IS NOT NULL
GROUP BY YEAR(s.first_funding_at)
ORDER BY funding_year ASC;

-- 2. DEAL SOURCING

-- Functionality 5: Source investment candidates by stage, funding size, and sector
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
  AND s.funding_total BETWEEN 100000 AND 10000000
  AND (
        s.category_code IN ('software', 'mobile', 'web', 'enterprise', 'analytics', 'health')
        OR s.tag_list LIKE '%ai%'
        OR s.tag_list LIKE '%fintech%'
        OR s.description LIKE '%artificial intelligence%'
      )
ORDER BY s.funding_total DESC, fr.announced_date DESC;

-- Functionality 6: Deal sourcing based on founder background error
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
WHERE fr.round_type IN ('seed', 'series_a')
  AND (
        ISNULL(f.biography, '') LIKE '%Stanford%'
        OR ISNULL(f.biography, '') LIKE '%MIT%'
        OR ISNULL(f.biography, '') LIKE '%Google%'
        OR ISNULL(f.biography, '') LIKE '%finance%'
        OR ISNULL(f.biography, '') LIKE '%investment%'
      )
ORDER BY s.funding_total DESC, founder_name ASC;

-- 3. DUE DILIGENCE

-- Functionality 7: High-confidence startups with verified sources and milestone history
SELECT
    s.startup_id,
    s.name,
    src.source_name,
    src.credibility_score,
    s.funding_total
FROM Startups AS s
INNER JOIN Sources AS src
    ON s.source_id = src.source_id
WHERE src.verified_status = 1
  AND src.credibility_score >= 4.00
  AND s.startup_id IN (
        SELECT m.startup_id
        FROM Milestones AS m
        GROUP BY m.startup_id
        HAVING COUNT(*) >= 2
      )
ORDER BY src.credibility_score DESC, s.funding_total DESC;

-- Functionality 8: Due-diligence screen using funding history and founder traceability
SELECT
    s.startup_id,
    s.name,
    s.funding_total,
    (
        SELECT SUM(ISNULL(fr2.funding_amount, 0))
        FROM Funding_Rounds AS fr2
        WHERE fr2.startup_id = s.startup_id
    ) AS recorded_round_total,
    COUNT(DISTINCT sf.founder_id) AS founder_count
FROM Startups AS s
INNER JOIN Startup_Founders AS sf
    ON s.startup_id = sf.startup_id
WHERE s.startup_id IN (
        SELECT fr.startup_id
        FROM Funding_Rounds AS fr
        GROUP BY fr.startup_id
        HAVING COUNT(*) >= 2
      )
GROUP BY s.startup_id, s.name, s.funding_total
ORDER BY recorded_round_total DESC, founder_count DESC;

-- 4. DEAL EXECUTION

-- Functionality 9: Record a new startup, founder, fund, round, investment, and milestone
INSERT INTO Sources (source_name, source_url, source_description, credibility_score, verified_status)
VALUES ('Phase2 Demo Source', 'https://demo-source.local', 'Temporary source for Phase 2 insert demonstration.', 4.80, 1);

INSERT INTO Startups (
    name, domain, homepage_url, description, overview, category_code, tag_list,
    status, founded_at, country_code, funding_total, funding_rounds_count,
    first_funding_at, last_funding_at, updated_at, source_id
)
VALUES (
    'Phase2 Demo Startup',
    'phase2demo.com',
    'http://phase2demo.com',
    'Temporary startup created to demonstrate insert operations.',
    'Phase 2 demonstration startup for a VC due-diligence workflow.',
    'software',
    'software, demo, venture',
    'operating',
    '2024-01-10',
    'USA',
    750000.00,
    1,
    '2025-03-01',
    '2025-03-01',
    GETDATE(),
    (
        SELECT TOP 1 source_id
        FROM Sources
        WHERE source_name = 'Phase2 Demo Source'
        ORDER BY source_id DESC
    )
);

INSERT INTO Founders (first_name, last_name, gender, linkedin_url, twitter_url, biography, source_id)
VALUES (
    'Areeb',
    'Khan',
    NULL,
    NULL,
    'https://twitter.com/areeb_demo',
    'Temporary founder profile for the Phase 2 insert demonstration.',
    (
        SELECT TOP 1 source_id
        FROM Sources
        WHERE source_name = 'Phase2 Demo Source'
        ORDER BY source_id DESC
    )
);

INSERT INTO Startup_Founders (startup_id, founder_id, role)
VALUES (
    (
        SELECT TOP 1 startup_id
        FROM Startups
        WHERE name = 'Phase2 Demo Startup'
        ORDER BY startup_id DESC
    ),
    (
        SELECT TOP 1 founder_id
        FROM Founders
        WHERE first_name = 'Areeb'
          AND last_name = 'Khan'
        ORDER BY founder_id DESC
    ),
    'Founder & CEO'
);

INSERT INTO Funds (fund_name, fund_type, [date], headquarters, assets_under_management, investment_focus, website_url, source_id)
VALUES (
    'Phase2 Demo Ventures',
    'venture_capital',
    '2020-01-01',
    'San Francisco, CA, USA',
    25000000.00,
    'software, early_stage',
    'http://phase2demoventures.com',
    (
        SELECT TOP 1 source_id
        FROM Sources
        WHERE source_name = 'Phase2 Demo Source'
        ORDER BY source_id DESC
    )
);

INSERT INTO Funding_Rounds (startup_id, round_type, funding_amount, announced_date, pre_money_valuation, post_money_valuation)
VALUES (
    (
        SELECT TOP 1 startup_id
        FROM Startups
        WHERE name = 'Phase2 Demo Startup'
        ORDER BY startup_id DESC
    ),
    'seed',
    750000.00,
    '2025-03-01',
    3000000.00,
    3750000.00
);

INSERT INTO Investments (funding_round_id, fund_id, investment_amount, is_lead_investor, [date])
VALUES (
    (
        SELECT TOP 1 fr.funding_round_id
        FROM Funding_Rounds AS fr
        INNER JOIN Startups AS s
            ON fr.startup_id = s.startup_id
        WHERE s.name = 'Phase2 Demo Startup'
          AND fr.round_type = 'seed'
        ORDER BY fr.funding_round_id DESC
    ),
    (
        SELECT TOP 1 fund_id
        FROM Funds
        WHERE fund_name = 'Phase2 Demo Ventures'
        ORDER BY fund_id DESC
    ),
    750000.00,
    1,
    '2025-03-01'
);

INSERT INTO Milestones (startup_id, type, [date], description, source_id)
VALUES (
    (
        SELECT TOP 1 startup_id
        FROM Startups
        WHERE name = 'Phase2 Demo Startup'
        ORDER BY startup_id DESC
    ),
    'product_launch',
    '2025-03-15',
    'Temporary milestone created for insert demonstration.',
    (
        SELECT TOP 1 source_id
        FROM Sources
        WHERE source_name = 'Phase2 Demo Source'
        ORDER BY source_id DESC
    )
);

SELECT
    s.name AS startup_name,
    f.fund_name,
    fr.round_type,
    i.investment_amount
FROM Startups AS s
INNER JOIN Funding_Rounds AS fr
    ON s.startup_id = fr.startup_id
INNER JOIN Investments AS i
    ON fr.funding_round_id = i.funding_round_id
INNER JOIN Funds AS f
    ON i.fund_id = f.fund_id
WHERE s.name = 'Phase2 Demo Startup';

-- Functionality 10: Update source credibility for verified entries
UPDATE Sources
SET
    credibility_score = 4.25,
    verified_status = 1
WHERE source_name LIKE '%crunchbase%'
  AND credibility_score < 4.25;

SELECT TOP 10
    source_id,
    source_name,
    credibility_score,
    verified_status
FROM Sources
WHERE source_name LIKE '%crunchbase%'
ORDER BY credibility_score DESC, source_id ASC;

-- Functionality 11: Delete a temporary milestone entry
INSERT INTO Sources (source_name, source_url, source_description, credibility_score, verified_status)
VALUES ('Delete Demo Source', 'https://delete-demo.local', 'Temporary source for delete demonstration.', 4.00, 1);

INSERT INTO Startups (
    name, domain, homepage_url, description, overview, category_code, tag_list,
    status, founded_at, country_code, funding_total, funding_rounds_count,
    first_funding_at, last_funding_at, updated_at, source_id
)
VALUES (
    'Delete Demo Startup',
    'deletedemo.com',
    'http://deletedemo.com',
    'Temporary startup for delete demonstration.',
    'Temporary record used to demonstrate delete queries safely.',
    'analytics',
    'analytics, demo, cleanup',
    'operating',
    '2024-02-01',
    'USA',
    0.00,
    0,
    NULL,
    NULL,
    GETDATE(),
    (
        SELECT TOP 1 source_id
        FROM Sources
        WHERE source_name = 'Delete Demo Source'
        ORDER BY source_id DESC
    )
);

INSERT INTO Milestones (startup_id, type, [date], description, source_id)
VALUES (
    (
        SELECT TOP 1 startup_id
        FROM Startups
        WHERE name = 'Delete Demo Startup'
        ORDER BY startup_id DESC
    ),
    'demo_cleanup',
    '2025-04-01',
    'Temporary milestone that will be deleted.',
    (
        SELECT TOP 1 source_id
        FROM Sources
        WHERE source_name = 'Delete Demo Source'
        ORDER BY source_id DESC
    )
);

DELETE FROM Milestones
WHERE milestone_id = (
    SELECT TOP 1 milestone_id
    FROM Milestones
    WHERE description = 'Temporary milestone that will be deleted.'
    ORDER BY milestone_id DESC
);

SELECT *
FROM Milestones
WHERE description = 'Temporary milestone that will be deleted.';

-- 5. FUNDRAISING ANALYSIS

-- Functionality 12: Startups ranked by total funding
SELECT TOP 15
    s.startup_id,
    s.name,
    s.category_code,
    s.funding_total,
    s.funding_rounds_count
FROM Startups AS s
ORDER BY s.funding_total DESC, s.funding_rounds_count DESC;

-- Functionality 13: Average, minimum, and maximum funding by round type
SELECT
    fr.round_type,
    COUNT(*) AS round_count,
    AVG(fr.funding_amount) AS avg_round_size,
    MIN(fr.funding_amount) AS min_round_size,
    MAX(fr.funding_amount) AS max_round_size
FROM Funding_Rounds AS fr
WHERE fr.funding_amount IS NOT NULL
GROUP BY fr.round_type
HAVING COUNT(*) >= 5
ORDER BY avg_round_size DESC;

-- Functionality 14: Year-wise funding trends
SELECT
    YEAR(fr.announced_date) AS funding_year,
    COUNT(*) AS rounds_announced,
    SUM(fr.funding_amount) AS total_raised_usd
FROM Funding_Rounds AS fr
WHERE fr.announced_date IS NOT NULL
GROUP BY YEAR(fr.announced_date)
ORDER BY funding_year ASC;

-- 6. BENCHMARKING

-- Functionality 15: Startups outperforming their category average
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
      )
ORDER BY s.category_code ASC, s.funding_total DESC;

-- Functionality 16: Benchmark startups by funding rounds, milestones, and exit status
SELECT TOP 20
    s.startup_id,
    s.name,
    COUNT(DISTINCT fr.funding_round_id) AS round_count,
    COUNT(DISTINCT m.milestone_id) AS milestone_count,
    CASE
        WHEN ipo.startup_id IS NOT NULL THEN 'IPO'
        WHEN acq.acquired_startup_id IS NOT NULL THEN 'Acquired'
        ELSE 'Private'
    END AS exit_status
FROM Startups AS s
LEFT JOIN Funding_Rounds AS fr
    ON s.startup_id = fr.startup_id
LEFT JOIN Milestones AS m
    ON s.startup_id = m.startup_id
LEFT JOIN IPOs AS ipo
    ON s.startup_id = ipo.startup_id
LEFT JOIN Acquisitions AS acq
    ON s.startup_id = acq.acquired_startup_id
GROUP BY
    s.startup_id,
    s.name,
    ipo.startup_id,
    acq.acquired_startup_id
ORDER BY round_count DESC, milestone_count DESC, s.name ASC;

-- 7. NETWORKING ANALYSIS

-- Functionality 17: Founders involved in multiple startups
SELECT
    f.founder_id,
    CONCAT(f.first_name, ' ', ISNULL(f.last_name, '')) AS founder_name,
    COUNT(DISTINCT sf.startup_id) AS startup_count
FROM Founders AS f
INNER JOIN Startup_Founders AS sf
    ON f.founder_id = sf.founder_id
GROUP BY f.founder_id, f.first_name, f.last_name
HAVING COUNT(DISTINCT sf.startup_id) > 1
ORDER BY startup_count DESC, founder_name ASC;

-- Functionality 18: Funds connected to multiple startups
SELECT
    fu.fund_id,
    fu.fund_name,
    COUNT(DISTINCT fr.startup_id) AS startups_backed,
    SUM(ISNULL(i.investment_amount, 0)) AS total_invested_usd
FROM Funds AS fu
INNER JOIN Investments AS i
    ON fu.fund_id = i.fund_id
INNER JOIN Funding_Rounds AS fr
    ON i.funding_round_id = fr.funding_round_id
GROUP BY fu.fund_id, fu.fund_name
HAVING COUNT(DISTINCT fr.startup_id) > 3
ORDER BY startups_backed DESC, total_invested_usd DESC;

-- 8. ASSET ALLOCATION & PORTFOLIO MANAGEMENT

-- Functionality 19: Industry-wise exposure of each fund
SELECT
    fu.fund_name,
    s.category_code,
    SUM(ISNULL(i.investment_amount, 0)) AS category_exposure_usd
FROM Funds AS fu
INNER JOIN Investments AS i
    ON fu.fund_id = i.fund_id
INNER JOIN Funding_Rounds AS fr
    ON i.funding_round_id = fr.funding_round_id
INNER JOIN Startups AS s
    ON fr.startup_id = s.startup_id
GROUP BY fu.fund_name, s.category_code
ORDER BY fu.fund_name ASC, category_exposure_usd DESC;

-- Functionality 20: Portfolio diversification including funds with no recorded investments
SELECT
    fu.fund_id,
    fu.fund_name,
    COUNT(DISTINCT fr.startup_id) AS startups_backed,
    COUNT(DISTINCT s.category_code) AS categories_backed
FROM Investments AS i
RIGHT JOIN Funds AS fu
    ON i.fund_id = fu.fund_id
LEFT JOIN Funding_Rounds AS fr
    ON i.funding_round_id = fr.funding_round_id
LEFT JOIN Startups AS s
    ON fr.startup_id = s.startup_id
GROUP BY fu.fund_id, fu.fund_name
ORDER BY startups_backed DESC, categories_backed DESC, fu.fund_name ASC;

-- 9. MERGERS & ACQUISITIONS (M&A)

-- Functionality 21: Acquisition tracking using self-join logic
SELECT
    a.acquisition_id,
    acquirer.name AS acquiring_company,
    acquired.name AS acquired_company,
    a.price,
    a.[date]
FROM Acquisitions AS a
INNER JOIN Startups AS acquirer
    ON a.acquiring_startup_id = acquirer.startup_id
INNER JOIN Startups AS acquired
    ON a.acquired_startup_id = acquired.startup_id
ORDER BY a.[date] DESC, a.price DESC;

-- Functionality 22: Acquisition trends by year
SELECT
    YEAR(a.[date]) AS acquisition_year,
    COUNT(*) AS acquisition_count,
    SUM(ISNULL(a.price, 0)) AS disclosed_acquisition_value
FROM Acquisitions AS a
WHERE a.[date] IS NOT NULL
GROUP BY YEAR(a.[date])
ORDER BY acquisition_year ASC;

-- 10. IPO & EXIT ANALYSIS

-- Functionality 23: Time from founding to IPO
SELECT
    s.startup_id,
    s.name,
    s.founded_at,
    ipo.[date] AS ipo_date,
    DATEDIFF(YEAR, s.founded_at, ipo.[date]) AS years_to_ipo,
    ipo.stock_exchange,
    ipo.capital_raised
FROM IPOs AS ipo
INNER JOIN Startups AS s
    ON ipo.startup_id = s.startup_id
WHERE s.founded_at IS NOT NULL
  AND ipo.[date] IS NOT NULL
ORDER BY years_to_ipo ASC, ipo.capital_raised DESC;

-- Functionality 24: Compare IPO exits and acquisition exits
SELECT
    s.startup_id,
    s.name,
    'IPO' AS exit_type,
    ipo.[date] AS exit_date
FROM Startups AS s
INNER JOIN IPOs AS ipo
    ON s.startup_id = ipo.startup_id

UNION

SELECT
    s.startup_id,
    s.name,
    'Acquisition' AS exit_type,
    a.[date] AS exit_date
FROM Startups AS s
INNER JOIN Acquisitions AS a
    ON s.startup_id = a.acquired_startup_id

ORDER BY exit_date DESC, name ASC;

-- Functionality 25: Startups appearing in either IPO or acquisition exit datasets
WITH IPOExit AS (
    SELECT startup_id, [date] AS ipo_date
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
    ON s.startup_id = COALESCE(i.startup_id, a.startup_id)
ORDER BY COALESCE(i.ipo_date, a.acquisition_date) DESC, s.name ASC;

-- Functionality 26: Startups with both funding rounds and milestone history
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
      )
ORDER BY s.name ASC;

-- Functionality 27: Funded startups that still have no milestone records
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
      )
ORDER BY s.funding_total DESC, s.name ASC;
