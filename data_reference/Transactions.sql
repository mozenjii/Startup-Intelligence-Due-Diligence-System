USE SIDS;
GO

-- Full deal execution: source -> startup -> founder -> link -> fund -> round -> investment -> milestone.
BEGIN TRY
    BEGIN TRANSACTION trx_RegisterFullStartupDeal;

    INSERT INTO Sources (source_name, source_url, source_description, credibility_score, verified_status)
    VALUES ('Demo Deal Source', 'https://demo-source.local', 'Reference transaction source.', 4.50, 1);
    DECLARE @source_id BIGINT = SCOPE_IDENTITY();

    INSERT INTO Startups (
        name, domain, homepage_url, description, overview, category_code, tag_list,
        status, founded_at, closed_at, country_code, source_id
    )
    VALUES (
        'Demo Deal Startup', 'demodeal.com', 'https://demodeal.com',
        'Reference transaction startup.', 'Reference transaction startup overview.',
        'software', 'software,vc', 'operating', '2024-01-10', NULL, 'USA', @source_id
    );
    DECLARE @startup_id BIGINT = SCOPE_IDENTITY();

    INSERT INTO Founders (first_name, last_name, gender, linkedin_url, twitter_url, biography, source_id)
    VALUES ('Areeb', 'Khan', NULL, NULL, NULL, 'Reference transaction founder.', @source_id);
    DECLARE @founder_id BIGINT = SCOPE_IDENTITY();

    INSERT INTO Startup_Founders (startup_id, founder_id, role)
    VALUES (@startup_id, @founder_id, 'Founder & CEO');

    INSERT INTO Funds (fund_name, fund_type, [date], headquarters, assets_under_management, investment_focus, website_url, source_id)
    VALUES ('Demo Ventures', 'venture_capital', '2020-01-01', 'San Francisco, CA', 25000000.00, 'software, early_stage', 'https://demo-ventures.local', @source_id);
    DECLARE @fund_id BIGINT = SCOPE_IDENTITY();

    INSERT INTO Funding_Rounds (startup_id, round_type, funding_amount, announced_date, pre_money_valuation, post_money_valuation)
    VALUES (@startup_id, 'seed', 750000.00, '2025-03-01', 3000000.00, 3750000.00);
    DECLARE @funding_round_id BIGINT = SCOPE_IDENTITY();

    INSERT INTO Investments (funding_round_id, fund_id, investment_amount, is_lead_investor, [date])
    VALUES (@funding_round_id, @fund_id, 750000.00, 1, '2025-03-01');

    INSERT INTO Milestones (startup_id, type, [date], description, source_id)
    VALUES (@startup_id, 'product_launch', '2025-03-15', 'Reference transaction milestone.', @source_id);

    COMMIT TRANSACTION trx_RegisterFullStartupDeal;
    PRINT 'trx_RegisterFullStartupDeal committed.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION trx_RegisterFullStartupDeal;
    PRINT 'trx_RegisterFullStartupDeal rolled back: ' + ERROR_MESSAGE();
    THROW;
END CATCH;
GO

-- Safe startup deletion: remove dependent rows before deleting the startup.
DECLARE @delete_startup_id BIGINT = NULL;

IF @delete_startup_id IS NOT NULL
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION trx_DeleteStartupSafely;

        DELETE i
        FROM Investments AS i
        INNER JOIN Funding_Rounds AS fr ON i.funding_round_id = fr.funding_round_id
        WHERE fr.startup_id = @delete_startup_id;

        DELETE FROM Funding_Rounds WHERE startup_id = @delete_startup_id;
        DELETE FROM Milestones WHERE startup_id = @delete_startup_id;
        DELETE FROM Startup_Founders WHERE startup_id = @delete_startup_id;
        DELETE FROM Wishlist WHERE startup_id = @delete_startup_id;
        DELETE FROM IPOs WHERE startup_id = @delete_startup_id;
        DELETE FROM Acquisitions
        WHERE acquiring_startup_id = @delete_startup_id
           OR acquired_startup_id = @delete_startup_id;
        DELETE FROM Startups WHERE startup_id = @delete_startup_id;

        COMMIT TRANSACTION trx_DeleteStartupSafely;
        PRINT 'trx_DeleteStartupSafely committed.';
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION trx_DeleteStartupSafely;
        PRINT 'trx_DeleteStartupSafely rolled back: ' + ERROR_MESSAGE();
        THROW;
    END CATCH;
END;
GO

-- Wishlist add/remove examples.
BEGIN TRY
    BEGIN TRANSACTION trx_WishlistExample;

    DECLARE @wishlist_user_id INT = 1;
    DECLARE @wishlist_startup_id BIGINT = 1;

    IF NOT EXISTS (
        SELECT 1 FROM Wishlist
        WHERE user_id = @wishlist_user_id AND startup_id = @wishlist_startup_id
    )
    BEGIN
        INSERT INTO Wishlist (user_id, startup_id, notes)
        VALUES (@wishlist_user_id, @wishlist_startup_id, 'Reference transaction note.');
    END;

    DELETE FROM Wishlist
    WHERE user_id = @wishlist_user_id
      AND startup_id = @wishlist_startup_id
      AND notes = 'Reference transaction note.';

    COMMIT TRANSACTION trx_WishlistExample;
    PRINT 'trx_WishlistExample committed.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION trx_WishlistExample;
    PRINT 'trx_WishlistExample rolled back: ' + ERROR_MESSAGE();
    THROW;
END CATCH;
GO

-- Source credibility update example.
BEGIN TRY
    BEGIN TRANSACTION trx_UpdateSourceCredibility;

    DECLARE @source_to_update BIGINT = 1;

    UPDATE Sources
    SET credibility_score = 4.75,
        verified_status = 1
    WHERE source_id = @source_to_update;

    COMMIT TRANSACTION trx_UpdateSourceCredibility;
    PRINT 'trx_UpdateSourceCredibility committed.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION trx_UpdateSourceCredibility;
    PRINT 'trx_UpdateSourceCredibility rolled back: ' + ERROR_MESSAGE();
    THROW;
END CATCH;
GO
