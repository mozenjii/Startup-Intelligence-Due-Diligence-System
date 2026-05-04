use SIDS;

-- Get User
create procedure usp_getuser
@username VARCHAR(75),
@password VarCHAR(200)
AS
BEGIN
	SELECT TOP 1 user_id,username,role
	FROM Users
	Where @username = username and @password = password;
END;		


-- Get appropriate candidates
CREATE PROCEDURE usp_GetInvestmentCandidates
    @round_type  VARCHAR(50),
    @min_funding DECIMAL(18,2),
    @max_funding DECIMAL(18,2),
    @sector      VARCHAR(100) = NULL
AS
BEGIN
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
    WHERE fr.round_type   = @round_type
      AND s.funding_total BETWEEN @min_funding AND @max_funding
      AND (
            @sector IS NULL
            OR s.category_code = @sector
          )
    ORDER BY s.funding_total DESC, fr.announced_date DESC;
END;


-- GetFullDueDiligenceStartup
CREATE PROCEDURE usp_GetStartupDueDiligence
    @startup_id BIGINT
AS
BEGIN

    -- Source credibility
    SELECT
        s.startup_id,
        s.name,
        src.source_name,
        src.credibility_score,
        src.verified_status,
        s.funding_total
    FROM Startups AS s
    INNER JOIN Sources AS src ON s.source_id = src.source_id
    WHERE s.startup_id = @startup_id;

    -- Milestone history
    SELECT
        m.milestone_id,
        m.type,
        m.[date],
        m.description
    FROM Milestones AS m
    WHERE m.startup_id = @startup_id
    ORDER BY m.[date] ASC;

    -- Funding rounds vs stated total
    SELECT
        fr.round_type,
        fr.funding_amount,
        fr.announced_date,
        fr.pre_money_valuation,
        fr.post_money_valuation
    FROM Funding_Rounds AS fr
    WHERE fr.startup_id = @startup_id
    ORDER BY fr.announced_date ASC;

    -- Founder list
    SELECT
        f.founder_id,
        CONCAT(f.first_name, ' ', ISNULL(f.last_name, '')) AS founder_name,
        sf.role,
        f.linkedin_url,
        f.biography
    FROM Startup_Founders AS sf
    INNER JOIN Founders AS f ON sf.founder_id = f.founder_id
    WHERE sf.startup_id = @startup_id;
END;

-- Fund's Portfolio Summary
CREATE PROCEDURE usp_GetFundPortfolioSummary
    @fund_id BIGINT = NULL
AS
BEGIN
    -- Industry exposure
    SELECT
        fu.fund_name,
        s.category_code,
        SUM(ISNULL(i.investment_amount, 0)) AS category_exposure_usd
    FROM Funds AS fu
    INNER JOIN Investments    AS i   ON fu.fund_id        = i.fund_id
    INNER JOIN Funding_Rounds AS fr  ON i.funding_round_id = fr.funding_round_id
    INNER JOIN Startups       AS s   ON fr.startup_id     = s.startup_id
    WHERE @fund_id IS NULL OR fu.fund_id = @fund_id
    GROUP BY fu.fund_name, s.category_code
    ORDER BY fu.fund_name ASC, category_exposure_usd DESC;

    -- Diversification summary
    SELECT
        fu.fund_id, fu.fund_name,COUNT(DISTINCT fr2.startup_id) startups_backed, COUNT(DISTINCT s2.category_code) categories_backed
    FROM Investments AS i2
    RIGHT JOIN Funds fu  
    ON i2.fund_id = fu.fund_id
    LEFT  JOIN Funding_Rounds fr2 
    ON i2.funding_round_id  = fr2.funding_round_id
    LEFT  JOIN Startups s2  
    ON fr2.startup_id = s2.startup_id
    WHERE @fund_id IS NULL OR fu.fund_id = @fund_id
    GROUP BY fu.fund_id, fu.fund_name
    ORDER BY startups_backed DESC, categories_backed DESC;
END;


--Updates credibility score and verified status
CREATE PROCEDURE usp_UpdateSourceCredibility
    @source_name_pattern VARCHAR(255),
    @new_score           DECIMAL(3,2),
    @verified            BIT
