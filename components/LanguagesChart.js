import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

const COLORS = ["#22d3ee", "#6366f1", "#f97316", "#ec4899", "#10b981", "#facc15"];

export default function LanguagesChart({ languages = [] }) {
  if (!languages || languages.length === 0) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-64 text-slate-400">
        No language data available
      </div>
    );
  }

  const data = languages.slice(0, 6).map((lang) => ({
    name: lang.name,
    value: lang.bytes,
    percentage: lang.percentage
  }));

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold mb-4">Language Distribution</h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percentage }) => `${name} ${percentage}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(15,23,42,0.95)",
              border: "1px solid rgba(148,163,184,0.2)",
              borderRadius: "8px",
              color: "#e2e8f0"
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
        {data.map((lang, idx) => (
          <div key={lang.name} className="flex items-center gap-2">
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: COLORS[idx % COLORS.length] }}
            />
            <span className="text-slate-300">{lang.name}</span>
            <span className="text-slate-500 ml-auto">{lang.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
