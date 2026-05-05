import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Activity,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  ChevronRight,
  CircleDollarSign,
  Database,
  Flag,
  Handshake,
  KeyRound,
  Landmark,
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
import { dashboardMetrics, fundingGrowth, pages, topIndustries } from "./data/mockData";
import { recentActivity, startups } from "./data/workspaceData";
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

export function App() {
  const [session, setSession] = useState<User | null>(() => sessionStore.read());
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [detailTarget, setDetailTarget] = useState<ReferenceTarget | null>(null);

  if (!session) {
    return (
      <LoginScreen
        onLogin={(user) => {
          sessionStore.write(user);
          setSession(user);
        }}
      />
    );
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

function LoginScreen({ onLogin }: { onLogin: (user: User) => void }) {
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
    } catch {
      setError("Invalid credentials");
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
  const topFunded = useRows("/api/fundraising/top-funded-startups", token, startups as unknown as DataRow[]);
  const industries = useRows("/api/market/top-funded-industries", token, fallbackRows("market", "top-industries"));
  const growth = useRows("/api/market/funding-growth-over-time", token, fundingGrowth as unknown as DataRow[]);
  const confidence = useRows("/api/diligence/high-confidence", token, fallbackRows("diligence", "high-confidence"));

  const metricCards = [
    { label: "Insight Modules", value: String(reportModules.length), trend: "Market, funding, diligence, and exits", icon: ListChecks },
    { label: "Candidate Rows", value: String(topFunded.rows.length), trend: topFunded.live ? "Updated from current records" : "Sample records available", icon: Activity },
    { label: "High Confidence", value: String(confidence.rows.length), trend: confidence.live ? "Verified source coverage" : "Source coverage preview", icon: BadgeCheck },
    { label: "Protected Writes", value: "3+", trend: "Deal, source, milestone, CRUD", icon: Database },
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
            <strong>{topFunded.live ? "Updated" : "Preview"}</strong>
            <span>Signal status</span>
          </div>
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
          <LineChart data={chartDataFromRows(growth.rows, fundingGrowth)} />
        </Panel>
        <Panel title="Top Industries" status={industries.live}>
          <BarChart data={chartDataFromRows(industries.rows, topIndustries)} />
        </Panel>
        <Panel title="Startups To Review" wide status={topFunded.live}>
          <DataTable rows={topFunded.rows.slice(0, 7)} search="" onOpenReference={onOpenReference} />
        </Panel>
        <Panel title="Recent Activity">
          <div className="activity-feed">
            {recentActivity.map((item) => (
              <div key={`${item.company}-${item.action}`}>
                <strong>{item.company}</strong>
                <span>{item.action}</span>
                <small>{item.amount} / {item.time}</small>
              </div>
            ))}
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
  const chartData = chartDataFromRows(rowsState.rows, fallbackChart(module.id));
  const filteredRows = filterRows(rowsState.rows, search);
  const Icon = module.icon;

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
          {activeTab.chart === "line" && <LineChart data={chartData} />}
          {activeTab.chart === "bar" && <BarChart data={chartData} />}
          {activeTab.chart === "donut" && <DonutChart data={chartData} />}
          {activeTab.chart === "cards" && <InsightCards rows={rowsState.rows} onOpenReference={onOpenReference} />}
        </Panel>
        <Panel title="Data Status">
          <div className="health-card">
            <StatusPill live={rowsState.live} label={rowsState.live ? "Updated" : "Preview"} />
            <p>{rowsState.live ? rowsState.message || "Records loaded successfully." : "Showing preview records until live records are available."}</p>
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
  const [dealPayload, setDealPayload] = useState(JSON.stringify(sampleDealPayload, null, 2));
  const [sourceId, setSourceId] = useState("");
  const [credibility, setCredibility] = useState("4.5");
  const [verified, setVerified] = useState(true);
  const [milestoneId, setMilestoneId] = useState("");
  const [startupDeleteId, setStartupDeleteId] = useState("");
  const [resource, setResource] = useState("sources");
  const [recordId, setRecordId] = useState("");
  const [recordPayload, setRecordPayload] = useState('{\n  "source_name": "Managed Source",\n  "credibility_score": 4.2,\n  "verified_status": true\n}');
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const runAction = async (label: string, action: () => Promise<unknown>) => {
    setBusy(true);
    setStatus("");
    try {
      const result = await action();
      setStatus(`${label}: ${JSON.stringify(result)}`);
    } catch (error) {
      setStatus(`${label} failed: ${error instanceof Error ? error.message : "Request failed"}`);
    } finally {
      setBusy(false);
    }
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
          <div className="json-action">
            <textarea value={dealPayload} onChange={(event) => setDealPayload(event.target.value)} />
            <button
              className="primary-button"
              disabled={busy}
              onClick={() =>
                runAction("Deal execution", async () => {
                  const payload = JSON.parse(dealPayload) as unknown;
                  return mutateBackend("/api/admin/deal-execution", token, {
                    method: "POST",
                    body: JSON.stringify(payload),
                  });
                })
              }
            >
              <CircleDollarSign size={16} />
              Create full deal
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
          <div className="crud-grid">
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
            <textarea value={recordPayload} onChange={(event) => setRecordPayload(event.target.value)} />
            <div className="crud-actions">
              <button className="primary-button" disabled={busy} onClick={() => runAction("Create", () => mutateBackend(`/api/admin/${resource}`, token, { method: "POST", body: JSON.stringify(JSON.parse(recordPayload)) }))}>Create</button>
              <button className="secondary-button" disabled={busy || !recordId} onClick={() => runAction("Update", () => mutateBackend(`/api/admin/${resource}/${recordId}`, token, { method: "PUT", body: JSON.stringify(JSON.parse(recordPayload)) }))}>Update</button>
              <button className="secondary-button danger-text" disabled={busy || !recordId} onClick={() => runAction("Delete", () => mutateBackend(`/api/admin/${resource}/${recordId}`, token, { method: "DELETE" }))}>Delete</button>
            </div>
          </div>
        </Panel>
        {status && <div className="status-console">{status}</div>}
      </section>
    </div>
  );
}

function useRows(endpoint: string, token: string, fallback: DataRow[]): RowsState & { reload: () => void } {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<RowsState>({
    rows: fallback,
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
        rows: rows.length ? rows : fallback,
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

function Panel({ title, children, wide = false, status }: { title: string; children: ReactNode; wide?: boolean; status?: boolean }) {
  return (
    <section className={`panel ${wide ? "wide" : ""}`}>
      <div className="panel-heading">
        <h2>{title}</h2>
        {status !== undefined && <StatusPill live={status} label={status ? "Updated" : "Preview"} />}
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