AS
BEGIN
    UPDATE Sources
    SET
        credibility_score = @new_score,
        verified_status   = @verified
    WHERE source_name    LIKE @source_name_pattern
      AND credibility_score  < @new_score;

    -- Return affected rows for confirmation
    SELECT
        source_id,
        source_name,
        credibility_score,
        verified_status
    FROM Sources
    WHERE source_name LIKE @source_name_pattern
    ORDER BY credibility_score DESC, source_id ASC;
END;


--Adds a startup to a user's wishlist
CREATE PROCEDURE usp_AddToWishlist
    @user_id    INT,
    @startup_id BIGINT,
    @notes      NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (
        SELECT 1 FROM Wishlist
        WHERE user_id = @user_id AND startup_id = @startup_id
    )
    BEGIN
        INSERT INTO Wishlist (user_id, startup_id, notes)
        VALUES (@user_id, @startup_id, @notes);

        PRINT 'Startup added to wishlist.';
    END
    ELSE
    BEGIN
        PRINT 'Startup is already in wishlist.';
    END;
END;


-- Remove From WishList
CREATE PROCEDURE usp_RemoveFromWishlist
    @user_id    INT,
    @startup_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM Wishlist
    WHERE user_id = @user_id AND startup_id = @startup_id;

    IF @@ROWCOUNT = 0
        PRINT 'No matching wishlist entry found.';
    ELSE
        PRINT 'Startup removed from wishlist.';
END;


-- Update WishList
CREATE PROCEDURE usp_UpdateWishlistNote
    @user_id    INT,
    @startup_id BIGINT,
    @notes      NVARCHAR(500)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Wishlist
    SET notes = @notes
    WHERE user_id = @user_id AND startup_id = @startup_id;

    IF @@ROWCOUNT = 0
        PRINT 'Wishlist entry not found.';
    ELSE
        PRINT 'Note updated.';
END;

--Get Wishlist for User
CREATE PROCEDURE usp_GetWishlist
    @user_id INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        w.wishlist_id,
        w.added_at,
        w.notes  analyst_note,
        s.startup_id,
        s.name startup_name,
        s.category_code,
        s.country_code,
        s.status,
        s.funding_total,
        s.funding_rounds_count,
        s.last_funding_at,
        src.source_name,
        src.credibility_score,
        src.verified_status,
        (
            SELECT TOP 1 fr.round_type
            FROM Funding_Rounds AS fr
            WHERE fr.startup_id = s.startup_id
            ORDER BY fr.announced_date DESC
        )                                                    AS latest_round_type
    FROM Wishlist AS w
    INNER JOIN Startups AS s   ON w.startup_id = s.startup_id
    LEFT  JOIN Sources  AS src ON s.source_id  = src.source_id
    WHERE w.user_id = @user_id
    ORDER BY w.added_at DESC;
END;


-- Getting Indivodual Records
CREATE OR ALTER PROCEDURE usp_GetSourceById @source_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Sources WHERE source_id = @source_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetStartupById @startup_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Startups WHERE startup_id = @startup_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetFounderById @founder_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Founders WHERE founder_id = @founder_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetFundById @fund_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Funds WHERE fund_id = @fund_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetFundingRoundById @funding_round_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Funding_Rounds WHERE funding_round_id = @funding_round_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetInvestmentById @investment_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Investments WHERE investment_id = @investment_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetStartupFounderById @startup_founder_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Startup_Founders WHERE startup_founder_id = @startup_founder_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetMilestoneById @milestone_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Milestones WHERE milestone_id = @milestone_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetAcquisitionById @acquisition_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Acquisitions WHERE acquisition_id = @acquisition_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetIPOById @ipo_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM IPOs WHERE ipo_id = @ipo_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetUserById @user_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT user_id, username, role FROM Users WHERE user_id = @user_id;
END;
GO

CREATE OR ALTER PROCEDURE usp_GetWishlistById @wishlist_id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Wishlist WHERE wishlist_id = @wishlist_id;
END;
GO
