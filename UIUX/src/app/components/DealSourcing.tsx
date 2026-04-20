import { Download, LockKeyhole, Play, Plus, ShieldCheck, Star } from 'lucide-react';

const presetFilters = [
  { label: 'Seed Stage', count: 142 },
  { label: 'Series A', count: 89 },
  { label: 'Emerging Sectors', count: 67 },
  { label: 'High-Growth', count: 234 },
];

const rankedResults = [
  {
    id: 1,
    name: 'AI Vision Labs',
    industry: 'AI/ML',
    stage: 'Seed',
    funding: '$3.5M',
    growth: '+340%',
    score: 94,
    reason: 'Strong founding team, trending sector, high growth metrics',
  },
  {
    id: 2,
    name: 'CryptoSecure',
    industry: 'FinTech',
    stage: 'Series A',
    funding: '$12M',
    growth: '+280%',
    score: 91,
    reason: 'Large addressable market, proven traction, experienced founders',
  },
  {
    id: 3,
    name: 'BioHealth Analytics',
    industry: 'HealthTech',
    stage: 'Seed',
    funding: '$5M',
    growth: '+220%',
    score: 88,
    reason: 'Innovative technology, regulatory approval in progress',
  },
  {
    id: 4,
    name: 'CloudOps Pro',
    industry: 'SaaS',
    stage: 'Series A',
    funding: '$15M',
    growth: '+195%',
    score: 86,
    reason: 'Strong customer retention, expanding revenue',
  },
  {
    id: 5,
    name: 'EduConnect',
    industry: 'EdTech',
    stage: 'Seed',
    funding: '$4M',
    growth: '+180%',
    score: 83,
    reason: 'Growing market demand, scalable platform',
  },
];

const sqlConcepts = [
  'SELECT',
  'WHERE',
  'LIKE',
  'JOIN',
  'LEFT JOIN',
  'RIGHT JOIN',
  'OUTER JOIN',
  'GROUP BY',
  'HAVING',
  'UNION',
  'INTERSECT',
  'EXCEPT',
  'Nested Query',
];

const savedQueries = [
  { label: 'Seed startups with credible sources', endpoint: '/api/reports/seed-verified' },
  { label: 'Funds investing across AI and FinTech', endpoint: '/api/reports/cross-sector-funds' },
  { label: 'Startups not yet in portfolio', endpoint: '/api/reports/not-in-portfolio' },
];

export default function DealSourcing() {
  return (
    <div className="flex h-full">
      {/* Query Builder Panel */}
      <aside className="w-80 bg-card border-r border-border p-6">
        <h3 className="mb-2">Approved Query Builder</h3>
        <p className="text-sm text-muted-foreground mb-5">
          Analysts choose filters and report actions. The backend owns the SQL and checks access by role.
        </p>

        <div className="space-y-4 mb-6">
          <div>
            <label className="text-sm mb-2 block">Startup Field</label>
            <select className="w-full px-3 py-2 bg-input-background rounded-md outline-none text-sm">
              <option>Industry</option>
              <option>Stage</option>
              <option>Funding Range</option>
              <option>Growth Rate</option>
              <option>Location</option>
              <option>Source Credibility</option>
              <option>Founder Background</option>
            </select>
          </div>

          <div>
            <label className="text-sm mb-2 block">Operator</label>
            <select className="w-full px-3 py-2 bg-input-background rounded-md outline-none text-sm">
              <option>equals</option>
              <option>contains</option>
              <option>greater than</option>
              <option>less than</option>
              <option>between</option>
            </select>
          </div>

          <div>
            <label className="text-sm mb-2 block">Value</label>
            <input
              type="text"
              placeholder="Enter value..."
              className="w-full px-3 py-2 bg-input-background rounded-md outline-none text-sm"
            />
          </div>

          <button className="w-full px-4 py-2 border border-border rounded-md flex items-center justify-center gap-2 hover:bg-accent transition-colors">
            <Plus size={16} />
            Add Condition
          </button>
        </div>

        <div className="mb-4 p-3 bg-accent rounded-md">
          <div className="flex items-start gap-2">
            <LockKeyhole size={16} className="mt-0.5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground mb-1">Execution Model</p>
              <p className="text-sm">Runs as a saved backend query with parameterized filters and row limits.</p>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-sm mb-2">Concepts Covered By Backend Queries</p>
          <div className="flex flex-wrap gap-2">
            {sqlConcepts.map((concept) => (
              <span key={concept} className="px-2 py-1 bg-accent text-xs rounded-md">
                {concept}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <p className="text-sm mb-2">Saved Report Actions</p>
          <div className="space-y-2">
            {savedQueries.map((query) => (
              <button key={query.label} className="w-full text-left px-3 py-2 bg-input-background hover:bg-accent rounded-md text-sm transition-colors">
                <span className="block">{query.label}</span>
                <span className="text-xs text-muted-foreground">{query.endpoint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <button className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-md">
            <span className="inline-flex items-center gap-2">
              <Play size={16} />
              Run Approved Search
            </span>
          </button>
          <button className="w-full px-4 py-2 border border-border rounded-md hover:bg-accent transition-colors">
            Save Query
          </button>
          <button className="w-full px-4 py-2 border border-border rounded-md hover:bg-accent transition-colors">
            Reset
          </button>
        </div>
      </aside>

      {/* Results Area */}
      <div className="flex-1 flex flex-col">
        <div className="p-6 border-b border-border bg-card">
          <h2 className="mb-4">Deal Sourcing</h2>
          <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
            <ShieldCheck size={16} />
            Raw SQL is blocked in the UI. All searches map to backend-approved DQL endpoints.
          </div>

          <div className="flex gap-2 mb-4">
            {presetFilters.map((filter, index) => (
              <button
                key={index}
                className="px-4 py-2 bg-accent hover:bg-primary hover:text-primary-foreground rounded-md transition-colors text-sm"
              >
                {filter.label} ({filter.count})
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {rankedResults.length} investment candidates found
            </p>
            <div className="flex gap-2">
              <button className="px-4 py-2 border border-border rounded-md flex items-center gap-2 hover:bg-accent transition-colors">
                <Download size={16} />
                Export
              </button>
              <button className="px-4 py-2 border border-border rounded-md flex items-center gap-2 hover:bg-accent transition-colors">
                <Star size={16} />
                Save Search
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <div className="space-y-4">
            {rankedResults.map((result) => (
              <div
                key={result.id}
                className="bg-card border border-border rounded-lg p-6 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3>{result.name}</h3>
                      <span className="px-2 py-1 bg-accent text-xs rounded-md">
                        {result.industry}
                      </span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-md">
                        {result.growth} growth
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{result.stage}</span>
                      <span>/</span>
                      <span>{result.funding} raised</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-muted-foreground">Match Score</span>
                      <div className="px-3 py-1 bg-primary text-primary-foreground rounded-md">
                        {result.score}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-4 p-3 bg-accent rounded-md">
                  <p className="text-xs text-muted-foreground mb-1">Why this startup matched:</p>
                  <p className="text-sm">{result.reason}</p>
                </div>

                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md">
                    Add to Shortlist
                  </button>
                  <button className="px-4 py-2 border border-border rounded-md hover:bg-accent transition-colors">
                    View Details
                  </button>
                  <button className="px-4 py-2 border border-border rounded-md hover:bg-accent transition-colors">
                    Compare
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
