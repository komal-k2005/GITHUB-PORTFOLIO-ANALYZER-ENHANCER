import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function HistoryChart({ history = [] }) {
  if (!history || history.length === 0) return null;

  const data = history.map((item) => ({
    date: new Date(item.analyzedAt).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }),
    score: item.score
  }));

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Score History Trend</h3>
          <p className="text-xs text-slate-400">
            Persisted snapshots in Spring Boot JPA ({history.length} saved runs)
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
          <XAxis dataKey="date" stroke="#94a3b8" style={{ fontSize: "11px" }} tick={{ fill: "#94a3b8" }} />
          <YAxis domain={[0, 100]} stroke="#94a3b8" style={{ fontSize: "11px" }} tick={{ fill: "#94a3b8" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(15,23,42,0.95)",
              border: "1px solid rgba(148,163,184,0.2)",
              borderRadius: "8px",
              color: "#e2e8f0"
            }}
          />
          <Line type="monotone" dataKey="score" stroke="#22d3ee" strokeWidth={2.5} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
