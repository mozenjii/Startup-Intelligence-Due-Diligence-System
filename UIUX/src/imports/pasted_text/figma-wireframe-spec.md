**Figma Wireframe Spec**

**1. Design System**
- **Frame size:** Desktop 1440 × 1024
- **Grid:** 12-column, 80px margins, 24px gutters
- **Spacing scale:** 8 / 12 / 16 / 24 / 32 / 48
- **Typography:** Inter or SF Pro
- **Color usage:** white background, light gray surfaces, one muted accent color
- **UI style:** minimal, data-dense, no decorative elements unless they support clarity

**2. Global App Shell**
- **Left sidebar:** 240px fixed width
- **Top bar:** 64px height
- **Content area:** fills remaining space
- **Sidebar items:** Dashboard, Startups, Deal Sourcing, Portfolio, Exits, Data Management, Reports
- **Top bar elements:** global search, user menu, notifications, export shortcut
- **Interaction:** sidebar highlight on active section, collapse icon on smaller screens

**3. Screen: Login**
- **Frame:** centered card on neutral background
- **Layout:** split card or single card depending on simplicity
- **Elements:** logo, email, password, sign-in button, forgot password link
- **Optional:** “Continue as Analyst” / “Continue as Admin” if role-based access is needed
- **Wireframe note:** keep this very plain; no marketing copy

**4. Screen: Dashboard**
- **Purpose:** quick VC overview
- **Top row:** 4 KPI cards
  - Total startups
  - Total funding tracked
  - Active funds
  - Exits this year
- **Middle left:** searchable “Quick Scout” panel
- **Middle right:** recent activity or recent queries
- **Bottom left:** funding trend chart placeholder
- **Bottom right:** top sectors / geography summary table
- **Interactions:** clicking KPI cards filters related lists

**5. Screen: Startup Explorer**
- **Purpose:** browse and filter startups
- **Left panel:** filters
  - Industry
  - Stage
  - Geography
  - Funding range
  - Founder background
  - Source credibility
- **Main area:** data table
  - Startup name
  - Industry
  - Stage
  - Total funding
  - Location
  - Founded year
  - Exit status
- **Top of table:** search field + saved filter dropdown + sort control
- **Right side drawer:** opens on row click with summary and quick actions
- **Actions:** view detail, compare, add to shortlist

**6. Screen: Startup Detail**
- **Purpose:** single startup intelligence view
- **Header area:** startup name, status badge, stage, location, total funding
- **Primary content:** tab layout
  - Overview
  - Funding history
  - Founders
  - Sources
  - Related companies
  - Exit / acquisition
- **Overview tab:** key metrics cards + short company profile + source confidence
- **Funding tab:** timeline of rounds and investors
- **Founders tab:** founder list with roles and background
- **Sources tab:** source table with credibility score
- **Wireframe note:** use a right-hand metadata panel for tags and quick actions

**7. Screen: Deal Sourcing**
- **Purpose:** find investment candidates fast
- **Top row:** preset filters like Seed, Series A, emerging sectors, high-growth startups
- **Main left:** query builder or filter block system
- **Main right:** ranked results table
- **Ranking logic area:** “Why this startup matched” summary
- **Actions:** shortlist, save query, export results
- **Wireframe note:** this should feel like a search-and-rank workspace, not a report page

**8. Screen: Query Builder**
- **Purpose:** expose SQL-like functionality in a friendly UI
- **Left panel:** drag/drop or dropdown conditions
  - field
  - operator
  - value
- **Middle area:** query preview
- **Right panel:** results preview table
- **Query blocks:** select, where, join, group by, having, order by, union, intersect, except
- **Advanced mode:** show raw SQL textarea only if needed
- **Actions:** run, reset, save query, export query
- **Wireframe note:** keep this clean and academic, but not intimidating

**9. Screen: Portfolio**
- **Purpose:** track fund exposure and holdings
- **Top row:** portfolio summary cards
  - invested startups
  - allocated capital
  - sector concentration
  - active exits
- **Main area:** portfolio table
  - startup
  - fund
  - amount invested
  - ownership
  - sector
  - status
