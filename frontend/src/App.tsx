import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Activity,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  CircleDollarSign,
  Database,
  Flag,
  Globe2,
  Handshake,
  KeyRound,
  Landmark,
  Layers3,
  LineChart as LineChartIcon,
  ListChecks,
  LogOut,
  Menu,
  Network,
  PieChart,
  Plus,
  Radar,
  RefreshCw,
  Search,
  ShieldCheck,
  ShipWheel,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  Trash2,
  TrendingUp,
  UserRound,
  Waves,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { login, mutateBackend, normalizeRows, queryBackend, sessionStore } from "./api/client";
import { BarChart, DonutChart, LineChart } from "./components/charts";
import { fundingGrowth, pages, topIndustries } from "./data/mockData";
import type { ChartDatum, DataRow, Role, User } from "./types";

type Screen =
  | "dashboard"
  | "market"
  | "deal-sourcing"
  | "diligence"
  | "fundraising"
  | "benchmarking"
  | "networking"
  | "portfolio"
  | "exits"
  | "wishlist"
  | "admin";

type ReportTab = {
  id: string;
  label: string;
  endpoint: string;
  fallback: DataRow[];
  chart: "bar" | "line" | "donut" | "cards";
};

type ReportModule = {
  id: Exclude<Screen, "dashboard" | "wishlist" | "admin">;
  title: string;
  navLabel: string;
  description: string;
  icon: LucideIcon;
  tabs: ReportTab[];
};

type RowsState = {
  rows: DataRow[];
  loading: boolean;
  live: boolean;
  message?: string;
};

type PublicView = "landing" | "login";

type DashboardChart = "bar" | "line" | "donut" | "cards";

type DashboardFilters = {
  topLimit: string;
  country: string;
  category: string;
  stage: string;
  investorType: string;
  minFunding: string;
  maxFunding: string;
  minConfidence: string;
  exitStatus: string;
  keyword: string;
};

type AdminStatus = {
  tone: "success" | "error";
  title: string;
  message: string;
  data?: DataRow | DataRow[];
};

type AdminField = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "checkbox" | "password";
  required?: boolean;
  placeholder?: string;
};

type ReferenceTarget = {
  entity: string;
  id: number;
  label: string;
  snapshot?: DataRow;
};

type DetailSection = {
  key: string;
  label: string;
  rows: DataRow[];
};

type DetailPayload = {
  entity: string;
  id: number;
  sections: DetailSection[];
};

const fallbackRows = (pageId: string, tabId: string): DataRow[] => {
  const page = pages.find((item) => item.id === pageId);
  const tab = page?.tabs.find((item) => item.id === tabId);
  return (tab?.rows ?? []) as DataRow[];
};

const reportModules: ReportModule[] = [
  {
    id: "market",
    title: "Market Intelligence",
    navLabel: "Market",
    description: "Capital flow, sectors, geography, and funding growth across the startup market.",
    icon: BarChart3,
    tabs: [
      { id: "top-industries", label: "Top Industries", endpoint: "/api/market/top-funded-industries", fallback: fallbackRows("market", "top-industries"), chart: "bar" },
      { id: "emerging-sectors", label: "Emerging Sectors", endpoint: "/api/market/emerging-sectors", fallback: fallbackRows("market", "emerging-sectors"), chart: "cards" },
      { id: "geographic", label: "Geography", endpoint: "/api/market/geographic-funding-trends", fallback: fallbackRows("market", "geographic"), chart: "donut" },
      { id: "funding-growth", label: "Funding Growth", endpoint: "/api/market/funding-growth-over-time", fallback: fallbackRows("market", "funding-growth"), chart: "line" },
    ],
  },
  {
    id: "deal-sourcing",
    title: "Deal Sourcing",
    navLabel: "Deals",
    description: "Candidate discovery, funding filters, and founder signal screens.",
    icon: Target,
    tabs: [
      { id: "early-stage", label: "Early Stage", endpoint: "/api/deal-sourcing/early-stage-candidates", fallback: fallbackRows("deal-sourcing", "candidates"), chart: "bar" },
      { id: "investment-candidates", label: "Seed Filter", endpoint: "/api/deal-sourcing/investment-candidates?roundType=seed&minFunding=0&maxFunding=10000000", fallback: fallbackRows("deal-sourcing", "candidates"), chart: "cards" },
      { id: "founders", label: "Founder Background", endpoint: "/api/deal-sourcing/founder-background", fallback: fallbackRows("deal-sourcing", "founders"), chart: "cards" },
    ],
  },
  {
    id: "diligence",
    title: "Due Diligence",
    navLabel: "Diligence",
    description: "Source credibility, milestone coverage, and funding-founder traceability.",
    icon: ShieldCheck,
    tabs: [
      { id: "high-confidence", label: "High Confidence", endpoint: "/api/diligence/high-confidence", fallback: fallbackRows("diligence", "high-confidence"), chart: "cards" },
      { id: "traceability", label: "Traceability", endpoint: "/api/diligence/funding-founder-traceability", fallback: fallbackRows("diligence", "traceability"), chart: "bar" },
      { id: "with-milestones", label: "Funded With Milestones", endpoint: "/api/diligence/funded-with-milestones", fallback: fallbackRows("diligence", "milestones"), chart: "cards" },
      { id: "no-milestones", label: "Funded No Milestones", endpoint: "/api/diligence/funded-no-milestones", fallback: fallbackRows("diligence", "milestones"), chart: "cards" },
    ],
  },
  {
    id: "fundraising",
    title: "Fundraising Analysis",
    navLabel: "Funding",
    description: "Top-funded companies, round type statistics, and yearly raise trends.",
    icon: TrendingUp,
    tabs: [
      { id: "top-funded", label: "Top Funded", endpoint: "/api/fundraising/top-funded-startups", fallback: fallbackRows("fundraising", "top-funded"), chart: "bar" },
      { id: "round-stats", label: "Round Stats", endpoint: "/api/fundraising/round-type-stats", fallback: fallbackRows("fundraising", "round-stats"), chart: "donut" },
      { id: "yearly-trends", label: "Yearly Trends", endpoint: "/api/fundraising/yearly-trends", fallback: fallbackRows("fundraising", "yearly-trends"), chart: "line" },
    ],
  },
  {
    id: "benchmarking",
    title: "Benchmarking",
    navLabel: "Benchmarks",
    description: "Category outperformers and startup execution comparisons.",
    icon: Radar,
    tabs: [
      { id: "outperformers", label: "Outperformers", endpoint: "/api/benchmarking/outperforming-category", fallback: fallbackRows("benchmarking", "outperformers"), chart: "bar" },
      { id: "performance", label: "Performance", endpoint: "/api/benchmarking/startup-performance", fallback: fallbackRows("benchmarking", "performance"), chart: "cards" },
    ],
  },
  {
    id: "networking",
    title: "Networking Analysis",
    navLabel: "Network",
    description: "Repeat founders and active funds in the investment graph.",
    icon: Network,
    tabs: [
      { id: "repeat-founders", label: "Repeat Founders", endpoint: "/api/networking/repeat-founders", fallback: fallbackRows("networking", "repeat-founders"), chart: "bar" },
      { id: "active-funds", label: "Active Funds", endpoint: "/api/networking/active-funds", fallback: fallbackRows("networking", "active-funds"), chart: "cards" },
    ],
  },
  {
    id: "portfolio",
    title: "Portfolio Management",
    navLabel: "Portfolio",
    description: "Fund exposure, concentration, and diversification summaries.",
    icon: BriefcaseBusiness,
    tabs: [
      { id: "industry-exposure", label: "Industry Exposure", endpoint: "/api/portfolio/industry-exposure", fallback: fallbackRows("portfolio", "industry-exposure"), chart: "donut" },
      { id: "diversification", label: "Diversification", endpoint: "/api/portfolio/diversification", fallback: fallbackRows("portfolio", "diversification"), chart: "bar" },
      { id: "summary", label: "Fund Summary", endpoint: "/api/portfolio/summary", fallback: fallbackRows("portfolio", "industry-exposure"), chart: "cards" },
    ],
  },
  {
    id: "exits",
    title: "Exits & M&A",
    navLabel: "Exits",
    description: "Acquisitions, IPO timing, and exit outcome comparisons.",
    icon: Handshake,
    tabs: [
      { id: "acquisitions", label: "Acquisitions", endpoint: "/api/exits/acquisitions", fallback: fallbackRows("exits", "acquisitions"), chart: "cards" },
      { id: "acquisition-trends", label: "Acquisition Trends", endpoint: "/api/exits/acquisition-trends", fallback: fallbackRows("exits", "acquisition-trends"), chart: "bar" },
      { id: "time-to-ipo", label: "Time to IPO", endpoint: "/api/exits/time-to-ipo", fallback: fallbackRows("exits", "ipo"), chart: "line" },
      { id: "exit-comparison", label: "Exit Comparison", endpoint: "/api/exits/exit-comparison", fallback: fallbackRows("exits", "exit-comparison"), chart: "donut" },
      { id: "dual-exits", label: "Dual Exit Records", endpoint: "/api/exits/dual-exit-startups", fallback: fallbackRows("exits", "all-exited"), chart: "cards" },
    ],
  },
];

