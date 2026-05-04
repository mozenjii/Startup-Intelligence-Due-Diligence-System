# SIDS Database Normalization and Full-Stack Integration Report

## 1. Project Overview

SIDS, the Startup Intelligence Due Diligence System, is a full-stack application for venture-style startup analysis. The system supports market intelligence, deal sourcing, due diligence, fundraising analysis, benchmarking, networking, portfolio analysis, exit analysis, wishlist management, protected write operations, and authenticated record detail lookup.

The submitted deliverable assumes the database is normalized to BCNF for the final design. The working website package contains the backend and frontend source code needed to demonstrate the integrated functionality.

## 2. Submitted Files

- `schema.sql`: SQL Server schema for the final normalized database.
- `schema.png`: Diagram of the final normalized schema.
- `initial_schema.jpg`: Initial database diagram copied from Deliverable I reference material.
- `project.zip`: Backend and frontend code package with major source files only.
- `comprehensive_report.md`: This report.

## 3. Initial Database Structure

The initial schema contained the following major tables:

- `Sources`
- `Startups`
- `Founders`
- `Funds`
- `Funding_Rounds`
- `Investments`
- `Startup_Founders`
- `Milestones`
- `Acquisitions`
- `IPOs`
- `Users`
- `Wishlist`
- `Audit_Log`

The initial database diagram is included as `initial_schema.jpg`.

## 4. Identified Functional Dependencies

The main functional dependencies identified from the application domain are:

- `source_id -> source_name, source_url, source_description, credibility_score, verified_status, created_at`
- `startup_id -> name, domain, homepage_url, description, overview, status, founded_at, closed_at, source_id`
- `domain -> startup_id` when domain is present and treated as unique.
- `category_code -> category_name` after category normalization.
- `country_code -> country_name` after country normalization.
- `tag_id -> tag_name`
- `founder_id -> first_name, last_name, gender, linkedin_url, twitter_url, biography, source_id`
- `linkedin_url -> founder_id` when LinkedIn URL is present and treated as unique.
- `fund_id -> fund_name, fund_type, date, headquarters, assets_under_management, investment_focus, website_url, source_id`
- `fund_name -> fund_id` when fund names are treated as unique business identifiers.
- `funding_round_id -> startup_id, round_type, funding_amount, announced_date, valuations, created_at`
- `investment_id -> funding_round_id, fund_id, investment_amount, is_lead_investor, date`
- `(funding_round_id, fund_id) -> investment_amount, is_lead_investor, date`
- `startup_founder_id -> startup_id, founder_id, role`
- `(startup_id, founder_id) -> role`
- `milestone_id -> startup_id, source_id, type, date, description`
- `acquisition_id -> acquiring_startup_id, acquired_startup_id, source_id, price, date`
- `ipo_id -> startup_id, date, stock_exchange, ipo_valuation, capital_raised`
- `user_id -> username, password, role`
- `username -> user_id, password, role`
- `wishlist_id -> user_id, startup_id, notes, added_at`
- `(user_id, startup_id) -> notes, added_at`

## 5. Normalization Issues Found

The important normalization issues in the initial design were:

- `Startups.tag_list` stored a comma-separated repeating group. This violates 1NF because tags are multiple values in one column.
- `Startups.category_code` mixed startup records with category classification values. If category metadata is later stored, `category_code -> category_name` creates a dependency outside the startup key.
- `Startups.country_code` similarly should reference a country lookup table if country metadata is tracked.
- `Startups.funding_total`, `funding_rounds_count`, `first_funding_at`, and `last_funding_at` are derivable from `Funding_Rounds`. Keeping them in the base table creates update anomalies unless they are treated as cached derived values maintained by triggers.
- Many-to-many relationships such as startup-founder, startup-tag, and funding-round-fund required associative tables.
- Wishlist records require a uniqueness rule on `(user_id, startup_id)` to avoid duplicate saved startups.

## 6. Step-by-Step Normalization Process

### Step 1: First Normal Form

All repeating groups were removed. The biggest 1NF fix was replacing `Startups.tag_list` with:

- `Tags`
- `Startup_Tags`

Each tag is now stored once, and each startup-tag assignment is represented by one row.

### Step 2: Second Normal Form

