import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const portfolioSummary = [
  { label: 'Invested Startups', value: '47' },
  { label: 'Allocated Capital', value: '$340M' },
  { label: 'Sector Concentration', value: '8' },
  { label: 'Active Exits', value: '12' },
];

const portfolioData = [
  { startup: 'TechFlow AI', fund: 'Fund III', invested: '$15M', ownership: '12%', sector: 'AI/ML', status: 'Active' },
  { startup: 'PaySwift', fund: 'Fund II', invested: '$8M', ownership: '8%', sector: 'FinTech', status: 'Exited' },
  { startup: 'HealthLink', fund: 'Fund III', invested: '$12M', ownership: '15%', sector: 'HealthTech', status: 'Active' },
  { startup: 'DataNest', fund: 'Fund III', invested: '$10M', ownership: '18%', sector: 'SaaS', status: 'Active' },
  { startup: 'GreenEnergy Co', fund: 'Fund IV', invested: '$5M', ownership: '20%', sector: 'CleanTech', status: 'Active' },
  { startup: 'FoodTech Inc', fund: 'Fund II', invested: '$18M', ownership: '10%', sector: 'FoodTech', status: 'Active' },
  { startup: 'EduPlatform', fund: 'Fund III', invested: '$9M', ownership: '14%', sector: 'EdTech', status: 'Active' },
];

const sectorAllocation = [
  { name: 'AI/ML', value: 28, color: 'var(--color-chart-1)' },
  { name: 'FinTech', value: 22, color: 'var(--color-chart-2)' },
  { name: 'HealthTech', value: 18, color: 'var(--color-chart-3)' },
  { name: 'SaaS', value: 15, color: 'var(--color-chart-4)' },
  { name: 'Other', value: 17, color: 'var(--color-chart-5)' },
];

export default function Portfolio() {
  return (
    <div className="p-8 space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6">
        {portfolioSummary.map((item, index) => (
          <div key={index} className="bg-card border border-border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">{item.label}</p>
            <h3 className="text-2xl">{item.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Portfolio Table */}
        <div className="col-span-2 bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3>Portfolio Holdings</h3>
            <div className="flex gap-2">
              <select className="px-3 py-2 bg-input-background rounded-md outline-none text-sm">
                <option>All Funds</option>
                <option>Fund II</option>
                <option>Fund III</option>
                <option>Fund IV</option>
              </select>
              <select className="px-3 py-2 bg-input-background rounded-md outline-none text-sm">
                <option>All Sectors</option>
                <option>AI/ML</option>
                <option>FinTech</option>
                <option>HealthTech</option>
              </select>
            </div>
          </div>

          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 text-sm text-muted-foreground">Startup</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Fund</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Invested</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Ownership</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Sector</th>
                <th className="text-left py-3 text-sm text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {portfolioData.map((item, index) => (
                <tr key={index} className="border-b border-border hover:bg-accent cursor-pointer transition-colors">
                  <td className="py-3">{item.startup}</td>
                  <td className="py-3 text-sm text-muted-foreground">{item.fund}</td>
                  <td className="py-3 text-sm">{item.invested}</td>
                  <td className="py-3 text-sm">{item.ownership}</td>
                  <td className="py-3 text-sm text-muted-foreground">{item.sector}</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 text-xs rounded-md ${
                      item.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Allocation Breakdown */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="mb-6">Sector Allocation</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={sectorAllocation}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {sectorAllocation.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="mt-6 space-y-2">
            {sectorAllocation.map((sector, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: sector.color }}
                  />
                  <span>{sector.name}</span>
                </div>
                <span className="text-muted-foreground">{sector.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
