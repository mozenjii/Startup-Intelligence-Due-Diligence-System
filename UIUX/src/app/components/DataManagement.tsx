import { useState } from 'react';
import { Plus, Edit, Trash2, Upload } from 'lucide-react';

type Tab = 'startups' | 'founders' | 'funds' | 'rounds' | 'sources' | 'exits';

const startupsData = [
  { id: 1, name: 'TechFlow AI', industry: 'AI/ML', stage: 'Series B', founded: 2019, status: 'Active' },
  { id: 2, name: 'HealthLink', industry: 'HealthTech', stage: 'Series A', founded: 2020, status: 'Active' },
  { id: 3, name: 'PaySwift', industry: 'FinTech', stage: 'Acquired', founded: 2018, status: 'Exited' },
];

const foundersData = [
  { id: 1, name: 'Sarah Chen', startup: 'TechFlow AI', role: 'CEO', background: 'Ex-Google' },
  { id: 2, name: 'Michael Rodriguez', startup: 'HealthLink', role: 'CTO', background: 'Stanford PhD' },
  { id: 3, name: 'Emily Johnson', startup: 'PaySwift', role: 'CEO', background: 'Ex-Goldman Sachs' },
];

const fundsData = [
  { id: 1, name: 'Fund III', size: '$500M', vintage: 2022, deployed: '$340M', status: 'Active' },
  { id: 2, name: 'Fund II', size: '$300M', vintage: 2019, deployed: '$300M', status: 'Fully Deployed' },
  { id: 3, name: 'Fund IV', size: '$750M', vintage: 2024, deployed: '$120M', status: 'Active' },
];

const roundsData = [
  { id: 1, startup: 'TechFlow AI', stage: 'Series B', amount: '$45M', investor: 'Fund III', date: '2026-02-12' },
  { id: 2, startup: 'HealthLink', stage: 'Series A', amount: '$12M', investor: 'Fund III', date: '2026-01-28' },
  { id: 3, startup: 'DataNest', stage: 'Series A', amount: '$18M', investor: 'Fund IV', date: '2025-11-09' },
];

const sourcesData = [
  { id: 1, name: 'SEC filing', type: 'Regulatory', credibility: 98, linked: 42, verified: '2026-04-10' },
  { id: 2, name: 'Crunchbase profile', type: 'Database', credibility: 86, linked: 118, verified: '2026-04-08' },
  { id: 3, name: 'Founder interview', type: 'Primary', credibility: 79, linked: 23, verified: '2026-03-29' },
];

const exitsData = [
  { id: 1, startup: 'PaySwift', type: 'Acquisition', counterparty: 'MegaBank Corp', value: '$250M', date: '2026-03-18' },
  { id: 2, startup: 'CloudTech Solutions', type: 'IPO', counterparty: 'Public Market', value: '$420M', date: '2025-11-15' },
  { id: 3, startup: 'HealthData Inc', type: 'Acquisition', counterparty: 'MedTech Giant', value: '$180M', date: '2026-02-05' },
];

