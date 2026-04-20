import { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Search,
  Briefcase,
  TrendingUp,
  Database,
  FileText,
  Star,
  Bell,
  Download,
  LogOut,
  Menu,
  User
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import StartupExplorer from './components/StartupExplorer';
import DealSourcing from './components/DealSourcing';
import Portfolio from './components/Portfolio';
import Exits from './components/Exits';
import DataManagement from './components/DataManagement';
import Reports from './components/Reports';
import Watchlist from './components/Watchlist';
import Login from './components/Login';

type Screen = 'dashboard' | 'startups' | 'deal-sourcing' | 'watchlist' | 'portfolio' | 'exits' | 'data-management' | 'reports';
type Role = 'Analyst' | 'Admin';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [session, setSession] = useState<{ role: Role; username: string } | null>(null);

  const navItems = [
    { id: 'dashboard' as Screen, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'startups' as Screen, label: 'Startups', icon: Building2 },
    { id: 'deal-sourcing' as Screen, label: 'Deal Sourcing', icon: Search },
    { id: 'watchlist' as Screen, label: 'Watchlist', icon: Star },
    { id: 'portfolio' as Screen, label: 'Portfolio', icon: Briefcase },
    { id: 'exits' as Screen, label: 'Exits', icon: TrendingUp },
    { id: 'data-management' as Screen, label: 'Data Management', icon: Database },
    { id: 'reports' as Screen, label: 'Reports', icon: FileText },
  ].filter((item) => session?.role === 'Admin' || item.id !== 'data-management');

  const renderScreen = () => {
    if (currentScreen === 'data-management' && session?.role !== 'Admin') {
      return <Dashboard />;
    }

    switch (currentScreen) {
      case 'dashboard':
        return <Dashboard />;
      case 'startups':
        return <StartupExplorer />;
      case 'deal-sourcing':
        return <DealSourcing />;
      case 'watchlist':
        return <Watchlist />;
      case 'portfolio':
        return <Portfolio />;
      case 'exits':
        return <Exits />;
      case 'data-management':
        return <DataManagement />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  if (!session) {
    return <Login onLogin={(role, username) => setSession({ role, username })} />;
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`bg-sidebar border-r border-sidebar-border transition-all duration-300 ${
          sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-sidebar-border">
          {!sidebarCollapsed && (
            <div>
              <h1 className="text-sidebar-foreground">VC Platform</h1>
              <p className="text-xs text-muted-foreground">{session.role}</p>
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 hover:bg-sidebar-accent rounded-md text-sidebar-foreground"
          >
            <Menu size={20} />
          </button>
        </div>
        <nav className="p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentScreen(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md mb-1 transition-colors ${
                  isActive
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                }`}
              >
                <Icon size={20} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <Search size={18} className="text-muted-foreground" />
            <input
              type="text"
              placeholder="Search startups, investors, deals..."
              className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-accent rounded-md transition-colors">
              <Download size={20} className="text-foreground" />
            </button>
            <button className="p-2 hover:bg-accent rounded-md transition-colors relative">
              <Bell size={20} className="text-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <button className="p-2 hover:bg-accent rounded-md transition-colors">
              <User size={20} className="text-foreground" />
            </button>
            <div className="hidden md:block text-right">
              <p className="text-sm">{session.username}</p>
              <p className="text-xs text-muted-foreground">{session.role}</p>
            </div>
            <button
              onClick={() => {
                setSession(null);
                setCurrentScreen('dashboard');
              }}
              className="p-2 hover:bg-accent rounded-md transition-colors"
              title="Sign out"
            >
              <LogOut size={20} className="text-foreground" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">
          {renderScreen()}
        </main>
      </div>
    </div>
  );
}
