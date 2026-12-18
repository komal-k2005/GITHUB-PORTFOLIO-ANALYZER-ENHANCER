import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip
} from "recharts";

const DIMENSIONS = [
  { key: "documentation", label: "Documentation", weight: "20%" },
  { key: "codeQuality", label: "Code Quality", weight: "20%" },
  { key: "activity", label: "Activity", weight: "15%" },
  { key: "impact", label: "Impact", weight: "15%" },
  { key: "technicalDepth", label: "Tech Depth", weight: "15%" },
  { key: "organization", label: "Organization", weight: "15%" }
];

function barColor(val) {
  if (val >= 80) return "bg-emerald-400";
  if (val >= 60) return "bg-cyan-400";
  if (val >= 40) return "bg-yellow-400";
  return "bg-rose-400";
}

export default function BreakdownChart({ breakdown }) {
  if (!breakdown) return null;

  const radarData = DIMENSIONS.map((d) => ({
    dimension: d.label,
    score: breakdown[d.key] ?? 0
  }));

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">6-Dimension Score Breakdown</h3>
        <span className="text-xs text-slate-400">Weighted Recruiter Rubric</span>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(148,163,184,0.2)" />
              <PolarAngleAxis dataKey="dimension" tick={{ fill: "#cbd5e1", fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(15,23,42,0.95)",
                  border: "1px solid rgba(148,163,184,0.2)",
                  borderRadius: "8px",
                  color: "#e2e8f0"
                }}
              />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#22d3ee"
                fill="#22d3ee"
                fillOpacity={0.28}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          {DIMENSIONS.map((d) => {
            const value = breakdown[d.key] ?? 0;
            return (
              <div key={d.key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-200 font-medium">
                    {d.label} <span className="text-slate-500">({d.weight})</span>
                  </span>
                  <span className="text-slate-300 font-semibold">{value}/100</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800/80 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor(value)} transition-all duration-500`}
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
