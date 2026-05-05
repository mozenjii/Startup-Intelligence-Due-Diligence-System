# SIDS - Startup Intelligence & Due-Diligence System

SIDS is a full-stack VC analyst cockpit for startup discovery, funding analysis, due diligence, portfolio exposure, exits, and admin-controlled data management. It combines a React dashboard frontend, an Express API layer, and a Microsoft SQL Server database with views, stored procedures, triggers, and transaction workflows.

The application is designed for investment analysts and administrators who need to explore startup market data without touching raw SQL. Analysts get searchable dashboards, filters, visualizations, deal sourcing views, diligence screens, benchmarking, networking, portfolio, and exit analysis. Admin users get protected forms for controlled database operations.

## Project Highlights

- Role-based VC dashboard with separate admin and analyst experiences.
- React + TypeScript frontend built with Vite.
- Node.js + Express backend with JWT authentication.
- Microsoft SQL Server schema covering startups, founders, funds, funding rounds, investments, milestones, exits, sources, users, wishlist records, and audit logs.
- Backend API modules for market intelligence, deal sourcing, due diligence, fundraising, benchmarking, networking, portfolio analysis, exits, details, wishlist, and admin operations.
- SQL views and stored procedures for reusable analytical reports.
- SQL triggers for audit logging, source credibility safeguards, funding total synchronization, wishlist audit trails, and last-admin protection.
- Transaction workflows for full deal registration, safe startup deletion, wishlist operations, and source credibility updates.
- Admin-only full deal execution flow that inserts a source, startup, founder, founder link, fund, funding round, investment, and milestone in one protected operation.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Lucide Icons |
| Backend | Node.js, Express 5, JWT, mssql |
| Database | Microsoft SQL Server |
| Auth | JWT authentication with role middleware |
| Styling | Custom CSS dashboard system |
| Data Assets | SQL DDL, DML seed data, views, stored procedures, triggers, transactions |

## Repository Structure

```txt
SIDS/
|-- backend/              # Express API and SQL Server integration
|   |-- src/
|   |   |-- controllers/  # Request handlers
|   |   |-- db/           # SQL Server connection pool
|   |   |-- middleware/   # Auth and role authorization
|   |   |-- queries/      # SQL query definitions
|   |   |-- routes/       # API route modules
|   |   `-- server.js     # Express app entry point
|   `-- package.json
|-- frontend/             # React analyst/admin interface
|   |-- src/
|   |   |-- api/          # Backend client and session handling
|   |   |-- components/   # Chart components
|   |   |-- data/         # UI module metadata
|   |   |-- App.tsx       # Main app shell and screens
|   |   `-- styles.css
|   `-- package.json
|-- data_reference/       # SQL schema, seed data, views, procedures, triggers, transactions
|-- docs/                 # Project build notes
`-- UIUX/                 # Earlier design prototype
```

## Functional Modules

### Public and Authentication

- Public launch page for platform positioning.
- Login flow backed by `POST /api/auth/login`.
- JWT session storage with stale-session cleanup.
- Role-aware navigation:
  - `admin`: full platform plus Management.
  - `analyst`: analytics and wishlist modules only.

### Dashboard

The dashboard gives a quick operating view for VC workflows:

- Startup review table.
- Investment lens filters:
  - top 25, top 100, top 500, or loaded records
  - country
  - sector
  - latest round stage
  - investor type
  - funding range
  - confidence threshold
  - exit state
  - keyword search
- Funding momentum chart.
- Filtered market segment chart.
- High-confidence startup count.
- Recent startup activity based on live startup rows.

### Market Intelligence

Tabs:

- Top Industries
- Emerging Sectors
- Geographic Funding Trends
- Funding Growth Over Time

Purpose:

- Understand where capital is flowing.
- Compare sectors by total funding and startup count.
- Review geography and year-based funding patterns.

### Deal Sourcing

Tabs:

- Early Stage Candidates
- Investment Candidates
- Founder Background

Purpose:

- Find startups by round type, funding size, sector, geography, and founder signal.
- Surface investment candidates without exposing raw SQL to the frontend.

### Due Diligence

Tabs:

- High Confidence Startups
- Funding-Founder Traceability
- Funded With Milestones
- Funded With No Milestones

Purpose:

- Check source credibility.
- Verify milestone coverage.
- Compare recorded funding with round-level data.
- Identify missing founder or milestone traceability.

### Fundraising Analysis

Tabs:

- Top Funded Startups
- Round Type Stats
- Yearly Trends

Purpose:

- Analyze capital intensity.
- Compare average/min/max round sizes.
- Track yearly fundraising behavior.

### Benchmarking

Tabs:

- Category Outperformers
- Startup Performance

Purpose:

- Compare startups against category averages.
- Review performance using round count, milestone count, and exit status.

### Networking Analysis

Tabs:

- Repeat Founders
- Active Funds

Purpose:

- Identify founders connected to multiple startups.
- Find funds backing multiple companies.

### Portfolio Management

Tabs:

- Industry Exposure
- Diversification by Fund
- Fund Summary

Purpose:

- Analyze fund exposure across industries.
- Review fund diversification and concentration.

### Exits & M&A

Tabs:

- Acquisitions
- Acquisition Trends
- Time to IPO
- Exit Comparison
- Dual Exit Records

Purpose:

- Track acquisition and IPO outcomes.
- Compare exit types and timing.
- Review disclosed acquisition value trends.

### Wishlist

- Add startups to an authenticated user wishlist.
- Update notes.
- Remove saved startups.
- Open saved startup details.

### Admin / Data Management

Admin routes are protected by authentication and role middleware.

Admin capabilities:

- Full deal execution transaction.
- Source credibility update.
- Milestone delete.
- Safe startup delete transaction.
- Generic create/update/delete forms for supported resources.

Supported admin resources:

- Sources
- Startups
- Founders
- Funds
- Funding Rounds
- Investments
- Startup-Founder Links
- Milestones
- Acquisitions
- IPOs
- Users

## API Overview

### Auth and Core

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Authenticate user and return JWT |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/db-test` | SQL Server connection check |
| `GET` | `/api/startups` | List startups with filters and latest funding metadata |
| `GET` | `/api/details/:entity/:id` | Fetch detail records for supported entities |

