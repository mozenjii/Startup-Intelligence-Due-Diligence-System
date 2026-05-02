export type Startup = {
  id: number;
  name: string;
  category: string;
  stage: string;
  funding: string;
  country: string;
  founded: number;
  status: "Active" | "Exited";
  score: number;
  founder: string;
  source: string;
  milestones: number;
  lastRound: string;
};

export const startups: Startup[] = [
  { id: 1, name: "TechFlow AI", category: "AI/ML", stage: "Series B", funding: "$67M", country: "United States", founded: 2019, status: "Active", score: 94, founder: "Ex-Google ML lead", source: "Crunchbase", milestones: 7, lastRound: "2026-02-12" },
  { id: 2, name: "HealthLink", category: "HealthTech", stage: "Series A", funding: "$28M", country: "United States", founded: 2020, status: "Active", score: 88, founder: "Stanford PhD team", source: "SEC filing", milestones: 5, lastRound: "2026-01-28" },
  { id: 3, name: "PaySwift", category: "FinTech", stage: "Acquired", funding: "$250M", country: "United States", founded: 2018, status: "Exited", score: 97, founder: "Ex-Goldman Sachs", source: "Acquisition filing", milestones: 9, lastRound: "2026-03-18" },
  { id: 4, name: "DataNest", category: "SaaS", stage: "Series A", funding: "$18M", country: "United States", founded: 2021, status: "Active", score: 81, founder: "Repeat SaaS founder", source: "Founder interview", milestones: 4, lastRound: "2025-11-09" },
  { id: 5, name: "GreenEnergy Co", category: "Climate", stage: "Seed", funding: "$5M", country: "Canada", founded: 2022, status: "Active", score: 76, founder: "Energy researcher", source: "Grant registry", milestones: 3, lastRound: "2025-10-14" },
  { id: 6, name: "FoodTech Inc", category: "FoodTech", stage: "Series B", funding: "$45M", country: "United Kingdom", founded: 2019, status: "Active", score: 84, founder: "Former marketplace GM", source: "Press release", milestones: 6, lastRound: "2025-08-22" },
  { id: 7, name: "EduPlatform", category: "EdTech", stage: "Series A", funding: "$22M", country: "India", founded: 2020, status: "Active", score: 79, founder: "District operator", source: "Investor update", milestones: 4, lastRound: "2025-12-03" },
  { id: 8, name: "MobilityHub", category: "Mobility", stage: "Series C", funding: "$120M", country: "Germany", founded: 2017, status: "Active", score: 91, founder: "Automotive executive", source: "Regulatory filing", milestones: 8, lastRound: "2026-04-03" },
  { id: 9, name: "Northstar AI", category: "AI/ML", stage: "Series A", funding: "$18.4M", country: "United States", founded: 2021, status: "Active", score: 94, founder: "MIT, Google", source: "Crunchbase", milestones: 6, lastRound: "2025-03-11" },
  { id: 10, name: "LedgerGrid", category: "FinTech", stage: "Series A", funding: "$22M", country: "India", founded: 2020, status: "Active", score: 87, founder: "Ex-Stripe", source: "SEC filing", milestones: 5, lastRound: "2025-01-18" },
];

export const recentActivity = [
  { company: "TechFlow AI", action: "Series B raised", amount: "$45M", time: "2h" },
  { company: "HealthLink", action: "New investment", amount: "$12M", time: "5h" },
  { company: "PaySwift", action: "Acquired", amount: "$250M", time: "1d" },
  { company: "DataNest", action: "Series A raised", amount: "$18M", time: "2d" },
];
