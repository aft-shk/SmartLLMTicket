import { useEffect, useState } from "react";
import API from "../api";

function DashboardStats({ refreshTrigger }) {
  const [stats, setStats] = useState(null);

  const fetchStats = async () => {
    const res = await API.get("tickets/stats/");
    setStats(res.data);
  };

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  if (!stats) return null;

  return (
    <div className="stats-container">
      <h2>Statistics</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Tickets</h3>
          <p>{stats.total_tickets}</p>
        </div>

        <div className="stat-card">
          <h3>Open Tickets</h3>
          <p>{stats.open_tickets}</p>
        </div>

        <div className="stat-card">
          <h3>Avg Per Day</h3>
          <p>{Number(stats.avg_tickets_per_day).toFixed(2)}</p>
        </div>
      </div>

      <div className="breakdown-section">
        <h4>Priority Breakdown</h4>
        {Object.entries(stats.priority_breakdown).map(([key, value]) => (
          <div key={key} className="breakdown-row">
            <span>{key}</span>
            <span>{value}</span>
          </div>
        ))}
      </div>

      <div className="breakdown-section">
        <h4>Category Breakdown</h4>
        {Object.entries(stats.category_breakdown).map(([key, value]) => (
          <div key={key} className="breakdown-row">
            <span>{key}</span>
            <span>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DashboardStats;
