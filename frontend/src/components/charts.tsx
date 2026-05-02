import type { ChartDatum } from "../types";

type ChartProps = {
  data: ChartDatum[];
};

export function BarChart({ data }: ChartProps) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="bar-chart" aria-label="Bar chart">
      {data.map((item) => (
        <div className="bar-row" key={item.label}>
          <span>{item.label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}

export function LineChart({ data }: ChartProps) {
  const max = Math.max(...data.map((item) => item.value), 1);
  const width = 560;
  const height = 220;
  const points = data.map((item, index) => {
    const x = (index / Math.max(data.length - 1, 1)) * (width - 36) + 18;
    const y = height - 24 - (item.value / max) * (height - 52);
    return `${x},${y}`;
  });

  return (
    <div className="line-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Line chart">
        <polyline points={points.join(" ")} fill="none" stroke="#2367e8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point, index) => {
          const [x, y] = point.split(",");
          return <circle key={point} cx={x} cy={y} r="5" fill={index === points.length - 1 ? "#6d5dfc" : "#2367e8"} />;
        })}
      </svg>
      <div className="chart-axis">
        {data.map((item) => (
          <span key={item.label}>{item.label}</span>
        ))}
      </div>
    </div>
  );
}

export function DonutChart({ data }: ChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let offset = 25;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 42 42" className="donut" role="img" aria-label="Donut chart">
        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#e5ebf4" strokeWidth="5" />
        {data.map((item, index) => {
          const dash = (item.value / total) * 100;
          const segment = (
            <circle
              key={item.label}
              cx="21"
              cy="21"
              r="15.915"
              fill="transparent"
              stroke={["#2367e8", "#0f9f6e", "#6d5dfc", "#b7791f"][index % 4]}
              strokeWidth="5"
              strokeDasharray={`${dash} ${100 - dash}`}
              strokeDashoffset={offset}
            />
          );
          offset -= dash;
          return segment;
        })}
      </svg>
      <div className="donut-legend">
        {data.map((item) => (
          <span key={item.label}>
            <b>{item.label}</b>
            {item.value}%
          </span>
        ))}
      </div>
    </div>
  );
}
