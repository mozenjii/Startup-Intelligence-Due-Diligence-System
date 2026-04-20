import { FileText, Download, Calendar, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const reports = [
  {
    title: 'Funding Trends Analysis',
    description: 'Quarterly funding analysis across all sectors and stages',
    lastRun: '2026-04-15',
    type: 'Trend Analysis',
  },
  {
    title: 'Sector Performance Ranking',
    description: 'ROI and growth metrics by industry sector',
    lastRun: '2026-04-10',
    type: 'Performance',
  },
  {
    title: 'Geographic Distribution',
    description: 'Investment allocation and returns by region',
    lastRun: '2026-04-08',
    type: 'Geographic',
  },
  {
    title: 'Fund Exposure Report',
    description: 'Portfolio concentration and risk assessment',
    lastRun: '2026-04-05',
    type: 'Risk Analysis',
  },
  {
    title: 'Exit Performance Summary',
    description: 'Historical exit multiples and timelines',
    lastRun: '2026-04-01',
    type: 'Exit Analysis',
  },
  {
    title: 'Deal Flow Velocity',
    description: 'Monthly deal pipeline and conversion metrics',
    lastRun: '2026-03-28',
    type: 'Pipeline',
  },
];

const sampleChartData = [
  { sector: 'AI/ML', investments: 45, avgReturn: 2.8 },
  { sector: 'FinTech', investments: 38, avgReturn: 2.3 },
  { sector: 'HealthTech', investments: 32, avgReturn: 2.1 },
  { sector: 'SaaS', investments: 28, avgReturn: 1.9 },
  { sector: 'CleanTech', investments: 22, avgReturn: 1.7 },
];

export default function Reports() {
  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="mb-2">Reports & Analytics</h2>
          <p className="text-sm text-muted-foreground">
            Run approved analytical reports backed by controlled DQL queries
          </p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md flex items-center gap-2">
          <FileText size={16} />
          Request Report Preset
        </button>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-3 gap-6">
        {reports.map((report, index) => (
          <div
            key={index}
            className="bg-card border border-border rounded-lg p-6 hover:shadow-sm transition-shadow cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="p-2.5 bg-accent rounded-lg">
                <BarChart3 size={20} className="text-accent-foreground" />
              </div>
              <span className="px-2 py-1 bg-accent text-xs rounded-md">{report.type}</span>
            </div>

            <h3 className="mb-2">{report.title}</h3>
            <p className="text-sm text-muted-foreground mb-4">{report.description}</p>

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar size={14} />
                <span>Last run: {report.lastRun}</span>
              </div>
              <button className="p-1.5 hover:bg-accent rounded-md transition-colors" title="Export report">
                <Download size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Sample Report Detail */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="mb-1">Sector Performance Ranking</h3>
            <p className="text-sm text-muted-foreground">
              Investment count and average returns by sector
            </p>
          </div>
          <div className="flex gap-2">
            <select className="px-3 py-2 bg-input-background rounded-md outline-none text-sm">
              <option>Last 12 months</option>
              <option>Last 6 months</option>
              <option>All time</option>
            </select>
            <button className="px-4 py-2 border border-border rounded-md flex items-center gap-2 hover:bg-accent transition-colors">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={sampleChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="sector" stroke="var(--color-muted-foreground)" />
            <YAxis stroke="var(--color-muted-foreground)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
              }}
            />
            <Bar dataKey="investments" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-6">
          <h4 className="mb-4">Detailed Metrics</h4>
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 text-sm text-muted-foreground">Sector</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Total Investments</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Avg Return Multiple</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Total Funding</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Success Rate</th>
              </tr>
            </thead>
            <tbody>
              {sampleChartData.map((item, index) => (
                <tr key={index} className="border-b border-border hover:bg-accent transition-colors">
                  <td className="py-3">{item.sector}</td>
                  <td className="py-3 text-sm">{item.investments}</td>
                  <td className="py-3 text-sm">{item.avgReturn}x</td>
                  <td className="py-3 text-sm text-muted-foreground">
                    ${(item.investments * 8.5).toFixed(0)}M
                  </td>
                  <td className="py-3">
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-md">
                      {(65 + index * 3)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
