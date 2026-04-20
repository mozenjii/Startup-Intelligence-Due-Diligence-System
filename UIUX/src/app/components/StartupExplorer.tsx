import { useState } from 'react';
import { Search, X, ExternalLink, Plus, GitCompare, ShieldCheck, UserRound } from 'lucide-react';

const startups = [
  { id: 1, name: 'TechFlow AI', industry: 'AI/ML', stage: 'Series B', funding: '$67M', location: 'San Francisco', founded: 2019, status: 'Active', credibility: 94, founder: 'Ex-Google ML lead', milestones: 7 },
  { id: 2, name: 'HealthLink', industry: 'HealthTech', stage: 'Series A', funding: '$28M', location: 'Boston', founded: 2020, status: 'Active', credibility: 88, founder: 'Stanford PhD team', milestones: 5 },
  { id: 3, name: 'PaySwift', industry: 'FinTech', stage: 'Acquired', funding: '$250M', location: 'New York', founded: 2018, status: 'Exited', credibility: 97, founder: 'Ex-Goldman Sachs', milestones: 9 },
  { id: 4, name: 'DataNest', industry: 'SaaS', stage: 'Series A', funding: '$18M', location: 'Austin', founded: 2021, status: 'Active', credibility: 81, founder: 'Repeat SaaS founder', milestones: 4 },
  { id: 5, name: 'GreenEnergy Co', industry: 'CleanTech', stage: 'Seed', funding: '$5M', location: 'Seattle', founded: 2022, status: 'Active', credibility: 76, founder: 'Energy researcher', milestones: 3 },
  { id: 6, name: 'FoodTech Inc', industry: 'FoodTech', stage: 'Series B', funding: '$45M', location: 'Los Angeles', founded: 2019, status: 'Active', credibility: 84, founder: 'Former marketplace GM', milestones: 6 },
  { id: 7, name: 'EduPlatform', industry: 'EdTech', stage: 'Series A', funding: '$22M', location: 'Chicago', founded: 2020, status: 'Active', credibility: 79, founder: 'District operator', milestones: 4 },
  { id: 8, name: 'MobilityHub', industry: 'Mobility', stage: 'Series C', funding: '$120M', location: 'Detroit', founded: 2017, status: 'Active', credibility: 91, founder: 'Automotive executive', milestones: 8 },
];

const industries = ['AI/ML', 'FinTech', 'HealthTech', 'SaaS', 'CleanTech', 'FoodTech', 'EdTech', 'Mobility'];
const stages = ['Seed', 'Series A', 'Series B', 'Series C', 'Acquired', 'IPO'];
const locations = ['San Francisco', 'New York', 'Boston', 'Austin', 'Seattle', 'Los Angeles', 'Chicago', 'Detroit'];

export default function StartupExplorer() {
  const [selectedStartup, setSelectedStartup] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [selectedStage, setSelectedStage] = useState('');

  const filteredStartups = startups.filter((startup) => {
    const matchesSearch = startup.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      startup.industry.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = !selectedIndustry || startup.industry === selectedIndustry;
    const matchesStage = !selectedStage || startup.stage === selectedStage;
    return matchesSearch && matchesIndustry && matchesStage;
  });

  const selectedStartupData = startups.find(s => s.id === selectedStartup);

  return (
    <div className="flex h-full">
      {/* Filters Panel */}
      <aside className="w-64 bg-card border-r border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3>Filters</h3>
          <button
            className="text-xs text-muted-foreground hover:text-foreground"
            onClick={() => {
              setSelectedIndustry('');
              setSelectedStage('');
            }}
          >
            Clear all
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm mb-2 block">Industry</label>
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="w-full px-3 py-2 bg-input-background rounded-md outline-none"
            >
              <option value="">All Industries</option>
              {industries.map((industry) => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm mb-2 block">Stage</label>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="w-full px-3 py-2 bg-input-background rounded-md outline-none"
            >
              <option value="">All Stages</option>
              {stages.map((stage) => (
                <option key={stage} value={stage}>{stage}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm mb-2 block">Funding Range</label>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Min"
                className="w-full px-3 py-2 bg-input-background rounded-md outline-none text-sm"
              />
              <input
                type="text"
                placeholder="Max"
                className="w-full px-3 py-2 bg-input-background rounded-md outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-sm mb-2 block">Geography</label>
            <div className="space-y-2">
              {locations.slice(0, 4).map((location) => (
                <label key={location} className="flex items-center gap-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">{location}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Table Area */}
      <div className="flex-1 flex flex-col">
        <div className="p-6 border-b border-border bg-card">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-xl">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search startups..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-input-background rounded-md outline-none"
              />
            </div>
            <button className="px-4 py-2.5 bg-primary text-primary-foreground rounded-md flex items-center gap-2">
              <Plus size={16} />
              Add to Watchlist
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            Showing {filteredStartups.length} of {startups.length} startups
          </p>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm text-muted-foreground">Startup</th>
                <th className="text-left py-3 px-4 text-sm text-muted-foreground">Industry</th>
                <th className="text-left py-3 px-4 text-sm text-muted-foreground">Stage</th>
                <th className="text-left py-3 px-4 text-sm text-muted-foreground">Funding</th>
                <th className="text-left py-3 px-4 text-sm text-muted-foreground">Location</th>
                <th className="text-left py-3 px-4 text-sm text-muted-foreground">Source Score</th>
                <th className="text-left py-3 px-4 text-sm text-muted-foreground">Founded</th>
                <th className="text-left py-3 px-4 text-sm text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredStartups.map((startup) => (
                <tr
                  key={startup.id}
                  onClick={() => setSelectedStartup(startup.id)}
                  className="border-b border-border hover:bg-accent cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">{startup.name}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{startup.industry}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-accent text-xs rounded-md">
                      {startup.stage}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm">{startup.funding}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{startup.location}</td>
                  <td className="py-3 px-4 text-sm">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md">{startup.credibility}</span>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{startup.founded}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 text-xs rounded-md ${
                      startup.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {startup.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Drawer */}
      {selectedStartup && selectedStartupData && (
        <aside className="w-96 bg-card border-l border-border p-6 overflow-auto">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2>{selectedStartupData.name}</h2>
              <p className="text-sm text-muted-foreground">{selectedStartupData.industry}</p>
            </div>
            <button onClick={() => setSelectedStartup(null)}>
              <X size={20} />
            </button>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Stage</p>
                <p className="text-sm">{selectedStartupData.stage}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Total Funding</p>
                <p className="text-sm">{selectedStartupData.funding}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Location</p>
                <p className="text-sm">{selectedStartupData.location}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Founded</p>
                <p className="text-sm">{selectedStartupData.founded}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Source Score</p>
                <p className="text-sm">{selectedStartupData.credibility}/100</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Milestones</p>
                <p className="text-sm">{selectedStartupData.milestones}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-border space-y-3">
              <div className="flex gap-3">
                <UserRound size={18} className="text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Founder Signal</p>
                  <p className="text-sm">{selectedStartupData.founder}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <ShieldCheck size={18} className="text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Due Diligence</p>
                  <p className="text-sm">Verified funding history, founder background, and source credibility.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border space-y-2">
              <button className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-md flex items-center justify-center gap-2">
                <ExternalLink size={16} />
                View Full Details
              </button>
              <button className="w-full px-4 py-2.5 border border-border rounded-md flex items-center justify-center gap-2">
                <GitCompare size={16} />
                Compare
              </button>
              <button className="w-full px-4 py-2.5 border border-border rounded-md flex items-center justify-center gap-2">
                <Plus size={16} />
                Add to Shortlist
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