Associative tables were checked for partial dependencies:

- `Startup_Tags(startup_id, tag_id)` has no non-key attributes.
- `Startup_Founders(startup_id, founder_id)` stores `role`, which depends on the full pair.
- `Investments(funding_round_id, fund_id)` stores investment details that depend on the full pair.
- `Wishlist(user_id, startup_id)` stores notes and added date for that exact user-startup relationship.

No non-key attributes remain dependent on only part of a composite candidate key.

### Step 3: Third Normal Form

Transitive dependencies were separated:

- Category data moved to `Categories`.
- Country data moved to `Countries`.
- Tag data moved to `Tags`.
- Source metadata remains in `Sources` and is referenced by source-aware records.

This avoids repeating classification and source metadata inside transactional or entity tables.

### Step 4: BCNF

Each relation was checked so every determinant is a candidate key:

- Entity tables use surrogate primary keys and unique business keys where appropriate.
- Lookup tables use natural or surrogate keys with uniqueness constraints.
- Associative tables include unique constraints for the real business relationship.
- Derived funding totals are removed from the base BCNF design and exposed through `vw_StartupFundingSummary`.

The final schema therefore satisfies BCNF under the declared business rules.

## 7. Final Normalized Database Structure

The final normalized schema contains:

- Entity tables: `Sources`, `Startups`, `Founders`, `Funds`, `Funding_Rounds`, `Investments`, `Milestones`, `Acquisitions`, `IPOs`, `Users`, `Wishlist`, `Audit_Log`
- Lookup tables: `Countries`, `Categories`, `Tags`
- Associative tables: `Startup_Tags`, `Startup_Founders`
- Derived view: `vw_StartupFundingSummary`

The final schema diagram is included as `schema.png`.

## 8. Website Functionalities Integrated

The website integrates more than the required 15 functionalities. The key integrated functions include:

1. User login.
2. Role-aware protected navigation.
3. Market top-funded industries.
4. Market emerging sectors.
5. Geographic funding trends.
6. Funding growth over time.
7. Early-stage deal candidates.
8. Investment candidate filtering.
9. Founder background analysis.
10. High-confidence due diligence startups.
11. Funding-founder traceability.
12. Funded startups with milestones.
13. Funded startups without milestones.
14. Startup due-diligence detail view.
15. Top-funded startups.
16. Round type statistics.
17. Yearly funding trends.
18. Benchmarking by outperforming category.
19. Startup performance benchmarking.
20. Repeat founder networking analysis.
21. Active fund networking analysis.
22. Portfolio industry exposure.
23. Portfolio diversification.
24. Portfolio summary.
25. Acquisition records.
26. Acquisition trends.
27. Time-to-IPO analysis.
28. Exit comparison.
29. Dual-exit startup records.
30. Wishlist list/add/update/delete.
31. Protected admin deal-execution transaction.
32. Protected source credibility update.
33. Protected milestone delete.
34. Protected generic admin create/update/delete.
35. Authenticated record detail popup for referenced records.

## 9. Backend and Frontend Summary

The backend is an Express API using SQL Server through `mssql`. It includes authentication middleware, role middleware, read modules, wishlist operations, admin write operations, and a record-detail lookup API.

The frontend is a Vite React application. It includes:

- Authenticated login screen.
- Clean dashboard.
- Report modules aligned with backend routes.
- Charts and data tables.
- Wishlist workflow.
- Protected management workflow.
- Contextual detail modals for related records.
- Responsive layout and SIDS branding.

## 10. Observations and Remarks

- The final BCNF schema removes repeated and derivable data from the normalized source of truth.
- The working backend may still expose cached/derived values where needed for performance or compatibility, but those values should be maintained through controlled triggers or views.
- The project demonstrates transaction-safe backend writes for multi-table workflows.
- The frontend avoids exposing raw API route strings in the interface and focuses on user-facing workflows.
- For a production deployment, passwords should be hashed and secrets should be kept in environment variables only.
- SQL scripts should be applied manually in the correct order against SQL Server before live backend testing.

## 11. Recommended Submission Order

1. Submit `schema.sql`.
2. Submit `schema.png`.
3. Submit `project.zip`.
4. Submit `comprehensive_report.md`.

