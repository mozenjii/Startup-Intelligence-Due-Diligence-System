import type { LucideIcon } from "lucide-react";

export type Role = "admin" | "analyst";

export type User = {
  user_id: number;
  username: string;
  role: Role;
  token: string;
};

export type Metric = {
  label: string;
  value: string;
  trend: string;
  tone: "blue" | "green" | "violet" | "amber" | "red";
  icon: LucideIcon;
};

export type TableRow = Record<string, string | number>;
export type DataRow = Record<string, unknown>;

export type ChartDatum = {
  label: string;
  value: number;
  secondary?: number;
};

export type FeatureTab = {
  id: string;
  label: string;
  endpoint: string;
  description: string;
  chart: "bar" | "line" | "donut" | "cards" | "timeline";
  rows: TableRow[];
  columns: string[];
  filters?: string[];
  summary?: string[];
};

export type AppPage = {
  id: string;
  title: string;
  navLabel: string;
  description: string;
  breadcrumb: string;
  icon: LucideIcon;
  tabs: FeatureTab[];
  adminOnly?: boolean;
};
