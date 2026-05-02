import { useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Database,
  Download,
  Edit,
  FileText,
  GitCompare,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Network,
  PieChart,
  Plus,
  Radar,
  Search,
  ShieldCheck,
  Star,
  Target,
  Trash2,
  TrendingUp,
  User,
  UserRound,
  X,
} from "lucide-react";
import { login, sessionStore } from "./api/client";
import { dashboardMetrics, fundingGrowth, pages, topIndustries } from "./data/mockData";
import type { AppPage, FeatureTab, Role, User as SessionUser } from "./types";

type Screen =
  | "dashboard"
  | "startups"
  | "market"
  | "deal-sourcing"
  | "diligence"
  | "fundraising"
  | "benchmarking"
  | "networking"
  | "portfolio"
  | "exits"
  | "admin";

type Startup = {
  id: number;
  name: string;
  category: string;
  stage: string;
  funding: string;
  country: string;
  founded: number;
  status: "Active" | "Exited";
  score: number;
  founder: string;
  source: string;
  milestones: number;
  lastRound: string;
};

const startups: Startup[] = [
  { id: 1, name: "TechFlow AI", category: "AI/ML", stage: "Series B", funding: "$67M", country: "United States", founded: 2019, status: "Active", score: 94, founder: "Ex-Google ML lead", source: "Crunchbase", milestones: 7, lastRound: "2026-02-12" },
  { id: 2, name: "HealthLink", category: "HealthTech", stage: "Series A", funding: "$28M", country: "United States", founded: 2020, status: "Active", score: 88, founder: "Stanford PhD team", source: "SEC filing", milestones: 5, lastRound: "2026-01-28" },
  { id: 3, name: "PaySwift", category: "FinTech", stage: "Acquired", funding: "$250M", country: "United States", founded: 2018, status: "Exited", score: 97, founder: "Ex-Goldman Sachs", source: "Acquisition filing", milestones: 9, lastRound: "2026-03-18" },
  { id: 4, name: "DataNest", category: "SaaS", stage: "Series A", funding: "$18M", country: "United States", founded: 2021, status: "Active", score: 81, founder: "Repeat SaaS founder", source: "Founder interview", milestones: 4, lastRound: "2025-11-09" },
  { id: 5, name: "GreenEnergy Co", category: "Climate", stage: "Seed", funding: "$5M", country: "Canada", founded: 2022, status: "Active", score: 76, founder: "Energy researcher", source: "Grant registry", milestones: 3, lastRound: "2025-10-14" },
  { id: 6, name: "FoodTech Inc", category: "FoodTech", stage: "Series B", funding: "$45M", country: "United Kingdom", founded: 2019, status: "Active", score: 84, founder: "Former marketplace GM", source: "Press release", milestones: 6, lastRound: "2025-08-22" },
  { id: 7, name: "EduPlatform", category: "EdTech", stage: "Series A", funding: "$22M", country: "India", founded: 2020, status: "Active", score: 79, founder: "District operator", source: "Investor update", milestones: 4, lastRound: "2025-12-03" },
  { id: 8, name: "MobilityHub", category: "Mobility", stage: "Series C", funding: "$120M", country: "Germany", founded: 2017, status: "Active", score: 91, founder: "Automotive executive", source: "Regulatory filing", milestones: 8, lastRound: "2026-04-03" },
  { id: 9, name: "Northstar AI", category: "AI/ML", stage: "Series A", funding: "$18.4M", country: "United States", founded: 2021, status: "Active", score: 94, founder: "MIT, Google", source: "Crunchbase", milestones: 6, lastRound: "2025-03-11" },
  { id: 10, name: "LedgerGrid", category: "FinTech", stage: "Series A", funding: "$22M", country: "India", founded: 2020, status: "Active", score: 87, founder: "Ex-Stripe", source: "SEC filing", milestones: 5, lastRound: "2025-01-18" },
];

const moduleMap: Record<Exclude<Screen, "dashboard" | "startups" | "admin">, string> = {
  market: "market",
  "deal-sourcing": "deal-sourcing",
  diligence: "diligence",
  fundraising: "fundraising",
  benchmarking: "benchmarking",
  networking: "networking",
  portfolio: "portfolio",
  exits: "exits",
};