const sampleDealPayload = {
  source: {
    source_name: "SIDS Managed Source",
    source_url: "https://example.com/source",
    source_description: "Managed source for deal execution.",
    credibility_score: 4.5,
    verified_status: true,
  },
  startup: {
    name: "SIDS Example Startup",
    domain: "sids-example.com",
    homepage_url: "https://sids-example.com",
    description: "Created from deal execution.",
    overview: "A transaction example record.",
    category_code: "software",
    tag_list: "software,venture",
    status: "operating",
    founded_at: "2024-01-01",
    country_code: "USA",
  },
  founder: {
    first_name: "Areeb",
    last_name: "Khan",
    biography: "Founder profile created by SIDS.",
    role: "Founder & CEO",
  },
  fund: {
    fund_name: "SIDS Example Ventures",
    fund_type: "venture_capital",
    date: "2020-01-01",
    headquarters: "San Francisco, CA",
    assets_under_management: 25000000,
    investment_focus: "software,early_stage",
    website_url: "https://example.com/fund",
  },
  funding_round: {
    round_type: "seed",
    funding_amount: 750000,
    announced_date: "2025-03-01",
    pre_money_valuation: 3000000,
    post_money_valuation: 3750000,
  },
  investment: {
    investment_amount: 750000,
    is_lead_investor: true,
    date: "2025-03-01",
  },
  milestone: {
    type: "product_launch",
    date: "2025-03-15",
    description: "First milestone from admin transaction.",
  },
};

const adminResources = [
  "sources",
  "startups",
  "founders",
  "funds",
  "funding-rounds",
  "investments",
  "startup-founders",
  "milestones",
  "acquisitions",
  "ipos",
  "users",
];

const emptyDashboardFilters: DashboardFilters = {
  topLimit: "100",
  country: "",
  category: "",
  stage: "",
  investorType: "",
  minFunding: "",
  maxFunding: "",
  minConfidence: "",
  exitStatus: "",
  keyword: "",
};

const landingCapabilities = [
  { title: "Global Market Intelligence", copy: "Track sector heat, geography, funding velocity, and emerging categories across startup markets.", icon: Globe2 },
  { title: "Deal Sourcing Engine", copy: "Shortlist companies by capital raised, round stage, founder signal, country, investor pattern, and category.", icon: Target },
  { title: "Diligence Traceability", copy: "Review source credibility, founder coverage, milestone history, and funding consistency before partner meetings.", icon: ShieldCheck },
  { title: "Portfolio Exposure", copy: "Understand concentration by fund, sector, country, exit state, and category exposure in one operating view.", icon: BriefcaseBusiness },
];

const landingStats = [
  { value: "27", label: "SQL-backed intelligence features" },
  { value: "11", label: "focused VC workspaces" },
  { value: "6+", label: "chart and table patterns" },
  { value: "Admin", label: "governed data operations" },
];

const coverageStats = [
  { value: "52K+", label: "startup records ready for screening" },
  { value: "$500B+", label: "funding history surfaced for review" },
  { value: "200+", label: "countries and market regions" },
  { value: "1.6M+", label: "round, exit, and investment signals" },
  { value: "291K+", label: "fund and investor relationships" },
  { value: "223K+", label: "acquisition and IPO references" },
];

const sectorGroups = [
  { title: "Artificial Intelligence", tags: ["Generative AI", "Agentic AI", "AI Infrastructure", "Computer Vision", "Voice AI"] },
  { title: "Disruptive Technology", tags: ["Robotics", "Blockchain", "Cybersecurity", "Climate Tech", "Semiconductors"] },
  { title: "Financial Markets", tags: ["FinTech", "InsurTech", "Payments", "Capital Markets", "Private Credit"] },
  { title: "Operating Verticals", tags: ["HealthTech", "EdTech", "Mobility", "FoodTech", "Enterprise SaaS"] },
];

const landingPersonas = [
  { title: "Venture Capital Funds", copy: "Curate daily deal flow, compare rounds, and find outliers by geography, sector, stage, and funding velocity.", icon: Landmark },
  { title: "Corp Dev & M&A", copy: "Track acquisition targets, exit timing, strategic investors, and market maps before outreach.", icon: Building2 },
  { title: "Portfolio Teams", copy: "Monitor industry exposure, diversification, concentration, and exit readiness across funds.", icon: BriefcaseBusiness },
];

const adminResourceFields: Record<string, AdminField[]> = {
  sources: [
    { key: "source_name", label: "Source Name", required: true },
    { key: "source_url", label: "Source URL" },
    { key: "source_description", label: "Description", type: "textarea" },
    { key: "credibility_score", label: "Credibility Score", type: "number", placeholder: "0 to 5" },
    { key: "verified_status", label: "Verified", type: "checkbox" },
  ],
  startups: [
    { key: "name", label: "Startup Name", required: true },
    { key: "domain", label: "Domain" },
    { key: "homepage_url", label: "Homepage URL" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "overview", label: "Overview", type: "textarea" },
    { key: "category_code", label: "Category" },
    { key: "tag_list", label: "Tags" },
    { key: "status", label: "Status" },
    { key: "founded_at", label: "Founded At", type: "date" },
    { key: "closed_at", label: "Closed At", type: "date" },
    { key: "country_code", label: "Country Code" },
    { key: "funding_total", label: "Funding Total", type: "number" },
    { key: "funding_rounds_count", label: "Funding Rounds", type: "number" },
    { key: "first_funding_at", label: "First Funding Date", type: "date" },
    { key: "last_funding_at", label: "Last Funding Date", type: "date" },
    { key: "source_id", label: "Source ID", type: "number" },
  ],
  founders: [
    { key: "first_name", label: "First Name" },
    { key: "last_name", label: "Last Name" },
    { key: "gender", label: "Gender" },
    { key: "linkedin_url", label: "LinkedIn URL" },
    { key: "twitter_url", label: "Twitter URL" },
    { key: "biography", label: "Biography", type: "textarea" },
    { key: "source_id", label: "Source ID", type: "number" },
  ],
  funds: [
    { key: "fund_name", label: "Fund Name", required: true },
    { key: "fund_type", label: "Fund Type" },
    { key: "date", label: "Date", type: "date" },
    { key: "headquarters", label: "Headquarters" },
    { key: "assets_under_management", label: "Assets Under Management", type: "number" },
    { key: "investment_focus", label: "Investment Focus" },
    { key: "website_url", label: "Website URL" },
    { key: "source_id", label: "Source ID", type: "number" },
  ],
  "funding-rounds": [
    { key: "startup_id", label: "Startup ID", type: "number", required: true },
    { key: "round_type", label: "Round Type" },
    { key: "funding_amount", label: "Funding Amount", type: "number" },
    { key: "announced_date", label: "Announced Date", type: "date" },
    { key: "pre_money_valuation", label: "Pre-Money Valuation", type: "number" },
    { key: "post_money_valuation", label: "Post-Money Valuation", type: "number" },
  ],
  investments: [
    { key: "funding_round_id", label: "Funding Round ID", type: "number", required: true },
    { key: "fund_id", label: "Fund ID", type: "number", required: true },
    { key: "investment_amount", label: "Investment Amount", type: "number" },
    { key: "is_lead_investor", label: "Lead Investor", type: "checkbox" },
    { key: "date", label: "Date", type: "date" },
  ],
  "startup-founders": [
    { key: "startup_id", label: "Startup ID", type: "number", required: true },
    { key: "founder_id", label: "Founder ID", type: "number", required: true },
    { key: "role", label: "Founder Role" },
  ],
  milestones: [
    { key: "startup_id", label: "Startup ID", type: "number", required: true },
    { key: "type", label: "Milestone Type", required: true },
    { key: "date", label: "Date", type: "date" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "source_id", label: "Source ID", type: "number" },
  ],
  acquisitions: [
    { key: "acquiring_startup_id", label: "Acquiring Startup ID", type: "number" },
    { key: "acquired_startup_id", label: "Acquired Startup ID", type: "number" },
    { key: "price", label: "Price", type: "number" },
    { key: "date", label: "Date", type: "date" },
    { key: "source_id", label: "Source ID", type: "number" },
  ],
  ipos: [
    { key: "startup_id", label: "Startup ID", type: "number", required: true },
    { key: "date", label: "Date", type: "date" },
    { key: "stock_exchange", label: "Stock Exchange" },
    { key: "ipo_valuation", label: "IPO Valuation", type: "number" },
    { key: "capital_raised", label: "Capital Raised", type: "number" },
  ],
  users: [
    { key: "username", label: "Username", required: true },
    { key: "password", label: "Password", type: "password" },
    { key: "role", label: "Role", required: true, placeholder: "admin or analyst" },
  ],
};

