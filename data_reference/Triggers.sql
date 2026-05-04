use SIDS;



CREATE OR ALTER TRIGGER trg_Startups_AfterInsert_Audit
ON Startups
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Audit_Log (table_name, operation, record_id, details)
    SELECT
        'Startups',
        'INSERT',
        i.startup_id,
        CONCAT(
            '{"name":"', ISNULL(REPLACE(i.name, '"', '\"'), ''), '"',
            ',"category_code":"', ISNULL(REPLACE(i.category_code, '"', '\"'), ''), '"',
            ',"country_code":"', ISNULL(REPLACE(i.country_code, '"', '\"'), ''), '"}'
        )
    FROM inserted AS i;
END;
GO

CREATE OR ALTER TRIGGER trg_Startups_AfterUpdate_Audit
ON Startups
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Audit_Log (table_name, operation, record_id, details)
    SELECT
        'Startups',
        'UPDATE',
        i.startup_id,
        CONCAT(
            '{"old_funding_total":', ISNULL(CAST(d.funding_total AS VARCHAR(30)), 'null'),
            ',"new_funding_total":', ISNULL(CAST(i.funding_total AS VARCHAR(30)), 'null'),
            ',"old_status":"', ISNULL(REPLACE(d.status, '"', '\"'), ''), '"',
            ',"new_status":"', ISNULL(REPLACE(i.status, '"', '\"'), ''), '"}'
        )
    FROM inserted AS i
    INNER JOIN deleted AS d ON i.startup_id = d.startup_id
    WHERE ISNULL(i.funding_total, -1) <> ISNULL(d.funding_total, -1)
       OR ISNULL(i.status, '') <> ISNULL(d.status, '');
END;
GO

CREATE OR ALTER TRIGGER trg_Startups_AfterDelete_Audit
ON Startups
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Audit_Log (table_name, operation, record_id, details)
    SELECT
        'Startups',
        'DELETE',
        d.startup_id,
        CONCAT(
            '{"name":"', ISNULL(REPLACE(d.name, '"', '\"'), ''), '"',
            ',"funding_total":', ISNULL(CAST(d.funding_total AS VARCHAR(30)), '0'), '}'
        )
    FROM deleted AS d;
END;
GO

CREATE OR ALTER TRIGGER trg_Sources_AfterUpdate_Credibility
ON Sources
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM inserted AS i
        INNER JOIN deleted AS d ON i.source_id = d.source_id
        WHERE d.verified_status = 1
          AND i.credibility_score < d.credibility_score
    )
    BEGIN
        RAISERROR ('Cannot lower the credibility score of a verified source.', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END;

    IF UPDATE(credibility_score) OR UPDATE(verified_status)
    BEGIN
        INSERT INTO Audit_Log (table_name, operation, record_id, details)
        SELECT
            'Sources',
            'UPDATE',
            i.source_id,
            CONCAT(
                '{"old_credibility_score":', ISNULL(CAST(d.credibility_score AS VARCHAR(10)), 'null'),
                ',"new_credibility_score":', ISNULL(CAST(i.credibility_score AS VARCHAR(10)), 'null'),
                ',"old_verified_status":', CAST(ISNULL(d.verified_status, 0) AS VARCHAR(1)),
                ',"new_verified_status":', CAST(ISNULL(i.verified_status, 0) AS VARCHAR(1)), '}'
            )
        FROM inserted AS i
        INNER JOIN deleted AS d ON i.source_id = d.source_id
        WHERE ISNULL(i.credibility_score, -1) <> ISNULL(d.credibility_score, -1)
           OR ISNULL(i.verified_status, 0) <> ISNULL(d.verified_status, 0);
    END;
END;
GO

CREATE OR ALTER TRIGGER trg_FundingRounds_AfterChange_SyncStartup
ON Funding_Rounds
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH affected_startups AS (
        SELECT startup_id FROM inserted
        UNION
        SELECT startup_id FROM deleted
    )
    UPDATE s
    SET
        funding_total = totals.funding_total,
        funding_rounds_count = totals.funding_rounds_count,
        first_funding_at = totals.first_funding_at,
        last_funding_at = totals.last_funding_at,
        updated_at = GETDATE()
    FROM Startups AS s
    INNER JOIN affected_startups AS a ON s.startup_id = a.startup_id
    CROSS APPLY (
        SELECT
            ISNULL(SUM(ISNULL(fr.funding_amount, 0)), 0) AS funding_total,
            COUNT(fr.funding_round_id) AS funding_rounds_count,
            MIN(fr.announced_date) AS first_funding_at,
            MAX(fr.announced_date) AS last_funding_at
        FROM Funding_Rounds AS fr
        WHERE fr.startup_id = s.startup_id
    ) AS totals;
END;
GO

CREATE OR ALTER TRIGGER trg_Milestones_AfterInsertDelete_Audit
ON Milestones
AFTER INSERT, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Audit_Log (table_name, operation, record_id, details)
    SELECT
        'Milestones',
        'INSERT',
        i.milestone_id,
        CONCAT(
            '{"startup_id":', i.startup_id,
            ',"type":"', ISNULL(REPLACE(i.type, '"', '\"'), ''), '"',
            ',"date":"', ISNULL(CONVERT(VARCHAR(10), i.[date], 120), ''), '"}'
        )
    FROM inserted AS i;

    INSERT INTO Audit_Log (table_name, operation, record_id, details)
    SELECT
        'Milestones',
        'DELETE',
        d.milestone_id,
        CONCAT(
            '{"startup_id":', d.startup_id,
            ',"type":"', ISNULL(REPLACE(d.type, '"', '\"'), ''), '"',
            ',"date":"', ISNULL(CONVERT(VARCHAR(10), d.[date], 120), ''), '"}'
        )
    FROM deleted AS d;
END;
GO

CREATE OR ALTER TRIGGER trg_Wishlist_AfterInsertDelete_Audit
ON Wishlist
AFTER INSERT, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Audit_Log (table_name, operation, record_id, details)
    SELECT
        'Wishlist',
        'INSERT',
        i.wishlist_id,
        CONCAT('{"user_id":', i.user_id, ',"startup_id":', i.startup_id, '}')
    FROM inserted AS i;

    INSERT INTO Audit_Log (table_name, operation, record_id, details)
    SELECT
        'Wishlist',
        'DELETE',
        d.wishlist_id,
        CONCAT('{"user_id":', d.user_id, ',"startup_id":', d.startup_id, '}')
    FROM deleted AS d;
END;
GO

CREATE OR ALTER TRIGGER trg_Users_AfterDelete_PreventLastAdmin
ON Users
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM deleted WHERE role = 'admin')
       AND NOT EXISTS (SELECT 1 FROM Users WHERE role = 'admin')
    BEGIN
        RAISERROR ('Cannot delete the last admin account.', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END;
END;
GO