### Market Intelligence

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/market/top-funded-industries` |
| `GET` | `/api/market/emerging-sectors` |
| `GET` | `/api/market/geographic-funding-trends` |
| `GET` | `/api/market/funding-growth-over-time` |

### Deal Sourcing

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/deal-sourcing/early-stage-candidates` |
| `GET` | `/api/deal-sourcing/investment-candidates` |
| `GET` | `/api/deal-sourcing/founder-background` |

### Due Diligence

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/diligence/high-confidence` |
| `GET` | `/api/diligence/funding-founder-traceability` |
| `GET` | `/api/diligence/funded-with-milestones` |
| `GET` | `/api/diligence/funded-no-milestones` |
| `GET` | `/api/diligence/startup/:id` |

### Fundraising

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/fundraising/top-funded-startups` |
| `GET` | `/api/fundraising/round-type-stats` |
| `GET` | `/api/fundraising/yearly-trends` |

### Benchmarking

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/benchmarking/outperforming-category` |
| `GET` | `/api/benchmarking/startup-performance` |

### Networking

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/networking/repeat-founders` |
| `GET` | `/api/networking/active-funds` |

### Portfolio

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/portfolio/industry-exposure` |
| `GET` | `/api/portfolio/diversification` |
| `GET` | `/api/portfolio/summary` |

### Exits

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/exits/acquisitions` |
| `GET` | `/api/exits/acquisition-trends` |
| `GET` | `/api/exits/time-to-ipo` |
| `GET` | `/api/exits/exit-comparison` |
| `GET` | `/api/exits/dual-exit-startups` |

### Wishlist

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/wishlist` | List authenticated user's wishlist |
| `POST` | `/api/wishlist` | Add startup to wishlist |
| `PUT` | `/api/wishlist/:startupId` | Update wishlist note |
| `DELETE` | `/api/wishlist/:startupId` | Remove startup from wishlist |

### Admin

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/admin/deal-execution` | Register a full startup deal transaction |
| `PUT` | `/api/admin/sources/:id/credibility` | Update source score and verified status |
| `DELETE` | `/api/admin/milestones/:id` | Delete milestone |
| `POST` | `/api/admin/:resource` | Create supported admin record |
| `PUT` | `/api/admin/:resource/:id` | Update supported admin record |
| `DELETE` | `/api/admin/:resource/:id` | Delete supported admin record |

## Database Design

Core tables:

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

Important database files:

| File | Purpose |
| --- | --- |
| `data_reference/DDL.sql` | Table schema |
| `data_reference/DML1.sql` | Seed/import data |
| `data_reference/DQL.sql` | Analytical query reference |
| `data_reference/Views.sql` | SQL views used by API reports |
| `data_reference/Procedures.sql` | Stored procedures for login, wishlist, detail lookup, candidate filters, due diligence, and admin tasks |
| `data_reference/Triggers.sql` | Audit, validation, and sync triggers |
| `data_reference/Transactions.sql` | Transaction examples and safe write workflows |

## SQL Engineering Features

### Views

The database includes reusable views for:

- geographic funding trends
- funding growth over time
- early-stage candidates
- founder background candidates
- high-confidence startups
- due diligence screen
- top-funded startups
- round type summaries
- yearly funding trends
- category outperformers
- serial founders
- active funds
- fund industry exposure
- portfolio diversification
- acquisitions
- acquisition trends
- time to IPO
- exit comparison
- wishlist summary

### Stored Procedures

The project includes procedures for:

- investment candidate filtering
- startup due diligence
- fund portfolio summaries
- source credibility updates
- wishlist add/remove/update/list
- detail lookup by entity
- user authentication lookup

### Triggers

The trigger layer handles:

- startup insert/update/delete audit logging
- source credibility validation
- funding round changes syncing startup totals
- milestone insert/delete audit logging
- wishlist insert/delete audit logging
- prevention of deleting the final admin user

### Transactions

The transaction layer demonstrates:

- full startup deal registration
- safe startup deletion with dependent record cleanup
- wishlist mutation workflows
- source credibility updates with rollback handling

## Getting Started

### Prerequisites

- Node.js and npm
- Microsoft SQL Server
- SQL Server database named for the project, for example `SIDS`
- SQL authentication configured for the backend connection

### 1. Clone the repository

```bash
git clone https://github.com/mozenjii/Startup-Intelligence-Due-Diligence-System.git
cd Startup-Intelligence-Due-Diligence-System
```

### 2. Create the database

Run the SQL files in this order:

```txt
data_reference/DDL.sql
data_reference/DML1.sql
data_reference/Views.sql
data_reference/Procedures.sql
data_reference/Triggers.sql
```

`Transactions.sql` contains transaction examples and protected workflow references. Review it before executing because some scripts are intentionally operational.

### 3. Configure backend environment

Create `backend/.env`:

```env
PORT=5000
DB_USER=your_sql_user
DB_PASSWORD=your_sql_password
DB_SERVER=localhost
DB_DATABASE=SIDS
DB_PORT=1433
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
JWT_SECRET=replace_with_a_secure_secret
```

### 4. Install backend dependencies

```bash
cd backend
npm install
```

### 5. Run the backend

```bash
npm start
```

Useful checks:

```bash
GET http://localhost:5000/api/health
GET http://localhost:5000/api/db-test
```

### 6. Install frontend dependencies

Open a second terminal:

```bash
cd frontend
npm install
```

### 7. Run the frontend

```bash
npm run dev
```

Frontend URL:

```txt
http://127.0.0.1:5173
```

The Vite dev server proxies `/api` requests to the backend at `http://127.0.0.1:5000`.

### 8. Build the frontend

```bash
cd frontend
npm run build
```

## Local Demo Users

The frontend expects users to authenticate through the backend and database. If the seed data includes the local demo users, use:

| Username | Password | Role |
| --- | --- | --- |
| `mohib` | `12345` | `admin` |
| `momin` | `54321` | `analyst` |

For production or shared demos, replace these with securely managed users.

## Security and Access Control

- JWT tokens are issued by the backend after database-backed login.
- Protected routes use authentication middleware.
- Admin routes use both authentication and role middleware.
- Admin-only UI is hidden from analyst users.
- Raw SQL is not exposed to the frontend.
- Database-level triggers provide additional safeguards for audit logging and protected operations.

## Engineering Notes

- The frontend uses a single app shell with sidebar navigation, top search, chart panels, tables, role-aware management, and detail drawers.
- API calls are centralized through `frontend/src/api/client.ts`.
- The backend uses route/controller/query separation for maintainability.
- SQL Server connection pooling is handled in `backend/src/db/sql.js`.
- Administrative writes are routed through a controlled backend layer instead of direct database access.
- Startup list loading is capped and optimized so the dashboard does not over-fetch by default.

## Recruiter / Reviewer Notes

This project demonstrates:

- full-stack application architecture
- data-heavy dashboard design
- REST API design
- role-based authentication and authorization
- relational database modeling
- SQL views, procedures, triggers, and transaction handling
- frontend state management and reusable data presentation
- practical VC/startup analytics domain modeling

The strongest technical areas to review are:

- `backend/src/routes`
- `backend/src/controllers`
- `backend/src/queries`
- `frontend/src/App.tsx`
- `frontend/src/api/client.ts`
- `data_reference/DDL.sql`
- `data_reference/Views.sql`
- `data_reference/Procedures.sql`
- `data_reference/Triggers.sql`

## Current Status

The application is functional as a local full-stack project when SQL Server is configured and seeded. The frontend builds with Vite, the backend exposes authenticated API modules, and the database layer includes the analytical and administrative SQL assets needed by the app.

Automated test coverage is not yet included. Recommended next steps are backend route tests, frontend component tests, and a seed-data validation script for repeatable setup.