export function App() {
  const [session, setSession] = useState<User | null>(() => sessionStore.read());
  const [publicView, setPublicView] = useState<PublicView>("landing");
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [detailTarget, setDetailTarget] = useState<ReferenceTarget | null>(null);

  useEffect(() => {
    if (session?.token.startsWith("demo-token-")) {
      sessionStore.clear();
      setSession(null);
      return undefined;
    }

    const handleLogout = () => {
      setSession(null);
      setPublicView("login");
      setScreen("dashboard");
      setDetailTarget(null);
    };

    window.addEventListener("sids:logout", handleLogout);
    return () => window.removeEventListener("sids:logout", handleLogout);
  }, [session?.token]);

  if (!session) {
    if (publicView === "login") {
      return (
        <LoginScreen
          onBack={() => setPublicView("landing")}
          onLogin={(user) => {
            sessionStore.write(user);
            setSession(user);
          }}
        />
      );
    }

    return <LandingPage onLogin={() => setPublicView("login")} />;
  }

  const navItems = [
    { id: "dashboard" as Screen, label: "Dashboard", icon: ShipWheel },
    ...reportModules.map((module) => ({ id: module.id as Screen, label: module.navLabel, icon: module.icon })),
    { id: "wishlist" as Screen, label: "Wishlist", icon: Star },
    ...(session.role === "admin" ? [{ id: "admin" as Screen, label: "Management", icon: Database }] : []),
  ];

  const activeReport = reportModules.find((module) => module.id === screen);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? "is-collapsed" : ""}`}>
        <div className="brand-row">
          <img src="/sids-logo.png" alt="SIDS" />
          {!collapsed && (
            <div>
              <strong>SIDS</strong>
              <span>Startup Intelligence</span>
            </div>
          )}
        </div>
        <nav className="sidebar-nav">
          <button className="nav-toggle" onClick={() => setCollapsed((value) => !value)} title={collapsed ? "Expand navigation" : "Collapse navigation"} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}>
            <Menu size={18} />
            {!collapsed && <span>Collapse</span>}
          </button>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={screen === item.id ? "active" : ""} onClick={() => setScreen(item.id)} title={item.label}>
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      <section className="main-shell">
        <header className="topbar">
          <label className="search-box">
            <Search size={17} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search visible records" />
          </label>
          <div className="user-tools">
            <StatusPill live label="Signed in" />
            <div className="profile-chip">
              <UserRound size={17} />
              <span>{session.username}</span>
            </div>
            <button
              className="icon-button"
              onClick={() => {
                sessionStore.clear();
                setSession(null);
                setPublicView("landing");
                setScreen("dashboard");
              }}
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="content-stage">
          {screen === "dashboard" && <Dashboard token={session.token} onNavigate={setScreen} onOpenReference={setDetailTarget} />}
          {activeReport && <ReportWorkspace module={activeReport} token={session.token} search={search} onOpenReference={setDetailTarget} />}
          {screen === "wishlist" && <WishlistWorkspace token={session.token} onOpenReference={setDetailTarget} />}
          {screen === "admin" && session.role === "admin" && <AdminWorkspace token={session.token} />}
        </main>
      </section>
      <DetailModal target={detailTarget} token={session.token} onClose={() => setDetailTarget(null)} onOpenReference={setDetailTarget} />
    </div>
  );
}

function LandingPage({ onLogin }: { onLogin: () => void }) {
  return (
    <main className="landing-page">
      <header className="landing-nav">
        <div className="landing-brand">
          <img src="/sids-logo.png" alt="SIDS" />
          <div>
            <strong>SIDS</strong>
            <span>Startup Intelligence & Due-Diligence System</span>
          </div>
        </div>
        <button className="primary-button" onClick={onLogin}>
          <KeyRound size={16} />
          Enter Platform
        </button>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="eyebrow">Global VC intelligence cockpit</span>
          <h1>Source, diligence, benchmark, and monitor startups from one analyst-grade workspace.</h1>
          <p>
            SIDS gives venture teams a clean operating layer over market signals, funding history, founder credibility, fund networks,
            portfolio exposure, exits, and governed admin workflows.
          </p>
          <div className="landing-actions">
            <button className="primary-button" onClick={onLogin}>
              <Sparkles size={16} />
              Launch SIDS
            </button>
            <a className="secondary-link" href="#capabilities">Explore capabilities</a>
          </div>
        </div>

        <div className="landing-terminal" aria-label="SIDS product summary">
          <div className="terminal-header">
            <span>Market Memory</span>
            <StatusPill live label="Analyst Ready" />
          </div>
          <div className="terminal-grid">
            {landingStats.map((stat) => (
              <article key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </article>
            ))}
          </div>
          <div className="terminal-bars">
            {["Funding growth", "Industry heat", "Exit comparison", "Portfolio exposure", "Founder traceability"].map((label, index) => (
              <div key={label}>
                <span>{label}</span>
                <i style={{ width: `${92 - index * 9}%` }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="coverage-section" aria-label="SIDS coverage">
        <div className="coverage-intro">
          <span className="eyebrow">Coverage built for global investors</span>
          <h2>Crunch large startup memory into focused investment views.</h2>
          <p>Move from broad market scanning to shortlists, diligence, portfolio exposure, and exits without losing context.</p>
        </div>
        <div className="coverage-grid">
          {coverageStats.map((stat) => (
            <article key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-band" id="capabilities">
        <div>
          <span className="eyebrow">What VCs use it for</span>
          <h2>Structured intelligence for sourcing, diligence, portfolio review, and exits.</h2>
        </div>
        <div className="capability-grid">
          {landingCapabilities.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title}>
                <Icon size={22} />
                <strong>{item.title}</strong>
                <p>{item.copy}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="sector-section">
        <div>
          <span className="eyebrow">Market maps and taxonomies</span>
          <h2>Explore sectors the way investment teams actually talk about them.</h2>
        </div>
        <div className="sector-grid">
          {sectorGroups.map((group) => (
            <article key={group.title}>
              <strong>{group.title}</strong>
              <div>
                {group.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="persona-section">
        <div>
          <span className="eyebrow">Who it serves</span>
          <h2>One workspace for investors, corp dev, and portfolio operators.</h2>
        </div>
        <div className="persona-grid">
          {landingPersonas.map((persona) => {
            const Icon = persona.icon;
            return (
              <article key={persona.title}>
                <Icon size={22} />
                <strong>{persona.title}</strong>
                <p>{persona.copy}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="landing-visuals">
        <div>
          <span className="eyebrow">Visualization coverage</span>
          <h2>Charts and tables built for repeated investment review.</h2>
          <p>
            Analysts can move between funding momentum lines, category bars, country distribution donuts, diligence cards,
            compact tables, startup detail drawers, and admin transaction forms without leaving the workspace.
          </p>
        </div>
        <div className="visual-stack">
          <article><LineChartIcon size={20} /><span>Funding Growth</span></article>
          <article><BarChart3 size={20} /><span>Top Industries</span></article>
          <article><PieChart size={20} /><span>Geographic Funding</span></article>
          <article><Database size={20} /><span>Protected Data Ops</span></article>
        </div>
      </section>

      <section className="landing-cta">
        <span className="eyebrow">Start exploring</span>
        <h2>Use SIDS to turn startup data into an investment operating system.</h2>
        <button className="primary-button" onClick={onLogin}>
          <KeyRound size={16} />
          Enter Platform
        </button>
      </section>
    </main>
  );
}

function LoginScreen({ onLogin, onBack }: { onLogin: (user: User) => void; onBack: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      onLogin(await login(username, password));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-screen">
      <section className="login-brand">
        <div className="logo-orbit">
          <img src="/sids-logo.png" alt="SIDS logo" />
        </div>
        <div>
          <span>Startup Intelligence Due Diligence System</span>
          <h1>Navigate deal data with cleaner signals.</h1>
          <p>Market intelligence, diligence workflows, portfolio views, and protected data management in one workspace.</p>
        </div>
      </section>

      <section className="login-panel">
        <form onSubmit={submit} className="login-card">
          <button className="text-button" type="button" onClick={onBack}>Back to overview</button>
          <KeyRound size={22} />
          <h2>Sign in</h2>
          <label>
            Username
            <input value={username} autoComplete="username" onChange={(event) => setUsername(event.target.value)} />
          </label>
          <label>
            Password
            <input value={password} type="password" autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}

function Dashboard({
  token,
  onNavigate,
  onOpenReference,
}: {
  token: string;
  onNavigate: (screen: Screen) => void;
  onOpenReference: (target: ReferenceTarget) => void;
}) {
  const [filters, setFilters] = useState<DashboardFilters>(emptyDashboardFilters);
  const [momentumChart, setMomentumChart] = useState<DashboardChart>("line");
  const [segmentChart, setSegmentChart] = useState<DashboardChart>("bar");
  const startupLimit = filters.topLimit === "500" || filters.topLimit === "all" ? 500 : 150;
  const startupUniverse = useRows(`/api/startups?limit=${startupLimit}`, token, []);
  const industries = useRows("/api/market/top-funded-industries", token, fallbackRows("market", "top-industries"));
  const growth = useRows("/api/market/funding-growth-over-time", token, fundingGrowth as unknown as DataRow[]);
  const confidence = useRows("/api/diligence/high-confidence", token, fallbackRows("diligence", "high-confidence"));
  const filteredStartups = useMemo(() => applyDashboardFilters(startupUniverse.rows, filters), [filters, startupUniverse.rows]);
  const filteredChartData = chartDataFromRows(filteredStartups, topIndustries);
  const totalFilteredFunding = filteredStartups.reduce((sum, row) => sum + rowFunding(row), 0);
  const activeFilters = dashboardFilterChips(filters);
  const countryOptions = filterOptions(startupUniverse.rows, ["country_code", "country", "Country"]);
  const categoryOptions = filterOptions(startupUniverse.rows, ["category_code", "category", "Category", "Sector"]);
  const stageOptions = filterOptions(startupUniverse.rows, ["latest_round_type", "round_type", "stage", "Stage", "Round Type"]);
  const investorOptions = filterOptions(startupUniverse.rows, ["investor_type", "fund_type", "Fund Type", "Investor Type"]);
  const recentRows = startupUniverse.rows.slice(0, 5);

  const metricCards = [
    { label: "Insight Modules", value: String(reportModules.length), trend: "Market, funding, diligence, and exits", icon: ListChecks },
    { label: "Filtered Candidates", value: String(filteredStartups.length), trend: `${startupUniverse.rows.length} live startup rows loaded`, icon: Activity },
    { label: "High Confidence", value: String(confidence.rows.length), trend: confidence.live ? "Verified source coverage" : "No records loaded yet", icon: BadgeCheck },
    { label: "Filtered Funding", value: compactMoney(totalFilteredFunding), trend: "Based on visible candidates", icon: CircleDollarSign },
  ];

  return (
    <div className="dashboard-page">
      <section className="hero-panel">
        <div>
          <span className="eyebrow">SIDS command deck</span>
          <h1>Startup intelligence for faster investment decisions.</h1>
          <p>Review markets, source deals, validate diligence signals, monitor portfolios, and manage protected records from one focused workspace.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => onNavigate("deal-sourcing")}>
              <Target size={16} />
              Find candidates
            </button>
            <button className="secondary-button" onClick={() => onNavigate("wishlist")}>
              <Star size={16} />
              Open wishlist
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <img src="/sids-logo.png" alt="" />
          <div>
            <strong>{startupUniverse.live ? "Connected" : "Reconnect"}</strong>
            <span>Signal status</span>
          </div>
        </div>
      </section>

      <section className="kinetic-filter-panel">
        <div className="filter-panel-heading">
          <div>
            <SlidersHorizontal size={20} />
            <strong>Investment Lens</strong>
            <span>Shape the dashboard around sourcing, diligence, and portfolio needs.</span>
          </div>
          <button className="secondary-button" onClick={() => setFilters(emptyDashboardFilters)}>
            <RefreshCw size={16} />
            Reset
          </button>
        </div>
        <div className="filter-controls">
          <label>
            Rank
            <select value={filters.topLimit} onChange={(event) => setFilters((current) => ({ ...current, topLimit: event.target.value }))}>
              <option value="25">Top 25</option>
              <option value="100">Top 100</option>
              <option value="500">Top 500</option>
              <option value="all">All loaded</option>
            </select>
          </label>
          <label>
            Country
            <select value={filters.country} onChange={(event) => setFilters((current) => ({ ...current, country: event.target.value }))}>
              <option value="">All countries</option>
              {countryOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            Sector
            <select value={filters.category} onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}>
              <option value="">All sectors</option>
              {categoryOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            Stage
            <select value={filters.stage} onChange={(event) => setFilters((current) => ({ ...current, stage: event.target.value }))}>
              <option value="">All stages</option>
              {stageOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            Investor
            <select value={filters.investorType} onChange={(event) => setFilters((current) => ({ ...current, investorType: event.target.value }))}>
              <option value="">Any investor</option>
              {investorOptions.map((item) => <option key={item}>{prettyColumn(item)}</option>)}
            </select>
          </label>
          <label>
            Min Funding
            <input inputMode="numeric" value={filters.minFunding} onChange={(event) => setFilters((current) => ({ ...current, minFunding: event.target.value }))} placeholder="1000000" />
          </label>
          <label>
            Max Funding
            <input inputMode="numeric" value={filters.maxFunding} onChange={(event) => setFilters((current) => ({ ...current, maxFunding: event.target.value }))} placeholder="100000000" />
          </label>
          <label>
            Confidence
            <input inputMode="numeric" value={filters.minConfidence} onChange={(event) => setFilters((current) => ({ ...current, minConfidence: event.target.value }))} placeholder="80+" />
          </label>
          <label>
            Exit State
            <select value={filters.exitStatus} onChange={(event) => setFilters((current) => ({ ...current, exitStatus: event.target.value }))}>
              <option value="">Any status</option>
              <option value="active">Active</option>
              <option value="exited">Exited</option>
              <option value="acquired">Acquired</option>
              <option value="ipo">IPO</option>
            </select>
          </label>
          <label className="filter-keyword">
            Keyword
            <input value={filters.keyword} onChange={(event) => setFilters((current) => ({ ...current, keyword: event.target.value }))} placeholder="AI, fintech, Stanford, venture..." />
          </label>
        </div>
        <div className="filter-chips">
          {activeFilters.length ? activeFilters.map((chip) => <span key={chip}>{chip}</span>) : <span>No filters active</span>}
        </div>
      </section>

      <section className="metric-grid">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="metric-card">
              <Icon size={20} />
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.trend}</small>
            </article>
          );
        })}
      </section>

      <section className="dashboard-grid">
        <Panel title="Funding Momentum" status={growth.live}>
          <ChartToolbar value={momentumChart} onChange={setMomentumChart} allowed={["line", "bar", "cards"]} />
          <SwitchableChart type={momentumChart} rows={growth.rows} fallback={fundingGrowth} onOpenReference={onOpenReference} />
        </Panel>
        <Panel title="Filtered Segments" status={startupUniverse.live || industries.live}>
          <ChartToolbar value={segmentChart} onChange={setSegmentChart} allowed={["bar", "donut", "cards"]} />
          <SwitchableChart type={segmentChart} rows={filteredStartups.length ? filteredStartups : industries.rows} fallback={filteredChartData} onOpenReference={onOpenReference} />
        </Panel>
        <Panel title="Startups To Review" wide status={startupUniverse.live}>
          {startupUniverse.loading ? <EmptyState title="Loading live startup records" /> : <DataTable rows={filteredStartups} search="" onOpenReference={onOpenReference} />}
        </Panel>
        <Panel title="Recent Activity">
          <div className="activity-feed">
            {recentRows.length ? recentRows.map((row) => (
              <div key={String(row.startup_id ?? row.name)}>
                <strong>{displayValue(row.name ?? row.startup_name ?? row.Startup)}</strong>
                <span>{displayValue(row.latest_round_type ?? row.status ?? "Startup record")}</span>
                <small>{compactMoney(rowFunding(row))} / {displayValue(row.country_code ?? row.country ?? "Global")}</small>
              </div>
            )) : <EmptyState title="No live activity available" />}
          </div>
        </Panel>
      </section>
    </div>
  );
}

function ReportWorkspace({
  module,
  token,
  search,
  onOpenReference,
}: {
  module: ReportModule;
  token: string;
  search: string;
  onOpenReference: (target: ReferenceTarget) => void;
}) {
  const [activeTabId, setActiveTabId] = useState(module.tabs[0].id);

  useEffect(() => {
    setActiveTabId(module.tabs[0].id);
  }, [module.id, module.tabs]);

  const activeTab = module.tabs.find((tab) => tab.id === activeTabId) ?? module.tabs[0];
  const rowsState = useRows(activeTab.endpoint, token, activeTab.fallback);
  const filteredRows = filterRows(rowsState.rows, search);
  const Icon = module.icon;
  const reportVisual = (() => {
    if (rowsState.loading) return <EmptyState title="Loading chart data" />;
    if (!rowsState.rows.length) return <EmptyState title="No rows returned" />;

    const chartData = chartDataFromRows(rowsState.rows, fallbackChart(module.id));
    if (activeTab.chart === "line") return <LineChart data={chartData} />;
    if (activeTab.chart === "bar") return <BarChart data={chartData} />;
    if (activeTab.chart === "donut") return <DonutChart data={chartData} />;
    return <InsightCards rows={rowsState.rows} onOpenReference={onOpenReference} />;
  })();

  return (
    <div className="module-page">
      <section className="module-heading">
        <div>
          <Icon size={22} />
          <span>{activeTab.label}</span>
          <h1>{module.title}</h1>
          <p>{module.description}</p>
        </div>
        <button className="secondary-button" onClick={rowsState.reload}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <div className="tab-strip">
        {module.tabs.map((tab) => (
          <button key={tab.id} className={tab.id === activeTab.id ? "active" : ""} onClick={() => setActiveTabId(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      <section className="report-grid">
        <Panel title={activeTab.label} status={rowsState.live}>
          {reportVisual}
        </Panel>
        <Panel title="Data Status">
          <div className="health-card">
            <StatusPill live={rowsState.live} label={rowsState.live ? "Loaded" : "Unavailable"} />
            <p>{rowsState.live ? rowsState.message || "Records loaded successfully." : rowsState.message || "Refresh after signing in again."}</p>
            <strong>{rowsState.rows.length}</strong>
            <span>rows available</span>
          </div>
        </Panel>
        <Panel title="Records" wide status={rowsState.live}>
          {rowsState.loading ? <EmptyState title="Loading records" /> : <DataTable rows={filteredRows} search={search} onOpenReference={onOpenReference} />}
        </Panel>
      </section>
    </div>
  );
}

function WishlistWorkspace({ token, onOpenReference }: { token: string; onOpenReference: (target: ReferenceTarget) => void }) {
  const [rows, setRows] = useState<DataRow[]>([]);
  const [startupOptions, setStartupOptions] = useState<DataRow[]>([]);
  const [live, setLive] = useState(false);
  const [message, setMessage] = useState("");
  const [startupId, setStartupId] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [wishlistResult, startupResult] = await Promise.all([
      queryBackend<unknown>("/api/wishlist", token, [], {}),
      queryBackend<unknown>("/api/startups?limit=75", token, [], {}),
    ]);

    setRows(normalizeRows(wishlistResult.data));
    setStartupOptions(normalizeRows(startupResult.data));
    setLive(wishlistResult.ok);
    setMessage(wishlistResult.message || (wishlistResult.ok ? "Wishlist loaded" : "Wishlist records are not available yet."));
  };

  useEffect(() => {
    void load();
  }, [token]);

  const addItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      await mutateBackend("/api/wishlist", token, {
        method: "POST",
        body: JSON.stringify({ startup_id: Number(startupId), notes }),
      });
      setStartupId("");
      setNotes("");
      setMessage("Wishlist item added.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Wishlist update failed.");
    } finally {
      setBusy(false);
    }
  };

  const updateItem = async () => {
    setBusy(true);
    try {
      await mutateBackend(`/api/wishlist/${startupId}`, token, {
        method: "PUT",
        body: JSON.stringify({ notes }),
      });
      setStartupId("");
      setNotes("");
      setMessage("Wishlist note updated.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Wishlist update failed.");
    } finally {
      setBusy(false);
    }
  };

  const deleteItem = async (id: unknown) => {
    setBusy(true);
    try {
      await mutateBackend(`/api/wishlist/${id}`, token, { method: "DELETE" });
      setMessage("Wishlist item removed.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Wishlist delete failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="module-page">
      <section className="module-heading">
        <div>
          <Star size={22} />
          <span>Personal watchlist</span>
          <h1>Wishlist</h1>
          <p>Authenticated users can track startups without entering protected write screens.</p>
        </div>
        <StatusPill live={live} label={live ? "Updated" : "Unavailable"} />
      </section>
      <section className="wishlist-grid">
        <Panel title="Manage Startup">
          <form className="compact-form" onSubmit={addItem}>
            <label>
              Startup
              <select value={startupId} onChange={(event) => setStartupId(event.target.value)}>
                <option value="">Choose a live startup</option>
                {startupOptions.map((startup) => {
                  const id = startup.startup_id ?? startup.StartupId ?? startup["Startup ID"];
                  if (!id) return null;
                  return (
                    <option key={String(id)} value={String(id)}>
                      {displayValue(startup.name ?? startup.startup_name ?? startup.Startup ?? id)}
                    </option>
                  );
                })}
              </select>
            </label>
            {startupOptions.length === 0 && (
              <p className="form-note">Startup list is unavailable. Start the backend and refresh this page before adding wishlist rows.</p>
            )}
            <label>
              Notes
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Why this startup is worth watching" />
            </label>
            <button className="primary-button" disabled={busy || !startupId}>
              <Plus size={16} />
              Add to wishlist
            </button>
            <button className="secondary-button" type="button" disabled={busy || !startupId} onClick={updateItem}>
              Update note
            </button>
            {message && <p className="form-note">{message}</p>}
          </form>
        </Panel>
        <Panel title="Saved Startups" wide status={live}>
          {rows.length === 0 ? (
            <EmptyState title="No wishlist records loaded" />
          ) : (
            <div className="record-cards">
              {rows.map((row, index) => {
                const id = row.startup_id ?? row.StartupId ?? row["Startup ID"];
                return (
                  <article key={`${String(id)}-${index}`}>
                    <button
                      className="card-reference"
                      disabled={!id}
                      onClick={() => {
                        const parsedId = parseNumber(id);
                        if (Number.isFinite(parsedId)) {
                          onOpenReference({
                            entity: "startup",
                            id: parsedId,
                            label: displayValue(row.startup_name ?? row.name ?? row.Startup ?? id),
                            snapshot: row,
                          });
                        }
                      }}
                    >
                      {displayValue(row.startup_name ?? row.name ?? row.Startup ?? id)}
                    </button>
                    <span>{displayValue(row.category_code ?? row.status ?? row.analyst_note ?? row.notes)}</span>
                    <button className="icon-button danger" disabled={busy || !id} onClick={() => deleteItem(id)}>
                      <Trash2 size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </Panel>
      </section>
    </div>
  );
}

function AdminWorkspace({ token }: { token: string }) {
  const [dealForm, setDealForm] = useState(sampleDealPayload);
  const [sourceId, setSourceId] = useState("");
  const [credibility, setCredibility] = useState("4.5");
  const [verified, setVerified] = useState(true);
  const [milestoneId, setMilestoneId] = useState("");
  const [startupDeleteId, setStartupDeleteId] = useState("");
  const [resource, setResource] = useState("sources");
  const [recordId, setRecordId] = useState("");
  const [recordForm, setRecordForm] = useState<Record<string, unknown>>(() => defaultRecordForm("sources"));
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const resourceFields = adminResourceFields[resource] ?? [];

  useEffect(() => {
    setRecordForm(defaultRecordForm(resource));
    setRecordId("");
  }, [resource]);

  const runAction = async (label: string, action: () => Promise<unknown>) => {
    setBusy(true);
    setStatus(null);
    try {
      const result = await action();
      setStatus({
        tone: "success",
        title: label,
        message: "Operation completed.",
        data: normalizeStatusData(result),
      });
    } catch (error) {
      setStatus({
        tone: "error",
        title: `${label} failed`,
        message: error instanceof Error ? error.message : "Request failed",
      });
    } finally {
      setBusy(false);
    }
  };

  const updateDealField = (section: keyof typeof sampleDealPayload, key: string, value: unknown) => {
    setDealForm((current) => ({
      ...current,
      [section]: {
        ...(current[section] as Record<string, unknown>),
        [key]: value,
      },
    }));
  };

  return (
    <div className="module-page">
      <section className="module-heading">
        <div>
          <Database size={22} />
          <span>Protected write console</span>
          <h1>Protected Data Management</h1>
          <p>Only protected write actions are shown: transaction deal execution, source credibility, milestone delete, and generic CRUD.</p>
        </div>
      </section>

      <section className="admin-grid">
        <Panel title="Deal Execution Transaction" wide>
          <div className="deal-form-grid">
            <AdminFieldset title="Source" fields={adminResourceFields.sources.slice(0, 5)} values={dealForm.source} onChange={(key, value) => updateDealField("source", key, value)} />
            <AdminFieldset title="Startup" fields={adminResourceFields.startups.filter((field) => field.key !== "source_id" && field.key !== "funding_total" && field.key !== "funding_rounds_count" && field.key !== "first_funding_at" && field.key !== "last_funding_at")} values={dealForm.startup} onChange={(key, value) => updateDealField("startup", key, value)} />
            <AdminFieldset title="Founder" fields={[...adminResourceFields.founders.filter((field) => field.key !== "source_id"), { key: "role", label: "Role" }]} values={dealForm.founder} onChange={(key, value) => updateDealField("founder", key, value)} />
            <AdminFieldset title="Fund" fields={adminResourceFields.funds.filter((field) => field.key !== "source_id")} values={dealForm.fund} onChange={(key, value) => updateDealField("fund", key, value)} />
            <AdminFieldset title="Funding Round" fields={adminResourceFields["funding-rounds"].filter((field) => field.key !== "startup_id")} values={dealForm.funding_round} onChange={(key, value) => updateDealField("funding_round", key, value)} />
            <AdminFieldset title="Investment" fields={adminResourceFields.investments.filter((field) => field.key !== "funding_round_id" && field.key !== "fund_id")} values={dealForm.investment} onChange={(key, value) => updateDealField("investment", key, value)} />
            <AdminFieldset title="Milestone" fields={adminResourceFields.milestones.filter((field) => field.key !== "startup_id" && field.key !== "source_id")} values={dealForm.milestone} onChange={(key, value) => updateDealField("milestone", key, value)} />
          </div>
          <div className="form-action-row">
            <button
              className="primary-button"
              disabled={busy}
              onClick={() =>
                runAction("Deal execution", async () => {
                  return mutateBackend("/api/admin/deal-execution", token, {
                    method: "POST",
                    body: JSON.stringify(dealForm),
                  });
                })
              }
            >
              <CircleDollarSign size={16} />
              Create full deal
            </button>
            <button className="secondary-button" disabled={busy} onClick={() => setDealForm(sampleDealPayload)}>
              Reset form
            </button>
          </div>
        </Panel>

        <Panel title="Source Credibility">
          <form
            className="compact-form"
            onSubmit={(event) => {
              event.preventDefault();
              void runAction("Source credibility", () =>
                mutateBackend(`/api/admin/sources/${sourceId}/credibility`, token, {
                  method: "PUT",
                  body: JSON.stringify({ credibility_score: Number(credibility), verified_status: verified }),
                }),
              );
            }}
          >
            <label>
              Source ID
              <input value={sourceId} onChange={(event) => setSourceId(event.target.value)} />
            </label>
            <label>
              Score
              <input value={credibility} onChange={(event) => setCredibility(event.target.value)} />
            </label>
            <label className="check-row">
              <input type="checkbox" checked={verified} onChange={(event) => setVerified(event.target.checked)} />
              Verified
            </label>
            <button className="secondary-button" disabled={busy || !sourceId}>Update source</button>
          </form>
        </Panel>

        <Panel title="Milestone Delete">
          <form
            className="compact-form"
            onSubmit={(event) => {
              event.preventDefault();
              void runAction("Milestone delete", () =>
                mutateBackend(`/api/admin/milestones/${milestoneId}`, token, { method: "DELETE" }),
              );
            }}
          >
            <label>
              Milestone ID
              <input value={milestoneId} onChange={(event) => setMilestoneId(event.target.value)} />
            </label>
            <button className="secondary-button danger-text" disabled={busy || !milestoneId}>
              <Trash2 size={16} />
              Delete milestone
            </button>
          </form>
        </Panel>

        <Panel title="Startup Safe Delete Transaction">
          <form
            className="compact-form"
            onSubmit={(event) => {
              event.preventDefault();
              void runAction("Startup safe delete", () =>
                mutateBackend(`/api/admin/startups/${startupDeleteId}`, token, { method: "DELETE" }),
              );
            }}
          >
            <label>
              Startup ID
              <input value={startupDeleteId} onChange={(event) => setStartupDeleteId(event.target.value)} />
            </label>
            <p className="form-note">Deletes dependent investments, rounds, milestones, founder links, wishlist rows, IPOs, acquisitions, then the startup in one safe transaction.</p>
            <button className="secondary-button danger-text" disabled={busy || !startupDeleteId}>
              <Trash2 size={16} />
              Run safe delete
            </button>
          </form>
        </Panel>

        <Panel title="Generic Admin CRUD" wide>
          <div className="crud-grid form-crud-grid">
            <label>
              Resource
              <select value={resource} onChange={(event) => setResource(event.target.value)}>
                {adminResources.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>
              Record ID for update/delete
              <input value={recordId} onChange={(event) => setRecordId(event.target.value)} placeholder="Optional for create" />
            </label>
            <div className="resource-form">
              {resourceFields.map((field) => (
                <AdminInput
                  key={field.key}
                  field={field}
                  value={recordForm[field.key]}
                  onChange={(value) => setRecordForm((current) => ({ ...current, [field.key]: value }))}
                />
              ))}
            </div>
            <div className="crud-actions">
              <button className="primary-button" disabled={busy} onClick={() => runAction("Create", () => mutateBackend(`/api/admin/${resource}`, token, { method: "POST", body: JSON.stringify(cleanFormPayload(recordForm, resourceFields, true)) }))}>Create</button>
              <button className="secondary-button" disabled={busy || !recordId} onClick={() => runAction("Update", () => mutateBackend(`/api/admin/${resource}/${recordId}`, token, { method: "PUT", body: JSON.stringify(cleanFormPayload(recordForm, resourceFields, false)) }))}>Update</button>
              <button className="secondary-button danger-text" disabled={busy || !recordId} onClick={() => runAction("Delete", () => mutateBackend(`/api/admin/${resource}/${recordId}`, token, { method: "DELETE" }))}>Delete</button>
            </div>
          </div>
        </Panel>
        {status && <AdminStatusCard status={status} />}
      </section>
    </div>
  );
}

function AdminFieldset({
  title,
  fields,
  values,
  onChange,
}: {
  title: string;
  fields: AdminField[];
  values: object;
  onChange: (key: string, value: unknown) => void;
}) {
  const record = values as Record<string, unknown>;
  return (
    <fieldset className="admin-fieldset">
      <legend>{title}</legend>
      <div className="resource-form">
        {fields.map((field) => (
          <AdminInput key={field.key} field={field} value={record[field.key]} onChange={(value) => onChange(field.key, value)} />
        ))}
      </div>
    </fieldset>
  );
}

function AdminInput({ field, value, onChange }: { field: AdminField; value: unknown; onChange: (value: unknown) => void }) {
  if (field.type === "checkbox") {
    return (
      <label className="check-row admin-check">
        <input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />
        {field.label}
      </label>
    );
  }

  if (field.type === "textarea") {
    return (
      <label>
        {field.label}{field.required ? " *" : ""}
        <textarea value={displayInputValue(value)} onChange={(event) => onChange(event.target.value)} placeholder={field.placeholder} />
      </label>
    );
  }

  return (
    <label>
      {field.label}{field.required ? " *" : ""}
      <input
        type={field.type ?? "text"}
        value={displayInputValue(value)}
        onChange={(event) => onChange(field.type === "number" ? event.target.value : event.target.value)}
        placeholder={field.placeholder}
      />
    </label>
  );
}

function AdminStatusCard({ status }: { status: AdminStatus }) {
  const rows = Array.isArray(status.data) ? status.data : status.data ? [status.data] : [];

  return (
    <div className={`admin-status-card ${status.tone}`}>
      <strong>{status.title}</strong>
      <span>{status.message}</span>
      {rows.length > 0 && (
        <div className="status-result-grid">
          {Object.entries(rows[0]).slice(0, 8).map(([key, value]) => (
            <div key={key}>
              <span>{prettyColumn(key)}</span>
              <strong>{displayValue(value)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function defaultRecordForm(resource: string) {
  const fields = adminResourceFields[resource] ?? [];
  return Object.fromEntries(fields.map((field) => [field.key, defaultFieldValue(field)]));
}

function defaultFieldValue(field: AdminField) {
  if (field.type === "checkbox") return false;
  if (field.key === "source_name") return "Managed Source";
  if (field.key === "credibility_score") return "4.2";
  if (field.key === "verified_status") return true;
  if (field.key === "role") return "analyst";
  return "";
}

function displayInputValue(value: unknown) {
  return value === undefined || value === null ? "" : String(value);
}

function cleanFormPayload(values: Record<string, unknown>, fields: AdminField[], includeEmpty: boolean) {
  return Object.fromEntries(
    fields
      .filter((field) => includeEmpty || field.type === "checkbox" || hasDisplayValue(values[field.key]))
      .map((field) => [field.key, normalizeFormValue(values[field.key], field)]),
  );
}

function normalizeFormValue(value: unknown, field: AdminField) {
  if (field.type === "checkbox") return Boolean(value);
  if (!hasDisplayValue(value)) return null;
  if (field.type === "number") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : value;
  }
  return value;
}

function normalizeStatusData(result: unknown): DataRow | DataRow[] | undefined {
  if (!result || typeof result !== "object") return undefined;
  const data = (result as { data?: unknown }).data;
  if (Array.isArray(data)) return data as DataRow[];
  if (data && typeof data === "object") return data as DataRow;
  return result as DataRow;
}

function useRows(endpoint: string, token: string, fallback: DataRow[]): RowsState & { reload: () => void } {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<RowsState>({
    rows: [],
    loading: true,
    live: false,
  });

  useEffect(() => {
    let mounted = true;
    setState((current) => ({ ...current, loading: true }));

    queryBackend<unknown>(endpoint, token, fallback).then((result) => {
      if (!mounted) return;
      const rows = normalizeRows(result.data);
      setState({
        rows: result.ok ? rows : [],
        loading: false,
        live: result.ok,
        message: result.message,
      });
    });

    return () => {
      mounted = false;
    };
  }, [endpoint, fallback, tick, token]);

  return {
    ...state,
    reload: () => setTick((value) => value + 1),
  };
}

function ChartToolbar({
  value,
  onChange,
  allowed,
}: {
  value: DashboardChart;
  onChange: (value: DashboardChart) => void;
  allowed: DashboardChart[];
}) {
  const icons: Record<DashboardChart, LucideIcon> = {
    bar: BarChart3,
    line: LineChartIcon,
    donut: PieChart,
    cards: Layers3,
  };

  return (
    <div className="chart-toolbar" aria-label="Chart type">
      {allowed.map((item) => {
        const Icon = icons[item];
        return (
          <button key={item} className={value === item ? "active" : ""} onClick={() => onChange(item)} type="button" title={`${prettyColumn(item)} view`}>
            <Icon size={15} />
          </button>
        );
      })}
    </div>
  );
}

function SwitchableChart({
  type,
  rows,
  fallback,
  onOpenReference,
}: {
  type: DashboardChart;
  rows: DataRow[];
  fallback: ChartDatum[];
  onOpenReference?: (target: ReferenceTarget) => void;
}) {
  if (!rows.length) {
    return <EmptyState title="No rows returned" />;
  }

  const chartData = chartDataFromRows(rows, fallback);

  if (type === "line") return <LineChart data={chartData} />;
  if (type === "donut") return <DonutChart data={chartData} />;
  if (type === "cards") return <InsightCards rows={rows} onOpenReference={onOpenReference} />;
  return <BarChart data={chartData} />;
}

function Panel({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean; status?: boolean }) {
  return (
    <section className={`panel ${wide ? "wide" : ""}`}>
      <div className="panel-heading">
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function StatusPill({ live, label }: { live: boolean; label: string }) {
  return <span className={`status-pill ${live ? "live" : "fallback"}`}>{label}</span>;
}

function DataTable({
  rows,
  search,
  onOpenReference,
}: {
  rows: DataRow[];
  search: string;
  onOpenReference?: (target: ReferenceTarget) => void;
}) {
  const columns = getColumns(rows);

  if (!rows.length) {
    return <EmptyState title="No records to show" />;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{columns.map((column) => <th key={column}>{prettyColumn(column)}</th>)}</tr>
        </thead>
        <tbody>
          {filterRows(rows, search).slice(0, 80).map((row, index) => (
            <tr key={index}>
              {columns.map((column) => {
                const reference = getReferenceTarget(column, row) ?? getNameReferenceTarget(column, row);
                return (
                  <td key={column}>
                    {reference && onOpenReference ? (
                      <button className="reference-link" onClick={() => onOpenReference(reference)}>
                        {displayValue(row[column])}
                        <ChevronRight size={13} />
                      </button>
                    ) : (
                      displayValue(row[column])
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DetailModal({
  target,
  token,
  onClose,
  onOpenReference,
}: {
  target: ReferenceTarget | null;
  token: string;
  onClose: () => void;
  onOpenReference: (target: ReferenceTarget) => void;
}) {
  const fallback = useMemo<DetailPayload>(() => ({
    entity: target?.entity ? prettyColumn(target.entity) : "Record",
    id: target?.id ?? 0,
    sections: target?.snapshot ? [{ key: "snapshot", label: "Visible Row", rows: [target.snapshot] }] : [],
  }), [target]);
  const [detail, setDetail] = useState<DetailPayload>(fallback);
  const [loading, setLoading] = useState(false);
  const [live, setLive] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!target) return;

    let mounted = true;
    setDetail(fallback);
    setLoading(true);
    setLive(false);
    setMessage("");

    queryBackend<DetailPayload>(`/api/details/${target.entity}/${target.id}`, token, fallback).then((result) => {
      if (!mounted) return;
      setDetail(result.data);
      setLive(result.ok);
      setMessage(result.message || (result.ok ? "Record detail loaded." : "Showing the visible row because full details are unavailable."));
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [fallback, target, token]);

  if (!target) return null;

  const sections = detail.sections.length ? detail.sections : fallback.sections;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="detail-modal" role="dialog" aria-modal="true" aria-label={`${target.label} detail`} onMouseDown={(event) => event.stopPropagation()}>
        <header className="detail-header">
          <div>
            <span>{prettyColumn(target.entity)} detail</span>
            <h2>{target.label}</h2>
            <p>{loading ? "Loading related records..." : message}</p>
          </div>
          <div className="detail-tools">
            <StatusPill live={live} label={live ? "Live detail" : "Local context"} />
            <button className="icon-button" onClick={onClose} aria-label="Close detail">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="detail-content">
          {sections.length === 0 ? (
            <EmptyState title="No detail rows available" />
          ) : (
            sections.map((section) => (
              <section className="detail-section" key={section.key}>
                <h3>{section.label}</h3>
                {section.rows.length === 0 ? (
                  <EmptyState title="No related rows" />
                ) : section.rows.length === 1 && (section.key === "record" || section.key === "snapshot") ? (
                  <KeyValueGrid row={section.rows[0]} onOpenReference={onOpenReference} />
                ) : (
                  <DataTable rows={section.rows} search="" onOpenReference={onOpenReference} />
                )}
              </section>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function KeyValueGrid({ row, onOpenReference }: { row: DataRow; onOpenReference: (target: ReferenceTarget) => void }) {
  return (
    <div className="key-value-grid">
      {Object.entries(row).map(([key, value]) => {
        const reference = getReferenceTarget(key, row);
        return (
          <div key={key}>
            <span>{prettyColumn(key)}</span>
            {reference ? (
              <button className="reference-link" onClick={() => onOpenReference(reference)}>
                {displayValue(value)}
                <ChevronRight size={13} />
              </button>
            ) : (
              <strong>{displayValue(value)}</strong>
            )}
          </div>
        );
      })}
    </div>
  );
}

function InsightCards({ rows, onOpenReference }: { rows: DataRow[]; onOpenReference?: (target: ReferenceTarget) => void }) {
  if (!rows.length) return <EmptyState title="No insights loaded" />;

  return (
    <div className="insight-cards">
      {rows.slice(0, 6).map((row, index) => {
        const columns = Object.keys(row);
        const titleReference = getRowPrimaryReference(row);
        const title = displayValue(rowTitle(row));
        return (
          <article key={index}>
            {titleReference && onOpenReference ? (
              <button className="card-reference" onClick={() => onOpenReference(titleReference)}>
                {title}
                <ChevronRight size={13} />
              </button>
            ) : (
              <strong>{title}</strong>
            )}
            <span>{columns.slice(1, 4).map((column) => displayValue(row[column])).join(" / ")}</span>
          </article>
        );
      })}
    </div>
  );
}

function EmptyState({ title }: { title: string }) {
  return (
    <div className="empty-state">
      <Waves size={22} />
      <span>{title}</span>
    </div>
  );
}

function getColumns(rows: DataRow[]) {
  const all = rows.flatMap((row) => Object.keys(row));
  const unique = [...new Set(all)].filter((column) => column !== "section");
  const hasStartupName = rows.some((row) => unique.some((column) => isStartupNameColumn(column) && hasDisplayValue(row[column])));
  const filtered = unique.filter((column) => !(hasStartupName && isStartupIdColumn(column)));
  const priority = ["startup_name", "Startup Name", "Startup", "name"];

  return filtered
    .sort((left, right) => {
      const leftPriority = priority.findIndex((column) => column.toLowerCase() === left.toLowerCase());
      const rightPriority = priority.findIndex((column) => column.toLowerCase() === right.toLowerCase());
      const normalizedLeft = leftPriority === -1 ? Number.MAX_SAFE_INTEGER : leftPriority;
      const normalizedRight = rightPriority === -1 ? Number.MAX_SAFE_INTEGER : rightPriority;
      return normalizedLeft - normalizedRight;
    })
    .slice(0, 7);
}

function isStartupNameColumn(column: string) {
  return ["startup_name", "startup name", "startup", "name"].includes(column.toLowerCase());
}

function isStartupIdColumn(column: string) {
  return ["startup_id", "startup id", "startupid"].includes(column.toLowerCase());
}

function hasDisplayValue(value: unknown) {
  return value !== null && value !== undefined && value !== "";
}

const referenceColumns: Record<string, string> = {
  startup_id: "startup",
  founder_id: "founder",
  fund_id: "fund",
  source_id: "source",
  funding_round_id: "funding-round",
  investment_id: "investment",
  startup_founder_id: "startup-founder",
  milestone_id: "milestone",
  acquisition_id: "acquisition",
  ipo_id: "ipo",
  user_id: "user",
  wishlist_id: "wishlist",
  acquiring_startup_id: "startup",
  acquired_startup_id: "startup",
};

const relationIdColumns = [
  "funding_round_id",
  "investment_id",
  "startup_founder_id",
  "milestone_id",
  "acquisition_id",
  "ipo_id",
  "wishlist_id",
  "acquiring_startup_id",
  "acquired_startup_id",
];

function getReferenceTarget(column: string, row: DataRow): ReferenceTarget | null {
  const normalizedColumn = column.toLowerCase();
  const entity = referenceColumns[normalizedColumn];
  if (!entity) return null;

  const id = parseNumber(row[column]);
  if (!Number.isFinite(id) || id <= 0) return null;

  if (isPrimaryRowReference(entity, normalizedColumn, row)) {
    return null;
  }

  return {
    entity,
    id,
    label: referenceLabel(entity, id, row),
    snapshot: row,
  };
}

function getNameReferenceTarget(column: string, row: DataRow): ReferenceTarget | null {
  const normalizedColumn = column.toLowerCase();
  const mappings = [
    { matches: ["startup_name", "startup name", "startup", "name"], idKeys: ["startup_id", "Startup ID", "StartupId"], entity: "startup" },
    { matches: ["founder_name", "founder name"], idKeys: ["founder_id", "Founder ID", "FounderId"], entity: "founder" },
    { matches: ["fund_name", "fund name"], idKeys: ["fund_id", "Fund ID", "FundId"], entity: "fund" },
    { matches: ["source_name", "source name"], idKeys: ["source_id", "Source ID", "SourceId"], entity: "source" },
  ];
  const mapping = mappings.find((item) => item.matches.includes(normalizedColumn));
  if (!mapping || !hasDisplayValue(row[column])) return null;

  const idValue = mapping.idKeys.map((key) => row[key]).find((value) => Number.isFinite(parseNumber(value)));
  const id = parseNumber(idValue);
  if (!Number.isFinite(id) || id <= 0) return null;

  return {
    entity: mapping.entity,
    id,
    label: displayValue(row[column]),
    snapshot: row,
  };
}

function getRowPrimaryReference(row: DataRow): ReferenceTarget | null {
  const preferredColumns = ["startup_name", "Startup Name", "Startup", "name", "founder_name", "Founder Name", "fund_name", "Fund Name", "source_name", "Source Name"];
  for (const column of preferredColumns) {
    if (row[column] !== undefined) {
      const reference = getNameReferenceTarget(column, row);
      if (reference) return reference;
    }
  }

  const idColumns = ["startup_id", "founder_id", "fund_id", "source_id"];
  for (const column of idColumns) {
    if (row[column] !== undefined) {
      const reference = getReferenceTarget(column, row);
      if (reference) return reference;
    }
  }

  return null;
}

function isPrimaryRowReference(entity: string, column: string, row: DataRow) {
  if (relationIdColumns.some((key) => key !== column && row[key] !== undefined)) {
    return false;
  }

  if (entity === "startup") {
    return hasAnyValue(row, ["name", "startup_name", "Startup", "Startup Name"]) && hasAnyValue(row, ["funding_total", "category_code", "country_code", "status", "description", "overview"]);
  }

  if (entity === "founder") {
    return hasAnyValue(row, ["first_name", "last_name", "Founder Name", "biography"]);
  }

  if (entity === "fund") {
    return hasAnyValue(row, ["fund_name", "Fund Name", "assets_under_management"]);
  }

  if (entity === "source") {
    return hasAnyValue(row, ["source_name", "Source Name", "source_url"]);
  }

  return false;
}

function hasAnyValue(row: DataRow, keys: string[]) {
  return keys.some((key) => row[key] !== undefined && row[key] !== null && row[key] !== "");
}

function referenceLabel(entity: string, id: number, row: DataRow) {
  const candidates: Record<string, unknown[]> = {
    startup: [row.startup_name, row.name, row.Startup, row["Startup Name"]],
    founder: [row.founder_name, row["Founder Name"], [row.first_name, row.last_name].filter(Boolean).join(" ")],
    fund: [row.fund_name, row["Fund Name"]],
    source: [row.source_name, row["Source Name"]],
    "funding-round": [row.round_type, row["Round Type"]],
    investment: [row.investment_amount, row["Investment Amount"]],
    milestone: [row.type, row.milestone_type, row["Milestone Type"]],
    acquisition: [row.acquired_startup_name, row.acquiring_startup_name],
    ipo: [row.stock_exchange, row.startup_name],
    user: [row.username],
    wishlist: [row.startup_name, row.name],
  };
  const value = candidates[entity]?.find((candidate) => displayValue(candidate) !== "-");
  return value ? displayValue(value) : `${prettyColumn(entity)} ${id}`;
}

function displayValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return Number.isInteger(value) ? value.toLocaleString() : value.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (value instanceof Date) return value.toLocaleDateString();
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function prettyColumn(column: string) {
  return column.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function rowTitle(row: DataRow) {
  const preferred = ["name", "startup_name", "Startup", "Startup Name", "fund_name", "source_name", "Founder Name", "category_code", "round_type"];
  const key = preferred.find((candidate) => row[candidate] !== undefined) ?? Object.keys(row)[0];
  return row[key];
}

function parseNumber(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return Number.NaN;
  const parsed = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function chartDataFromRows(rows: DataRow[], fallback: ChartDatum[]): ChartDatum[] {
  const data = rows.slice(0, 7).map((row, index) => {
    const keys = Object.keys(row);
    const labelKey = keys.find((key) => /name|startup|category|country|year|round|fund|source|type/i.test(key)) ?? keys[0];
    const valueKey = keys.find((key) => Number.isFinite(parseNumber(row[key])) && key !== labelKey);

    return {
      label: displayValue(row[labelKey]).slice(0, 18) || `Row ${index + 1}`,
      value: valueKey ? Math.max(parseNumber(row[valueKey]), 1) : index + 1,
    };
  });

  return data.length ? data : fallback;
}

function applyDashboardFilters(rows: DataRow[], filters: DashboardFilters) {
  const minFunding = parseNumber(filters.minFunding);
  const maxFunding = parseNumber(filters.maxFunding);
  const minConfidence = parseNumber(filters.minConfidence);
  const topLimit = filters.topLimit === "all" ? Number.POSITIVE_INFINITY : Number(filters.topLimit);

  return rows
    .filter((row) => {
      const text = Object.values(row).join(" ").toLowerCase();
      const funding = rowFunding(row);
      const confidence = rowConfidence(row);
      const country = rowText(row, ["country_code", "country", "Country"]);
      const category = rowText(row, ["category_code", "category", "Category", "Sector", "Industry"]);
      const stage = rowText(row, ["round_type", "stage", "Stage", "Round Type", "last_round"]);
      const investor = rowText(row, ["fund_type", "investor_type", "Fund Type", "Investor Type", "fund_name", "Fund Name"]);
      const status = rowText(row, ["exit_status", "status", "Exit Status", "Exit Type", "stage"]);

      if (filters.country && country !== filters.country.toLowerCase()) return false;
      if (filters.category && category !== filters.category.toLowerCase()) return false;
      if (filters.stage && !stage.includes(filters.stage.toLowerCase())) return false;
      if (filters.investorType && !investor.includes(filters.investorType.toLowerCase())) return false;
      if (Number.isFinite(minFunding) && funding < minFunding) return false;
      if (Number.isFinite(maxFunding) && funding > maxFunding) return false;
      if (Number.isFinite(minConfidence) && confidence < minConfidence) return false;
      if (filters.exitStatus && !status.includes(filters.exitStatus.toLowerCase())) return false;
      if (filters.keyword && !text.includes(filters.keyword.toLowerCase())) return false;

      return true;
    })
    .sort((left, right) => rowFunding(right) - rowFunding(left))
    .slice(0, Number.isFinite(topLimit) ? topLimit : undefined);
}

function dashboardFilterChips(filters: DashboardFilters) {
  return Object.entries(filters)
    .filter(([, value]) => value !== "" && value !== "100")
    .map(([key, value]) => `${prettyColumn(key)}: ${prettyColumn(value)}`);
}

function filterOptions(rows: DataRow[], keys: string[]) {
  return [...new Set(rows.map((row) => displayValue(findRowValue(row, keys))).filter((value) => value !== "-"))]
    .sort((left, right) => left.localeCompare(right))
    .slice(0, 80);
}

function findRowValue(row: DataRow, keys: string[]) {
  return keys.map((key) => row[key]).find((value) => hasDisplayValue(value));
}

function rowText(row: DataRow, keys: string[]) {
  return displayValue(findRowValue(row, keys)).toLowerCase();
}

function rowFunding(row: DataRow) {
  const value = findRowValue(row, ["funding_total", "funding_amount", "total_funding_usd", "Funding Total", "Total Funding USD", "Funding Total USD", "funding"]);
  const parsed = parseNumber(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function rowConfidence(row: DataRow) {
  const value = findRowValue(row, ["credibility_score", "confidence_score", "score", "Credibility Score", "Confidence Score", "score"]);
  const parsed = parseNumber(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function compactMoney(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "$0";
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toLocaleString()}`;
}

function fallbackChart(moduleId: string): ChartDatum[] {
  if (moduleId === "market" || moduleId === "benchmarking") return topIndustries;
  if (moduleId === "portfolio") return [
    { label: "AI", value: 42 },
    { label: "Fintech", value: 24 },
    { label: "Health", value: 18 },
    { label: "Climate", value: 16 },
  ];
  if (moduleId === "exits") return [
    { label: "IPO", value: 36 },
    { label: "Acq.", value: 64 },
  ];
  return fundingGrowth;
}

function filterRows(rows: DataRow[], search: string) {
  const normalized = search.trim().toLowerCase();
  if (!normalized) return rows;
  return rows.filter((row) => Object.values(row).join(" ").toLowerCase().includes(normalized));
}