- **Side panel:** allocation breakdown by industry and geography
- **Bottom section:** performance or exposure chart placeholder
- **Interactions:** filter by fund, stage, sector, and time period

**10. Screen: Funding Rounds**
- **Purpose:** manage and analyze financing events
- **Main table:** round type, startup, investor, amount, date, valuation if available
- **Top controls:** stage filter, date filter, investor filter
- **Secondary panel:** round history timeline
- **Actions:** add round, edit round, delete round
- **Wireframe note:** this screen supports your insert/update/delete functionality cleanly

**11. Screen: Exits**
- **Purpose:** IPO and acquisition analysis
- **Tabs:** IPOs, acquisitions, exit comparison
- **Table fields:** startup, exit type, acquirer, exit value, date, time to exit
- **Summary cards:** average exit value, average time to exit, IPO count, acquisition count
- **Comparison panel:** IPO vs acquisition side-by-side
- **Wireframe note:** this screen should read as a lifecycle analysis page

**12. Screen: M&A Detail**
- **Purpose:** analyze a single acquisition
- **Header:** acquired company, acquiring company, value, date
- **Sections:** pre-exit funding, acquisition context, related founders, related investors
- **Relationship view:** self-join style connected entities map or simple linked table
- **Actions:** open both company records, compare history

**13. Screen: Reports**
- **Purpose:** present aggregation-heavy outputs
- **Report tiles:** funding trends, sector ranking, geographic ranking, fund exposure
- **Each report card:** title, description, last run date, export button
- **Report detail view:** chart placeholder + result table + filters
- **Wireframe note:** this is where `COUNT`, `AVG`, `SUM`, `MIN`, and `MAX` should be surfaced clearly

**14. Screen: Data Management**
- **Purpose:** admin CRUD for backend records
- **Tabs:** startups, founders, funds, rounds, sources, exits
- **Table:** editable grid style or row-level modal editing
- **Actions:** add record, edit record, delete record, bulk import
- **Validation area:** show missing fields, duplicate warnings, source verification flags
- **Wireframe note:** separate from analytics so the app stays simple for analysts

**15. Screen: Compare Startups**
- **Purpose:** benchmarking
- **Layout:** two- or three-column comparison
- **Rows:** funding, rounds, founders, stage, geography, exit status, source confidence
- **Top control:** add startup to comparison
- **Bottom section:** conclusion/notes area
- **Wireframe note:** this directly supports your benchmarking functionality

**16. Screen: Shortlist / Watchlist**
- **Purpose:** VC decision tracking
- **Main table:** startup, reason saved, score, date added, next action
- **Tags:** hot lead, due diligence, follow up, rejected
- **Actions:** move to portfolio, remove, annotate
- **Wireframe note:** this is useful as a lightweight “deal pipeline” view

**17. Screen: Source Credibility**
- **Purpose:** due diligence support
- **Table:** source name, type, credibility score, last verified, linked startups
- **Filters:** trusted, medium, low confidence
- **Details drawer:** source history and notes
- **Wireframe note:** this makes due diligence visible without cluttering other screens

**18. Responsive Behavior**
- **Desktop:** full sidebar + table-heavy layouts
- **Tablet:** collapsible sidebar, filter drawers, fewer visible cards
- **Mobile:** only if needed, use stacked cards and simplified tables
- **Priority:** desktop first, since this is an analyst tool

**19. Primary Components to Build in Figma**
- Sidebar nav
- Top app bar
- KPI cards
- Filter sidebar
- Data table
- Detail drawer
- Tab system
- Query builder blocks
- Timeline
- Modal form
- Toast / alert states
- Empty states
- Loading skeletons

**20. Recommended Figma File Structure**
- Page 1: Design tokens
- Page 2: Components
- Page 3: App shell
- Page 4: Dashboard
- Page 5: Startup Explorer
- Page 6: Startup Detail
- Page 7: Deal Sourcing
- Page 8: Query Builder
- Page 9: Portfolio
- Page 10: Exits and M&A
- Page 11: Data Management
- Page 12: Responsive variants

If you want, I can turn this into:
1. a more visual Figma frame-by-frame wireframe with exact component placement, or
2. a frontend implementation plan for React/Next.js based on this spec.