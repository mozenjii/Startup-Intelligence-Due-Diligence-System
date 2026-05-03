use SIDS;
CREATE TABLE Sources (
    source_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    source_name VARCHAR(255) NOT NULL,
    source_url VARCHAR(1000),
    source_description NVARCHAR(MAX),
    credibility_score DECIMAL(3,2) DEFAULT 0.00 
        CHECK (credibility_score BETWEEN 0 AND 5),
    verified_status BIT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE()
);



CREATE TABLE Startups (
    startup_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255),
    homepage_url VARCHAR(500),
    description NVARCHAR(MAX),
    overview NVARCHAR(MAX),
    category_code VARCHAR(100),
    tag_list VARCHAR(500),
    status VARCHAR(50),
    founded_at DATE,
    closed_at DATE,
    country_code VARCHAR(10),
    funding_total DECIMAL(18,2) DEFAULT 0,
    funding_rounds_count INT DEFAULT 0,
    first_funding_at DATE,
    last_funding_at DATE,
    updated_at DATETIME DEFAULT GETDATE(),
    source_id BIGINT,
    CONSTRAINT FK_Startups_Sources 
        FOREIGN KEY (source_id) REFERENCES Sources(source_id)
);




CREATE TABLE Founders (
    founder_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    first_name VARCHAR(150),
    last_name VARCHAR(150),
    gender VARCHAR(50),
    linkedin_url VARCHAR(500),
    twitter_url VARCHAR(500),
    biography NVARCHAR(MAX),
    source_id BIGINT,
    CONSTRAINT FK_Founders_Sources 
        FOREIGN KEY (source_id) REFERENCES Sources(source_id)
);


CREATE TABLE Funds (
    fund_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    fund_name VARCHAR(255) NOT NULL,
    fund_type VARCHAR(100),
    date DATE,
    headquarters VARCHAR(255),
    assets_under_management DECIMAL(18,2),
    investment_focus VARCHAR(500),
    website_url VARCHAR(500),
    source_id BIGINT,
    CONSTRAINT FK_Funds_Sources 
        FOREIGN KEY (source_id) REFERENCES Sources(source_id)
);


CREATE TABLE Funding_Rounds (
    funding_round_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    startup_id BIGINT NOT NULL,
    round_type VARCHAR(100),
    funding_amount DECIMAL(18,2),
    announced_date DATE,
    created_at DATETIME DEFAULT GETDATE(),
    pre_money_valuation DECIMAL(18,2),
    post_money_valuation DECIMAL(18,2),
    CONSTRAINT FK_FR_Startup 
        FOREIGN KEY (startup_id) REFERENCES Startups(startup_id)
);


CREATE TABLE Investments (
    investment_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    funding_round_id BIGINT NOT NULL,
    fund_id BIGINT NOT NULL,
    investment_amount DECIMAL(18,2),
    is_lead_investor BIT DEFAULT 0,
    date DATE DEFAULT GETDATE(),
    CONSTRAINT FK_INV_FundingRound 
        FOREIGN KEY (funding_round_id) REFERENCES Funding_Rounds(funding_round_id),
    CONSTRAINT FK_INV_Fund 
        FOREIGN KEY (fund_id) REFERENCES Funds(fund_id)
);

ALTER TABLE Investments
ADD CONSTRAINT UQ_Investments UNIQUE (funding_round_id, fund_id);


CREATE TABLE Startup_Founders (
    startup_founder_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    startup_id BIGINT NOT NULL,
    founder_id BIGINT NOT NULL,
    role VARCHAR(150),
    CONSTRAINT FK_SF_Startup 
        FOREIGN KEY (startup_id) REFERENCES Startups(startup_id),
    CONSTRAINT FK_SF_Founder 
        FOREIGN KEY (founder_id) REFERENCES Founders(founder_id)
);

ALTER TABLE Startup_Founders
ADD CONSTRAINT UQ_StartupFounder UNIQUE (startup_id, founder_id);


CREATE TABLE Milestones (
    milestone_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    startup_id BIGINT NOT NULL,
    type VARCHAR(150),
    date DATE,
    description NVARCHAR(MAX),
    source_id BIGINT,
    CONSTRAINT FK_Milestone_Startup 
        FOREIGN KEY (startup_id) REFERENCES Startups(startup_id),
    CONSTRAINT FK_Milestone_Source 
        FOREIGN KEY (source_id) REFERENCES Sources(source_id)
);


CREATE TABLE Acquisitions (
    acquisition_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    acquiring_startup_id BIGINT,
    acquired_startup_id BIGINT,
    price DECIMAL(18,2),
    date DATE,
    source_id BIGINT,
    CONSTRAINT FK_Acq_Acquirer 
        FOREIGN KEY (acquiring_startup_id) REFERENCES Startups(startup_id),
    CONSTRAINT FK_Acq_Acquired 
        FOREIGN KEY (acquired_startup_id) REFERENCES Startups(startup_id),
    CONSTRAINT FK_Acq_Sources 
        FOREIGN KEY (source_id) REFERENCES Sources(source_id)
);


CREATE TABLE IPOs (
    ipo_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    startup_id BIGINT NOT NULL,
    date DATE,
    stock_exchange VARCHAR(150),
    ipo_valuation DECIMAL(18,2),
    capital_raised DECIMAL(18,2),
    CONSTRAINT FK_IPO_Startup 
        FOREIGN KEY (startup_id) REFERENCES Startups(startup_id)
);

CREATE TABLE Users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    username VARCHAR(75) NOT NULL UNIQUE,
    password VARCHAR(200) NOT NULL,
    role VARCHAR(10) Check (role IN ('analyst','admin'))
);


--WishList
CREATE TABLE Wishlist (
    wishlist_id   BIGINT   IDENTITY(1,1) PRIMARY KEY,
    user_id       INT NOT NULL,
    startup_id    BIGINT NOT NULL,
    notes         NVARCHAR(500) NULL,                      
    added_at      DATETIME DEFAULT GETDATE(),

    CONSTRAINT FK_Wishlist_User
        FOREIGN KEY (user_id)    REFERENCES Users(user_id),
    CONSTRAINT FK_Wishlist_Startup
        FOREIGN KEY (startup_id) REFERENCES Startups(startup_id),
    CONSTRAINT UQ_Wishlist_UserStartup
        UNIQUE (user_id, startup_id)                   
);

CREATE TABLE Audit_Log (
        audit_id BIGINT IDENTITY(1,1) PRIMARY KEY,
        table_name VARCHAR(100) NOT NULL,
        operation VARCHAR(10) NOT NULL,
        record_id BIGINT NULL,
        changed_by VARCHAR(75) DEFAULT SYSTEM_USER,
        changed_at DATETIME DEFAULT GETDATE(),
        details NVARCHAR(MAX) NULL
);
