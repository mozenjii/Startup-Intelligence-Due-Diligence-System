import { ArrowRight, GitCompare, Star, Target } from 'lucide-react';

const watchlist = [
  { startup: 'AI Vision Labs', stage: 'Seed', sector: 'AI/ML', score: 94, reason: 'High growth, strong source confidence', nextAction: 'Founder call' },
  { startup: 'CryptoSecure', stage: 'Series A', sector: 'FinTech', score: 91, reason: 'Large market and proven traction', nextAction: 'Partner review' },
  { startup: 'BioHealth Analytics', stage: 'Seed', sector: 'HealthTech', score: 88, reason: 'Regulatory milestone in progress', nextAction: 'Technical diligence' },
];

const comparisonRows = [
  { metric: 'Total Funding', first: '$3.5M', second: '$12M', third: '$5M' },
  { metric: 'Funding Rounds', first: '1', second: '2', third: '1' },
  { metric: 'Source Score', first: '94', second: '91', third: '88' },
  { metric: 'Founder Signal', first: 'Ex-FAANG', second: 'Security founder', third: 'Clinical research' },
  { metric: 'Exit Readiness', first: 'Low', second: 'Medium', third: 'Medium' },
];

export default function Watchlist() {
  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="mb-2">Watchlist & Benchmarking</h2>
          <p className="text-sm text-muted-foreground">
            Track shortlisted startups before investment and compare them against diligence signals.
          </p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md flex items-center gap-2">
          <Star size={16} />
          Add Candidate
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {watchlist.map((item) => (
          <div key={item.startup} className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3>{item.startup}</h3>
                <p className="text-sm text-muted-foreground">{item.stage} / {item.sector}</p>
              </div>
              <span className="px-3 py-1 bg-primary text-primary-foreground rounded-md text-sm">{item.score}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{item.reason}</p>
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-sm">
                <Target size={16} className="text-muted-foreground" />
                {item.nextAction}
              </div>
              <ArrowRight size={16} className="text-muted-foreground" />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-2 mb-6">
          <GitCompare size={20} className="text-muted-foreground" />
          <h3>Startup Comparison</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 text-sm text-muted-foreground">Metric</th>
              <th className="text-left py-3 text-sm text-muted-foreground">AI Vision Labs</th>
              <th className="text-left py-3 text-sm text-muted-foreground">CryptoSecure</th>
              <th className="text-left py-3 text-sm text-muted-foreground">BioHealth Analytics</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row) => (
              <tr key={row.metric} className="border-b border-border hover:bg-accent transition-colors">
                <td className="py-3">{row.metric}</td>
                <td className="py-3 text-sm">{row.first}</td>
                <td className="py-3 text-sm">{row.second}</td>
                <td className="py-3 text-sm">{row.third}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
