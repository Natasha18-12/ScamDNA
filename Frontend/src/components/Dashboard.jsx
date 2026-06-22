import { useEffect, useMemo, useState } from "react";
import API from "../services/api";

const Dashboard = ({ riskScore, relatedCasesCount }) => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    API.get("/stats").then((res) => {
      setStats(res.data);
    });
  }, []);

  const chartData = useMemo(() => {
    if (!stats) return [];

    return [
      { label: "Total", value: stats.total_cases, accent: "var(--accent-blue)" },
      { label: "High", value: stats.high_risk, accent: "var(--accent-pink)" },
      { label: "Medium", value: stats.medium_risk, accent: "var(--accent-violet)" },
      { label: "Networks", value: stats.networks, accent: "var(--accent-cyan)" },
    ];
  }, [stats]);

  if (!stats) return null;

  const maxValue = Math.max(...chartData.map((item) => item.value), 1);
  const lowRisk = Math.max(stats.total_cases - stats.high_risk - stats.medium_risk, 0);
  const totalRiskSlices = stats.high_risk + stats.medium_risk + lowRisk || 1;
  const highAngle = (stats.high_risk / totalRiskSlices) * 360;
  const mediumAngle = (stats.medium_risk / totalRiskSlices) * 360;

  return (
    <section className="dashboard">
      <div className="section-heading">
        <div>
          <p className="section-label">Investigation Statistics</p>
          <h2>Threat analytics with more motion and depth</h2>
        </div>
        <div className="section-heading__meta">
          <span>Current score: {riskScore}/100</span>
          <span>Linked cases: {relatedCasesCount}</span>
        </div>
      </div>

      <div className="stats-grid">
        {chartData.map((item) => (
          <article key={item.label} className="stat-card">
            <div className="stat-card__shine" />
            <div className="stat-card__head">
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
            <div className="stat-card__bar">
              <span
                style={{
                  width: `${(item.value / maxValue) * 100}%`,
                  background: item.accent,
                }}
              />
            </div>
            <p></p>
          </article>
        ))}
      </div>

      <div className="analytics-grid">
        <article className="analytics-card analytics-card--distribution">
          <div className="info-card__glow" />
          <p className="card-eyebrow">Risk Distribution</p>
          <h3>Case mix overview</h3>
          <div
            className="donut-chart"
            style={{
              background: `conic-gradient(
                var(--accent-pink) 0deg ${highAngle}deg,
                var(--accent-violet) ${highAngle}deg ${highAngle + mediumAngle}deg,
                rgba(125, 211, 252, 0.65) ${highAngle + mediumAngle}deg 360deg
              )`,
            }}
          >
            <div className="donut-chart__center">
              <strong>{stats.total_cases}</strong>
              <span>cases</span>
            </div>
          </div>

          <div className="legend-list">
            <div className="legend-item">
              <span className="legend-dot legend-dot--pink" />
              <p>High risk: {stats.high_risk}</p>
            </div>
            <div className="legend-item">
              <span className="legend-dot legend-dot--violet" />
              <p>Medium risk: {stats.medium_risk}</p>
            </div>
            <div className="legend-item">
              <span className="legend-dot legend-dot--cyan" />
              <p>Lower risk: {lowRisk}</p>
            </div>
          </div>
        </article>

        <article className="analytics-card analytics-card--timeline">
          <div className="info-card__glow" />
          <p className="card-eyebrow">Trend Snapshot</p>
          <h3>Investigation activity pulse</h3>
          <div className="trend-graph">
            {[52, 68, 58, 76, 72, 88, 80].map((height, index) => (
              <div key={height + index} className="trend-graph__bar">
                <span style={{ height: `${height}%` }} />
              </div>
            ))}
          </div>
          <p className="analytics-note">
            A more visual activity readout makes the statistics area feel alive instead of static.
          </p>
        </article>
      </div>
    </section>
  );
};

export default Dashboard;
