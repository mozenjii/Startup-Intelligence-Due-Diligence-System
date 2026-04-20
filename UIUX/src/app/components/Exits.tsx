import { useState } from 'react';
import { TrendingUp, Building } from 'lucide-react';

const exitSummary = [
  { label: 'Average Exit Value', value: '$180M' },
  { label: 'Average Time to Exit', value: '4.2 years' },
  { label: 'IPO Count', value: '12' },
  { label: 'Acquisition Count', value: '35' },
];

const ipos = [
  { startup: 'CloudTech Solutions', exitValue: '$420M', date: '2025-11-15', timeToExit: '5.2 years', sector: 'SaaS' },
  { startup: 'FinFlow Systems', exitValue: '$380M', date: '2025-09-22', timeToExit: '4.8 years', sector: 'FinTech' },
  { startup: 'AI Analytics Co', exitValue: '$290M', date: '2025-06-10', timeToExit: '3.9 years', sector: 'AI/ML' },
];

const acquisitions = [
  { startup: 'PaySwift', acquirer: 'MegaBank Corp', exitValue: '$250M', date: '2026-03-18', timeToExit: '4.5 years', sector: 'FinTech' },
  { startup: 'HealthData Inc', acquirer: 'MedTech Giant', exitValue: '$180M', date: '2026-02-05', timeToExit: '3.8 years', sector: 'HealthTech' },
  { startup: 'DataSecure', acquirer: 'CyberDefense Ltd', exitValue: '$145M', date: '2025-12-12', timeToExit: '4.1 years', sector: 'Security' },
  { startup: 'MobileFirst', acquirer: 'App Platform Inc', exitValue: '$95M', date: '2025-10-08', timeToExit: '3.2 years', sector: 'Mobile' },
];

export default function Exits() {
  const [activeTab, setActiveTab] = useState<'ipos' | 'acquisitions' | 'comparison'>('ipos');

  return (
    <div className="p-8 space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6">
        {exitSummary.map((item, index) => (
          <div key={index} className="bg-card border border-border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">{item.label}</p>
            <h3 className="text-2xl">{item.value}</h3>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-card border border-border rounded-lg">
        <div className="border-b border-border flex">
          <button
            onClick={() => setActiveTab('ipos')}
            className={`px-6 py-4 transition-colors ${
              activeTab === 'ipos'
                ? 'border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            IPOs
          </button>
          <button
            onClick={() => setActiveTab('acquisitions')}
            className={`px-6 py-4 transition-colors ${
              activeTab === 'acquisitions'
                ? 'border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Acquisitions
          </button>
          <button
            onClick={() => setActiveTab('comparison')}
            className={`px-6 py-4 transition-colors ${
              activeTab === 'comparison'
                ? 'border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Exit Comparison
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'ipos' && (
            <div>
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp size={20} className="text-chart-1" />
                <h3>Initial Public Offerings</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm text-muted-foreground">Startup</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Exit Value</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">IPO Date</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Time to Exit</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Sector</th>
                  </tr>
                </thead>
                <tbody>
                  {ipos.map((ipo, index) => (
                    <tr key={index} className="border-b border-border hover:bg-accent cursor-pointer transition-colors">
                      <td className="py-3">{ipo.startup}</td>
                      <td className="py-3 text-green-600">{ipo.exitValue}</td>
                      <td className="py-3 text-sm text-muted-foreground">{ipo.date}</td>
                      <td className="py-3 text-sm text-muted-foreground">{ipo.timeToExit}</td>
                      <td className="py-3">
                        <span className="px-2 py-1 bg-accent text-xs rounded-md">{ipo.sector}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'acquisitions' && (
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Building size={20} className="text-chart-2" />
                <h3>Acquisitions</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm text-muted-foreground">Startup</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Acquirer</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Exit Value</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Date</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Time to Exit</th>
                    <th className="text-left py-3 text-sm text-muted-foreground">Sector</th>
                  </tr>
                </thead>
                <tbody>
                  {acquisitions.map((acq, index) => (
                    <tr key={index} className="border-b border-border hover:bg-accent cursor-pointer transition-colors">
                      <td className="py-3">{acq.startup}</td>
                      <td className="py-3 text-sm text-muted-foreground">{acq.acquirer}</td>
                      <td className="py-3 text-green-600">{acq.exitValue}</td>
                      <td className="py-3 text-sm text-muted-foreground">{acq.date}</td>
                      <td className="py-3 text-sm text-muted-foreground">{acq.timeToExit}</td>
                      <td className="py-3">
                        <span className="px-2 py-1 bg-accent text-xs rounded-md">{acq.sector}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'comparison' && (
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="mb-4 flex items-center gap-2">
                  <TrendingUp size={18} className="text-chart-1" />
                  IPOs
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-accent rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Average Exit Value</p>
                    <p className="text-xl">$363M</p>
                  </div>
                  <div className="p-4 bg-accent rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Average Time to Exit</p>
                    <p className="text-xl">4.6 years</p>
                  </div>
                  <div className="p-4 bg-accent rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Total Count</p>
                    <p className="text-xl">12</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-4 flex items-center gap-2">
                  <Building size={18} className="text-chart-2" />
                  Acquisitions
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-accent rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Average Exit Value</p>
                    <p className="text-xl">$167M</p>
                  </div>
                  <div className="p-4 bg-accent rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Average Time to Exit</p>
                    <p className="text-xl">3.9 years</p>
                  </div>
                  <div className="p-4 bg-accent rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Total Count</p>
                    <p className="text-xl">35</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
