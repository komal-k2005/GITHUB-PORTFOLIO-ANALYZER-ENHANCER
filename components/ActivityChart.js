import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function ActivityChart({ activity = [] }) {
  if (!activity || activity.length === 0) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-64 text-slate-400">
        No activity data available
      </div>
    );
  }

  const data = activity.map((item) => ({
    month: item.month,
    commits: item.commits || 0
  }));

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold mb-4">Commit Activity (Last 12 Months)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
          <XAxis
            dataKey="month"
            stroke="#94a3b8"
            style={{ fontSize: "12px" }}
            tick={{ fill: "#94a3b8" }}
          />
          <YAxis stroke="#94a3b8" style={{ fontSize: "12px" }} tick={{ fill: "#94a3b8" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(15,23,42,0.95)",
              border: "1px solid rgba(148,163,184,0.2)",
              borderRadius: "8px",
              color: "#e2e8f0"
            }}
            labelStyle={{ color: "#cbd5e1" }}
          />
          <Bar dataKey="commits" fill="#22d3ee" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