export default function DataManagement() {
  const [activeTab, setActiveTab] = useState<Tab>('startups');

  const tabs = [
    { id: 'startups' as Tab, label: 'Startups' },
    { id: 'founders' as Tab, label: 'Founders' },
    { id: 'funds' as Tab, label: 'Funds' },
    { id: 'rounds' as Tab, label: 'Rounds' },
    { id: 'sources' as Tab, label: 'Sources' },
    { id: 'exits' as Tab, label: 'Exits' },
  ];

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Data Management</h2>
          <p className="text-sm text-muted-foreground">Admin-only forms for insert, update, and delete operations.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 border border-border rounded-md flex items-center gap-2 hover:bg-accent transition-colors">
            <Upload size={16} />
            Bulk Import
          </button>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md flex items-center gap-2">
            <Plus size={16} />
            Add Record
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg">
        <div className="border-b border-border flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'startups' && (
            <div>
              <div className="mb-4 text-sm text-muted-foreground">
                {startupsData.length} records
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm text-muted-foreground">Name</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Industry</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Stage</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Founded</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Status</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {startupsData.map((startup) => (
                    <tr key={startup.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3">{startup.name}</td>
                      <td className="py-3 text-sm text-muted-foreground">{startup.industry}</td>
                      <td className="py-3">
                        <span className="px-2 py-1 bg-accent text-xs rounded-md">{startup.stage}</span>
                      </td>
                      <td className="py-3 text-sm text-muted-foreground">{startup.founded}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 text-xs rounded-md ${
                          startup.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {startup.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors">
                            <Edit size={16} />
                          </button>
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors text-destructive">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'founders' && (
            <div>
              <div className="mb-4 text-sm text-muted-foreground">
                {foundersData.length} records
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm text-muted-foreground">Name</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Startup</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Role</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Background</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {foundersData.map((founder) => (
                    <tr key={founder.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3">{founder.name}</td>
                      <td className="py-3 text-sm text-muted-foreground">{founder.startup}</td>
                      <td className="py-3 text-sm text-muted-foreground">{founder.role}</td>
                      <td className="py-3 text-sm text-muted-foreground">{founder.background}</td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors">
                            <Edit size={16} />
                          </button>
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors text-destructive">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'funds' && (
            <div>
              <div className="mb-4 text-sm text-muted-foreground">
                {fundsData.length} records
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm text-muted-foreground">Fund Name</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Size</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Vintage</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Deployed</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Status</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {fundsData.map((fund) => (
                    <tr key={fund.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3">{fund.name}</td>
                      <td className="py-3 text-sm">{fund.size}</td>
                      <td className="py-3 text-sm text-muted-foreground">{fund.vintage}</td>
                      <td className="py-3 text-sm text-muted-foreground">{fund.deployed}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 text-xs rounded-md ${
                          fund.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {fund.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors">
                            <Edit size={16} />
                          </button>
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors text-destructive">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'rounds' && (
            <div>
              <div className="mb-4 text-sm text-muted-foreground">{roundsData.length} records</div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm text-muted-foreground">Startup</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Round</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Amount</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Investor</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Date</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {roundsData.map((round) => (
                    <tr key={round.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3">{round.startup}</td>
                      <td className="py-3"><span className="px-2 py-1 bg-accent text-xs rounded-md">{round.stage}</span></td>
                      <td className="py-3 text-sm">{round.amount}</td>
                      <td className="py-3 text-sm text-muted-foreground">{round.investor}</td>
                      <td className="py-3 text-sm text-muted-foreground">{round.date}</td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors"><Edit size={16} /></button>
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors text-destructive"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'sources' && (
            <div>
              <div className="mb-4 text-sm text-muted-foreground">{sourcesData.length} records</div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm text-muted-foreground">Source</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Type</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Credibility</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Linked Startups</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Last Verified</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sourcesData.map((source) => (
                    <tr key={source.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3">{source.name}</td>
                      <td className="py-3 text-sm text-muted-foreground">{source.type}</td>
                      <td className="py-3"><span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md">{source.credibility}</span></td>
                      <td className="py-3 text-sm">{source.linked}</td>
                      <td className="py-3 text-sm text-muted-foreground">{source.verified}</td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors"><Edit size={16} /></button>
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors text-destructive"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'exits' && (
            <div>
              <div className="mb-4 text-sm text-muted-foreground">{exitsData.length} records</div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm text-muted-foreground">Startup</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Exit Type</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Counterparty</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Value</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Date</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {exitsData.map((exit) => (
                    <tr key={exit.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3">{exit.startup}</td>
                      <td className="py-3"><span className="px-2 py-1 bg-accent text-xs rounded-md">{exit.type}</span></td>
                      <td className="py-3 text-sm text-muted-foreground">{exit.counterparty}</td>
                      <td className="py-3 text-sm">{exit.value}</td>
                      <td className="py-3 text-sm text-muted-foreground">{exit.date}</td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors"><Edit size={16} /></button>
                          <button className="p-1.5 hover:bg-accent rounded-md transition-colors text-destructive"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
