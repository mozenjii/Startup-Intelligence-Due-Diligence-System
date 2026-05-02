import { useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CircleDollarSign,
  Lock,
  Rocket,
  Shield,
  Sparkles,
} from "lucide-react";
import { login, sessionStore } from "./api/client";
import { dashboardMetrics, fundingGrowth, geography, pages, quickActions, topIndustries } from "./data/mockData";
import { BarChart, DonutChart, LineChart } from "./components/charts";
import { FilterRow, Header, MetricCard, TabPanel } from "./components/common";
import type { AppPage, User } from "./types";

export function App() {
  const [user, setUser] = useState<User | null>(() => sessionStore.read());
  const visiblePages = useMemo(() => pages.filter((page) => !page.adminOnly || user?.role === "admin"), [user]);
  const [activePageId, setActivePageId] = useState("dashboard");
  const activePage = visiblePages.find((page) => page.id === activePageId) ?? visiblePages[0];

  if (!user) {
    return (
      <LoginPage
        onLogin={(nextUser) => {
          sessionStore.write(nextUser);
          setUser(nextUser);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <strong>SIDS</strong>
            <span>Startup Intelligence</span>
          </div>
        </div>
        <nav>
          {visiblePages.map((page) => {
            const Icon = page.icon;
            return (
              <button key={page.id} className={activePage.id === page.id ? "active" : ""} onClick={() => setActivePageId(page.id)}>
                <Icon size={18} />
                {page.navLabel}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <Shield size={18} />
          <span>Role gated cockpit</span>
        </div>
      </aside>

      <main className="main">
        <Header
          title={activePage.title}
          breadcrumb={activePage.breadcrumb}
          user={user}
          onLogout={() => {
            sessionStore.clear();
            setUser(null);
            setActivePageId("dashboard");
          }}
        />
        {activePage.id === "dashboard" ? <DashboardPage onNavigate={setActivePageId} /> : <FeaturePage page={activePage} />}
      </main>
    </div>
  );
}

type LoginPageProps = {
  onLogin: (user: User) => void;
};

function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState("mohib");
  const [password, setPassword] = useState("12345");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const nextUser = await login(username, password);
      onLogin(nextUser);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="login-screen">
      <section className="login-visual">
        <div className="login-logo">
          <div className="brand-mark">S</div>
          <div>
            <strong>SIDS</strong>
            <span>Startup Intelligence & Due-Diligence System</span>
          </div>
        </div>
        <div className="analytics-art" aria-hidden="true">
          <div className="signal-card main-signal">
            <CircleDollarSign size={22} />
            <strong>$184.2B</strong>
            <span>Funding tracked</span>
          </div>
          <div className="signal-card second-signal">
            <BadgeCheck size={21} />
            <strong>7,906</strong>
            <span>Verified startups</span>
          </div>
          <div className="signal-card third-signal">
            <Building2 size={21} />
            <strong>3,418</strong>
            <span>Active funds</span>
          </div>
          <svg viewBox="0 0 520 320" className="login-chart">
            <polyline points="20,260 95,210 170,228 245,142 320,164 395,86 500,116" fill="none" stroke="#8fb7ff" strokeWidth="5" strokeLinecap="round" />
            <path d="M20 260L95 210L170 228L245 142L320 164L395 86L500 116V320H20Z" fill="rgba(79, 132, 255, 0.16)" />
          </svg>
        </div>
        <div>
          <p className="eyebrow">VC analyst cockpit</p>
          <h1>Find, screen, benchmark, and track startups from one operating surface.</h1>
          <p className="login-copy">Clean workflows for market intelligence, deal sourcing, diligence, portfolio exposure, exits, and admin data operations.</p>
        </div>
      </section>

      <section className="login-card" aria-label="Login">
        <div>
          <Lock size={22} />
          <h2>Sign in</h2>
          <p>Use `mohib / 12345` for admin or `momin / 54321` for analyst.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <label>
            Username
            <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
          </label>
          <label>
            Password
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" disabled={isLoading}>
            {isLoading ? "Signing in" : "Login"}
            <ArrowRight size={17} />
          </button>
        </form>
      </section>
    </main>
  );
}

type DashboardPageProps = {
  onNavigate: (pageId: string) => void;
};

function DashboardPage({ onNavigate }: DashboardPageProps) {
  return (
    <div className="page-stack">
      <section className="hero-strip">
        <div>
          <p className="eyebrow">Startup Intelligence & Due-Diligence System</p>
          <h2>Market snapshot for venture teams</h2>
          <p>Funding growth, active funds, source confidence, candidate discovery, portfolio exposure, and exits in one cockpit.</p>
        </div>
        <div className="hero-status">
          <Sparkles size={18} />
          <span>Mock data mode</span>
          <strong>API paths mapped</strong>
        </div>
      </section>

      <section className="metric-grid">
        {dashboardMetrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="chart-panel wide">
          <div className="section-heading">
            <div>
              <span>/api/market/funding-growth</span>
              <h2>Funding Growth Over Time</h2>
            </div>
          </div>
          <LineChart data={fundingGrowth} />
        </div>
        <div className="chart-panel">
          <div className="section-heading">
            <div>
              <span>/api/market/top-funded-industries</span>
              <h2>Top Funded Industries</h2>
            </div>
          </div>
          <BarChart data={topIndustries} />
        </div>
        <div className="chart-panel">
          <div className="section-heading">
            <div>
              <span>/api/market/geographic-funding</span>
              <h2>Geographic Funding Distribution</h2>
            </div>
          </div>
          <DonutChart data={geography} />
        </div>
      </section>

      <section className="quick-actions">
        {quickActions.map((action) => (
          <button key={action} onClick={() => onNavigate(action.includes("Market") ? "market" : action.includes("Candidates") ? "deal-sourcing" : action.includes("Confidence") ? "diligence" : action.includes("Portfolio") ? "portfolio" : action.includes("Exits") ? "exits" : "dashboard")}>
            <Rocket size={16} />
            {action}
          </button>
        ))}
      </section>
    </div>
  );
}

type FeaturePageProps = {
  page: AppPage;
};

function FeaturePage({ page }: FeaturePageProps) {
  const [activeTabId, setActiveTabId] = useState(page.tabs[0]?.id ?? "");
  const activeTab = page.tabs.find((tab) => tab.id === activeTabId) ?? page.tabs[0];

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p className="eyebrow">{page.breadcrumb}</p>
          <h2>{page.title}</h2>
          <p>{page.description}</p>
        </div>
      </section>

      <FilterRow filters={activeTab?.filters} />

      <div className="tabs" role="tablist" aria-label={`${page.title} tabs`}>
        {page.tabs.map((tab) => (
          <button key={tab.id} role="tab" aria-selected={activeTab.id === tab.id} className={activeTab.id === tab.id ? "active" : ""} onClick={() => setActiveTabId(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      <p className="tab-description">{activeTab.description}</p>
      <TabPanel tab={activeTab} pageId={page.id} />
    </div>
  );
}
