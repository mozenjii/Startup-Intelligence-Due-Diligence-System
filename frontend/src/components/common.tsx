import { Bell, Download, Filter, LogOut, Search, UserRound } from "lucide-react";
import type { FeatureTab, Metric, TableRow, User } from "../types";
import { BarChart, DonutChart, LineChart } from "./charts";
import { chartDataByPage } from "../data/mockData";

type MetricCardProps = {
  metric: Metric;
};

export function MetricCard({ metric }: MetricCardProps) {
  const Icon = metric.icon;
  return (
    <article className={`metric-card tone-${metric.tone}`}>
      <div className="metric-icon">
        <Icon size={20} />
      </div>
      <span>{metric.label}</span>
      <strong>{metric.value}</strong>
      <small>{metric.trend}</small>
    </article>
  );
}

type HeaderProps = {
  title: string;
  breadcrumb: string;
  user: User;
  onLogout: () => void;
};

export function Header({ title, breadcrumb, user, onLogout }: HeaderProps) {
  return (
    <header className="topbar">
      <div>
        <p>{breadcrumb}</p>
        <h1>{title}</h1>
      </div>
      <div className="topbar-actions">
        <select aria-label="Country filter">
          <option>All Countries</option>
          <option>United States</option>
          <option>United Kingdom</option>
          <option>India</option>
        </select>
        <select aria-label="Date range filter">
          <option>Jan 1, 2010 - May 1, 2025</option>
          <option>Last 12 months</option>
          <option>Last 5 years</option>
        </select>
        <button className="icon-button" title="Notifications" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <button className="export-button">
          <Download size={16} />
          Export
        </button>
        <div className="profile-chip">
          <UserRound size={17} />
          <span>{user.username}</span>
          <small>{user.role}</small>
        </div>
        <button className="icon-button" onClick={onLogout} title="Log out" aria-label="Log out">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

type DataTableProps = {
  rows: TableRow[];
  columns: string[];
};

export function DataTable({ rows, columns }: DataTableProps) {
  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={`${Object.values(row).join("-")}-${index}`}>
              {columns.map((column) => (
                <td key={column}>{row[column]}</td>
              ))}
              <td>
                <button className="table-action">Open</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type FilterRowProps = {
  filters?: string[];
};

export function FilterRow({ filters = ["Sector", "Country", "Stage"] }: FilterRowProps) {
  return (
    <div className="filter-row">
      {filters.map((filter) => (
        <label key={filter}>
          <Filter size={14} />
          <select aria-label={filter}>
            <option>{filter}</option>
            <option>All</option>
            <option>Priority</option>
          </select>
        </label>
      ))}
      <label className="search-field">
        <Search size={15} />
        <input placeholder="Search records" />
      </label>
      <button className="export-button">
        <Download size={16} />
        Export
      </button>
    </div>
  );
}

type TabPanelProps = {
  tab: FeatureTab;
  pageId: string;
};

export function TabPanel({ tab, pageId }: TabPanelProps) {
  const chartData = chartDataByPage[pageId] ?? chartDataByPage.dashboard;

  return (
    <section className="panel-grid">
      <div className="chart-panel">
        <div className="section-heading">
          <div>
            <span>{tab.endpoint}</span>
            <h2>{tab.label}</h2>
          </div>
          <button className="ghost-button">View API Mapping</button>
        </div>
        {tab.chart === "line" && <LineChart data={chartData} />}
        {tab.chart === "bar" && <BarChart data={chartData} />}
        {tab.chart === "donut" && <DonutChart data={chartData} />}
        {tab.chart === "cards" && (
          <div className="insight-grid">
            {tab.rows.slice(0, 3).map((row, index) => (
              <article key={index} className="insight-card">
                <span>{Object.keys(row)[0]}</span>
                <strong>{Object.values(row)[0]}</strong>
                <small>{Object.values(row).slice(1, 3).join(" / ")}</small>
              </article>
            ))}
          </div>
        )}
        {tab.chart === "timeline" && (
          <div className="timeline">
            {tab.rows.slice(0, 4).map((row, index) => (
              <div key={index}>
                <span />
                <strong>{Object.values(row)[0]}</strong>
                <small>{Object.values(row).slice(1, 3).join(" / ")}</small>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="data-panel">
        <div className="section-heading">
          <div>
            <span>Records</span>
            <h2>Analyst Table</h2>
          </div>
        </div>
        <DataTable rows={tab.rows} columns={tab.columns} />
      </div>
    </section>
  );
}