export function App() {
  const [session, setSession] = useState<SessionUser | null>(() => sessionStore.read());
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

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
    { id: "dashboard" as Screen, label: "Dashboard", icon: LayoutDashboard },
    { id: "startups" as Screen, label: "Startups", icon: Building2 },
    { id: "market" as Screen, label: "Market Intelligence", icon: BarChart3 },
    { id: "deal-sourcing" as Screen, label: "Deal Sourcing", icon: Target },
    { id: "diligence" as Screen, label: "Due Diligence", icon: ShieldCheck },
    { id: "fundraising" as Screen, label: "Fundraising", icon: TrendingUp },
    { id: "benchmarking" as Screen, label: "Benchmarking", icon: Radar },
    { id: "networking" as Screen, label: "Networking", icon: Network },
    { id: "portfolio" as Screen, label: "Portfolio", icon: Briefcase },
    { id: "exits" as Screen, label: "Exits & M&A", icon: PieChart },
    { id: "admin" as Screen, label: "Data Management", icon: Database },
  ].filter((item) => session.role === "admin" || item.id !== "admin");

  const renderScreen = () => {
    if (screen === "admin" && session.role !== "admin") return <Dashboard onNavigate={setScreen} />;
    if (screen === "dashboard") return <Dashboard onNavigate={setScreen} />;
    if (screen === "startups") return <StartupExplorer globalSearch={globalSearch} />;
    if (screen === "admin") return <AdminWorkspace />;
    return <ModuleWorkspace pageId={moduleMap[screen]} />;
  };

  return (
    <div className="workspace-shell">
      <aside className={`side-rail ${sidebarCollapsed ? "collapsed" : ""}`}>
        <div className="rail-top">
          {!sidebarCollapsed && (
            <div className="product-lockup">
              <div className="logo-tile">S</div>
              <div>
                <strong>SIDS</strong>
                <span>{session.role}</span>
              </div>
            </div>
          )}
          <button className="icon-control" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} aria-label="Toggle sidebar">
            <Menu size={19} />
          </button>
        </div>
        <nav className="rail-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={screen === item.id ? "active" : ""} onClick={() => setScreen(item.id)} title={item.label}>
                <Icon size={19} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      <section className="workspace-main">
        <header className="app-topbar">
          <div className="global-search">
            <Search size={17} />
            <input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search startups, founders, funds, deals..." />
          </div>
          <div className="topbar-actions">
            <button className="icon-control" title="Export">
              <Download size={19} />
            </button>
            <button className="icon-control notification-dot" title="Notifications">
              <Bell size={19} />
            </button>
            <div className="user-chip">
              <User size={18} />
              <div>
                <span>{session.username}</span>
                <small>{session.role}</small>
              </div>
            </div>
            <button
              className="icon-control"
              title="Sign out"
              onClick={() => {
                sessionStore.clear();
                setSession(null);
                setScreen("dashboard");
              }}
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>
        <main className="screen-host">{renderScreen()}</main>
      </section>
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: (user: SessionUser) => void }) {
  const [username, setUsername] = useState("mohib");
  const [password, setPassword] = useState("12345");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setError("");
      onLogin(await login(username, password));
    } catch {
      setError("Invalid demo credentials");
    }
  }

  const quickRole = async (nextUsername: string, nextPassword: string) => {
    setUsername(nextUsername);
    setPassword(nextPassword);
    onLogin(await login(nextUsername, nextPassword));
  };

  return (
    <main className="login-layout">
      <section className="login-copy-panel">
        <div className="product-lockup">
          <div className="logo-tile">S</div>
          <div>
            <strong>SIDS</strong>
            <span>VC due diligence workspace</span>
          </div>
        </div>
        <div className="login-headline">
          <span>Internal investment platform</span>
          <h1>Scout, verify, and manage startups from structured data.</h1>
        </div>
        <div className="login-pills">
          <span>No raw SQL in UI</span>
          <span>Role-based access</span>
          <span>Backend-approved reports</span>
        </div>
      </section>
      <section className="login-form-panel">
        <form onSubmit={submit} className="login-card-v2">
          <LockKeyhole size={22} />
          <h2>Sign in</h2>
          <label>
            Username
            <input value={username} onChange={(event) => setUsername(event.target.value)} />
          </label>
          <label>
            Password
            <input value={password} type="password" onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-action">Sign in</button>
          <div className="role-shortcuts">
            <button type="button" onClick={() => quickRole("mohib", "12345")}>
              <UserRound size={17} />
              <span>Admin</span>
              <small>mohib / 12345</small>
            </button>
            <button type="button" onClick={() => quickRole("momin", "54321")}>
              <UserRound size={17} />
              <span>Analyst</span>
              <small>momin / 54321</small>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

function Dashboard({ onNavigate }: { onNavigate: (screen: Screen) => void }) {
  const recentActivity = [
    { company: "TechFlow AI", action: "Series B raised", amount: "$45M", time: "2h" },
    { company: "HealthLink", action: "New investment", amount: "$12M", time: "5h" },
    { company: "PaySwift", action: "Acquired", amount: "$250M", time: "1d" },
    { company: "DataNest", action: "Series A raised", amount: "$18M", time: "2d" },
  ];

  return (
    <div className="dashboard-screen">
      <section className="kpi-grid">
        {dashboardMetrics.slice(0, 4).map((metric) => {
          const Icon = metric.icon;
          return (
            <button key={metric.label} className="kpi-card">
              <div>
                <Icon size={20} />
                <span>{metric.trend}</span>
              </div>
              <p>{metric.label}</p>
              <strong>{metric.value}</strong>
            </button>
          );
        })}
      </section>

      <section className="dashboard-layout">
        <div className="panel">
          <div className="panel-title">
            <h2>Quick Scout</h2>
            <button onClick={() => onNavigate("startups")}>Open startups</button>
          </div>
          <div className="scout-search">
            <Search size={16} />
            <input placeholder="Search startups, founders, sectors..." />
          </div>
          <div className="query-list">
            {["Hot seed-stage AI startups", "Series A in FinTech", "European startups > $10M", "High confidence founder signals"].map((query) => (
              <button key={query} onClick={() => onNavigate(query.includes("founder") ? "diligence" : "startups")}>{query}</button>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-title">
            <h2>Recent Activity</h2>
            <button>Export</button>
          </div>
          <div className="activity-list">
            {recentActivity.map((item) => (
              <div key={`${item.company}-${item.action}`}>
                <div>
                  <strong>{item.company}</strong>
                  <span>{item.action}</span>
                </div>
                <div>
                  <strong>{item.amount}</strong>
                  <span>{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel span-2">
          <div className="panel-title">
            <h2>Startups to Review</h2>
            <button onClick={() => onNavigate("deal-sourcing")}>Find more</button>
          </div>
          <StartupTable rows={startups.slice(0, 6)} compact />
        </div>

        <MiniChart title="Funding Trend" data={fundingGrowth.map((item) => ({ label: item.label, value: item.value }))} />
        <MiniChart title="Top Sectors" data={topIndustries.map((item) => ({ label: item.label, value: item.value }))} />
      </section>
    </div>
  );
}

function StartupExplorer({ globalSearch }: { globalSearch: string }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [stage, setStage] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(startups[0].id);
  const selected = startups.find((startup) => startup.id === selectedId);

  const filtered = useMemo(() => {
    const searchText = `${globalSearch} ${query}`.trim().toLowerCase();
    return startups.filter((startup) => {
      const matchesSearch = !searchText || [startup.name, startup.category, startup.country, startup.founder].join(" ").toLowerCase().includes(searchText);
      const matchesCategory = !category || startup.category === category;
      const matchesStage = !stage || startup.stage === stage;
      return matchesSearch && matchesCategory && matchesStage;
    });
  }, [category, globalSearch, query, stage]);

  return (
    <div className="explorer-layout">
      <aside className="filter-rail">
        <div className="rail-section-title">
          <h3>Filters</h3>
          <button onClick={() => { setCategory(""); setStage(""); setQuery(""); }}>Clear</button>
        </div>
        <label>
          Industry
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All industries</option>
            {[...new Set(startups.map((startup) => startup.category))].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Stage
          <select value={stage} onChange={(event) => setStage(event.target.value)}>
            <option value="">All stages</option>
            {[...new Set(startups.map((startup) => startup.stage))].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Funding Range
          <div className="split-inputs">
            <input placeholder="Min" />
            <input placeholder="Max" />
          </div>
        </label>
        <div className="checkbox-stack">
          {["United States", "India", "United Kingdom", "Germany"].map((country) => (
            <label key={country}>
              <input type="checkbox" />
              {country}
            </label>
          ))}
        </div>
      </aside>

      <section className="table-workspace">
        <div className="workspace-toolbar">
          <div>
            <h2>Startups</h2>
            <span>{filtered.length} of {startups.length} companies</span>
          </div>
          <div className="toolbar-actions">
            <div className="local-search">
              <Search size={16} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search startups..." />
            </div>
            <button className="primary-action small">
              <Plus size={16} />
              Watchlist
            </button>
          </div>
        </div>
        <StartupTable rows={filtered} onSelect={setSelectedId} selectedId={selectedId} />
      </section>

      {selected && <StartupDrawer startup={selected} onClose={() => setSelectedId(null)} />}
    </div>
  );
}

function StartupTable({ rows, selectedId, onSelect, compact = false }: { rows: Startup[]; selectedId?: number | null; onSelect?: (id: number) => void; compact?: boolean }) {
  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            <th>Startup</th>
            <th>Category</th>
            <th>Stage</th>
            <th>Funding</th>
            {!compact && <th>Country</th>}
            <th>Score</th>
            {!compact && <th>Status</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((startup) => (
            <tr key={startup.id} className={selectedId === startup.id ? "selected" : ""} onClick={() => onSelect?.(startup.id)}>
              <td>
                <strong>{startup.name}</strong>
                {!compact && <span>{startup.founder}</span>}
              </td>
              <td>{startup.category}</td>
              <td><span className="badge neutral">{startup.stage}</span></td>
              <td>{startup.funding}</td>
              {!compact && <td>{startup.country}</td>}
              <td><span className="badge blue">{startup.score}</span></td>
              {!compact && <td><span className={`badge ${startup.status === "Active" ? "green" : "neutral"}`}>{startup.status}</span></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StartupDrawer({ startup, onClose }: { startup: Startup; onClose: () => void }) {
  return (
    <aside className="detail-drawer">
      <div className="drawer-title">
        <div>
          <h2>{startup.name}</h2>
          <span>{startup.category}</span>
        </div>
        <button className="icon-control" onClick={onClose}><X size={18} /></button>
      </div>
      <div className="drawer-stats">
        {[
          ["Stage", startup.stage],
          ["Funding", startup.funding],
          ["Source", startup.source],
          ["Score", `${startup.score}/100`],
          ["Milestones", startup.milestones],
          ["Founded", startup.founded],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="drawer-block">
        <UserRound size={18} />
        <div>
          <span>Founder Signal</span>
          <p>{startup.founder}</p>
        </div>
      </div>
      <div className="drawer-block">
        <ShieldCheck size={18} />
        <div>
          <span>Due Diligence</span>
          <p>Verified funding history, founder background, milestones, and source credibility.</p>
        </div>
      </div>
      <div className="drawer-actions">
        <button className="primary-action"><Plus size={16} /> Add to Shortlist</button>
        <button><GitCompare size={16} /> Compare</button>
      </div>
    </aside>
  );
}

function ModuleWorkspace({ pageId }: { pageId: string }) {
  const page = pages.find((item) => item.id === pageId) as AppPage;
  const [activeTabId, setActiveTabId] = useState(page.tabs[0]?.id ?? "");
  const activeTab = page.tabs.find((tab) => tab.id === activeTabId) ?? page.tabs[0];

  if (page.id === "deal-sourcing") return <DealSourcingWorkspace page={page} activeTab={activeTab} setActiveTabId={setActiveTabId} />;

  return (
    <div className="module-screen">
      <ModuleHeader page={page} />
      <TabStrip tabs={page.tabs} activeTab={activeTab} onChange={setActiveTabId} />
      <section className="module-grid">
        <div className="panel">
          <div className="panel-title">
            <h2>{activeTab.label}</h2>
            <button>{activeTab.endpoint}</button>
          </div>
          <MiniChart title="" data={activeTab.rows.slice(0, 5).map((row, index) => ({ label: String(Object.values(row)[0]).slice(0, 12), value: Number(String(Object.values(row)[1]).replace(/[^0-9]/g, "")) || (index + 1) * 14 }))} embedded />
        </div>
        <div className="panel">
          <div className="panel-title">
            <h2>Summary</h2>
            <button>Export</button>
          </div>
          <div className="compact-cards">
            {activeTab.rows.slice(0, 4).map((row, index) => (
              <div key={index}>
                <strong>{Object.values(row)[0]}</strong>
                <span>{Object.values(row).slice(1, 3).join(" / ")}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel span-2">
          <div className="panel-title">
            <h2>Records</h2>
            <button>Open report</button>
          </div>
          <GenericTable tab={activeTab} />
        </div>
      </section>
    </div>
  );
}

function DealSourcingWorkspace({ page, activeTab, setActiveTabId }: { page: AppPage; activeTab: FeatureTab; setActiveTabId: (id: string) => void }) {
  return (
    <div className="explorer-layout">
      <aside className="filter-rail wide">
        <div className="rail-section-title">
          <h3>Approved Search</h3>
          <ShieldCheck size={17} />
        </div>
        {["Round Type", "Funding Range", "Sector", "Country", "Founder Signal"].map((filter) => (
          <label key={filter}>
            {filter}
            <select>
              <option>Any {filter}</option>
              <option>Priority</option>
            </select>
          </label>
        ))}
        <button className="primary-action">Run Search</button>
        <div className="saved-actions">
          {["Seed startups with credible sources", "Series A FinTech candidates", "Founder background screen"].map((item) => (
            <button key={item}>{item}</button>
          ))}
        </div>
      </aside>
      <section className="module-screen embedded-screen">
        <ModuleHeader page={page} />
        <TabStrip tabs={page.tabs} activeTab={activeTab} onChange={setActiveTabId} />
        <div className="candidate-list">
          {startups.slice(0, 5).map((startup) => (
            <article key={startup.id} className="candidate-card">
              <div>
                <h3>{startup.name}</h3>
                <span>{startup.category} / {startup.stage} / {startup.funding}</span>
              </div>
              <strong>{startup.score}</strong>
              <p>{startup.founder}</p>
              <div>
                <button className="primary-action small">Shortlist</button>
                <button>Compare</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function ModuleHeader({ page }: { page: AppPage }) {
  const Icon = page.icon;
  return (
    <div className="module-header">
      <div>
        <Icon size={22} />
        <h1>{page.title}</h1>
      </div>
      <div className="module-actions">
        <select>
          <option>All Countries</option>
          <option>United States</option>
          <option>India</option>
        </select>
        <select>
          <option>Jan 1, 2010 - May 1, 2025</option>
          <option>Last 12 months</option>
        </select>
        <button><Download size={16} /> Export</button>
      </div>
    </div>
  );
}

function TabStrip({ tabs, activeTab, onChange }: { tabs: FeatureTab[]; activeTab: FeatureTab; onChange: (id: string) => void }) {
  return (
    <div className="tab-strip">
      {tabs.map((tab) => (
        <button key={tab.id} className={activeTab.id === tab.id ? "active" : ""} onClick={() => onChange(tab.id)}>{tab.label}</button>
      ))}
    </div>
  );
}

function GenericTable({ tab }: { tab: FeatureTab }) {
  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            {tab.columns.map((column) => <th key={column}>{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {tab.rows.map((row, index) => (
            <tr key={index}>
              {tab.columns.map((column) => <td key={column}>{row[column]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MiniChart({ title, data, embedded = false }: { title: string; data: { label: string; value: number }[]; embedded?: boolean }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  return (
    <div className={`mini-chart ${embedded ? "embedded" : "panel"}`}>
      {title && <div className="panel-title"><h2>{title}</h2></div>}
      <div className="mini-bars">
        {data.map((item) => (
          <div key={item.label}>
            <span>{item.label}</span>
            <div><i style={{ width: `${(item.value / max) * 100}%` }} /></div>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminWorkspace() {
  const [active, setActive] = useState("Startups");
  const tabs = ["Startups", "Founders", "Funds", "Funding Rounds", "Investments", "Milestones", "Sources", "Users"];
  return (
    <div className="module-screen">
      <div className="module-header">
        <div>
          <Database size={22} />
          <h1>Data Management</h1>
        </div>
        <div className="module-actions">
          <button><Plus size={16} /> Add Record</button>
        </div>
      </div>
      <div className="tab-strip">
        {tabs.map((tab) => <button key={tab} className={active === tab ? "active" : ""} onClick={() => setActive(tab)}>{tab}</button>)}
      </div>
      <div className="panel">
        <div className="panel-title">
          <h2>{active}</h2>
          <button>POST /api/admin/{active.toLowerCase().replaceAll(" ", "-")}</button>
        </div>
        <div className="table-card">
          <table>
            <thead>
              <tr><th>Name</th><th>Primary Field</th><th>Source</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {startups.slice(0, 5).map((startup) => (
                <tr key={startup.id}>
                  <td>{startup.name}</td>
                  <td>{startup.category}</td>
                  <td>{startup.source}</td>
                  <td><span className="badge green">Ready</span></td>
                  <td className="row-actions"><Edit size={16} /><Trash2 size={16} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
