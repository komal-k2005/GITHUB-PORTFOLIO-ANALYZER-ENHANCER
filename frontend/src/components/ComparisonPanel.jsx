import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
  Tooltip
} from "recharts";

const DIMENSIONS = [
  { key: "documentation", label: "Documentation" },
  { key: "codeQuality", label: "Code Quality" },
  { key: "activity", label: "Activity" },
  { key: "impact", label: "Impact" },
  { key: "technicalDepth", label: "Tech Depth" },
  { key: "organization", label: "Organization" }
];

export default function ComparisonPanel({ comparison }) {
  if (!comparison) return null;

  const radarData = DIMENSIONS.map((d) => ({
    dimension: d.label,
    [comparison.primaryUsername]: comparison.primaryBreakdown?.[d.key] ?? 0,
    [comparison.compareUsername]: comparison.compareBreakdown?.[d.key] ?? 0
  }));

  return (
    <div className="glass-card p-6 border border-indigo-500/30 space-y-5">
      <div>
        <h3 className="text-xl font-semibold text-indigo-400">
          Profile Comparison: {comparison.primaryUsername} vs {comparison.compareUsername}
        </h3>
        <p className="text-sm text-slate-300 mt-1">{comparison.summary}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div className="h-72">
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
              <Legend />
              <Radar
                name={comparison.primaryUsername}
                dataKey={comparison.primaryUsername}
                stroke="#22d3ee"
                fill="#22d3ee"
                fillOpacity={0.25}
              />
              <Radar
                name={comparison.compareUsername}
                dataKey={comparison.compareUsername}
                stroke="#818cf8"
                fill="#818cf8"
                fillOpacity={0.25}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2">Metric</th>
                <th className="py-2 text-cyan-300">{comparison.primaryUsername}</th>
                <th className="py-2 text-indigo-300">{comparison.compareUsername}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-200">
              <tr>
                <td className="py-2 font-medium">Overall Score</td>
                <td className="py-2 font-semibold">{comparison.primaryScore}/100</td>
                <td className="py-2 font-semibold">{comparison.compareScore}/100</td>
              </tr>
              <tr>
                <td className="py-2">Original Repos</td>
                <td className="py-2">{comparison.primaryRepoCount}</td>
                <td className="py-2">{comparison.compareRepoCount}</td>
              </tr>
              <tr>
                <td className="py-2">Total Stars</td>
                <td className="py-2">{comparison.primaryTotalStars}</td>
                <td className="py-2">{comparison.compareTotalStars}</td>
              </tr>
              {DIMENSIONS.map((d) => (
                <tr key={d.key}>
                  <td className="py-2 text-slate-400">{d.label}</td>
                  <td className="py-2">{comparison.primaryBreakdown?.[d.key] ?? 0}</td>
                  <td className="py-2">{comparison.compareBreakdown?.[d.key] ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
