import { Building2, DollarSign, Briefcase, TrendingUp, Search } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const kpiData = [
  { label: 'Total Startups', value: '1,247', change: '+12%', icon: Building2 },
  { label: 'Total Funding Tracked', value: '$4.2B', change: '+8%', icon: DollarSign },
  { label: 'Active Funds', value: '23', change: '+2', icon: Briefcase },
  { label: 'Exits This Year', value: '47', change: '+15%', icon: TrendingUp },
];

const fundingTrend = [
  { month: 'Jan', amount: 280 },
  { month: 'Feb', amount: 320 },
  { month: 'Mar', amount: 380 },
  { month: 'Apr', amount: 340 },
  { month: 'May', amount: 420 },
  { month: 'Jun', amount: 380 },
];

const topSectors = [
  { sector: 'FinTech', count: 234, funding: '$1.2B' },
  { sector: 'AI/ML', count: 189, funding: '$980M' },
  { sector: 'HealthTech', count: 156, funding: '$750M' },
  { sector: 'SaaS', count: 145, funding: '$680M' },
  { sector: 'E-commerce', count: 98, funding: '$420M' },
];

const recentActivity = [
  { company: 'TechFlow AI', action: 'Series B raised', amount: '$45M', time: '2h ago' },
  { company: 'HealthLink', action: 'New investment', amount: '$12M', time: '5h ago' },
  { company: 'PaySwift', action: 'Exit (Acquired)', amount: '$250M', time: '1d ago' },
  { company: 'DataNest', action: 'Series A raised', amount: '$18M', time: '2d ago' },
];

const diligenceQueue = [
  { label: 'High-confidence sources', value: '214', detail: 'credibility score >= 85' },
  { label: 'Founder repeat signals', value: '38', detail: 'founders linked to 2+ startups' },
  { label: 'Funding anomalies', value: '9', detail: 'rounds needing verification' },
];

export default function Dashboard() {
  return (
    <div className="p-8 space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6">
        {kpiData.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div
              key={index}
              className="bg-card border border-border rounded-lg p-6 hover:shadow-sm transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-accent rounded-lg">
                  <Icon size={20} className="text-accent-foreground" />
                </div>
                <span className="text-xs text-green-600">{kpi.change}</span>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground">{kpi.label}</p>
                <h3 className="text-2xl">{kpi.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Quick Scout */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="mb-4">Quick Scout</h3>
          <div className="relative mb-4">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search for startups, founders, sectors..."
              className="w-full pl-10 pr-4 py-2.5 bg-input-background rounded-md outline-none"
            />
          </div>
          <div className="space-y-2">
            <button className="w-full text-left px-3 py-2 hover:bg-accent rounded-md transition-colors text-sm">
              Hot Seed-stage AI startups
            </button>
            <button className="w-full text-left px-3 py-2 hover:bg-accent rounded-md transition-colors text-sm">
              Series A in FinTech (last 30 days)
            </button>
            <button className="w-full text-left px-3 py-2 hover:bg-accent rounded-md transition-colors text-sm">
              European startups &gt; $10M funding
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start justify-between py-2 border-b border-border last:border-0">
                <div className="flex-1">
                  <p className="text-sm">{activity.company}</p>
                  <p className="text-xs text-muted-foreground">{activity.action}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">{activity.amount}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Funding Trend Chart */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="mb-6">Funding Trend (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={fundingTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                }}
              />
              <Line type="monotone" dataKey="amount" stroke="var(--color-chart-1)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Sectors */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="mb-4">Top Sectors</h3>
          <div className="space-y-3">
            {topSectors.map((sector, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm">{sector.sector}</p>
                  <p className="text-xs text-muted-foreground">{sector.count} startups</p>
                </div>
                <p className="text-sm">{sector.funding}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3>Due Diligence Queue</h3>
          <button className="text-sm text-muted-foreground hover:text-foreground">Open sources</button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {diligenceQueue.map((item) => (
            <div key={item.label} className="p-4 bg-accent rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">{item.label}</p>
              <div className="flex items-end justify-between gap-3">
                <p className="text-2xl">{item.value}</p>
                <p className="text-xs text-muted-foreground text-right">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
