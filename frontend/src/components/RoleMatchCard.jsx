import { CheckCircle2, AlertCircle, Target } from "lucide-react";

export default function RoleMatchCard({ roleMatch }) {
  if (!roleMatch) return null;

  const { roleName, matchScore, matchedSkills = [], missingSkills = [], recommendations = [] } = roleMatch;
  const badgeColor =
    matchScore >= 75
      ? "text-emerald-400 border-emerald-500/40 bg-emerald-500/15"
      : matchScore >= 50
      ? "text-yellow-300 border-yellow-500/40 bg-yellow-500/15"
      : "text-rose-400 border-rose-500/40 bg-rose-500/15";

  return (
    <div className="glass-card p-6 border border-cyan-500/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <Target className="h-5 w-5 text-cyan-400" />
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Target Role Readiness</h3>
            <p className="text-xs text-slate-400">{roleName}</p>
          </div>
        </div>
        <span className={`px-3.5 py-1.5 rounded-full border text-sm font-semibold self-start ${badgeColor}`}>
          {matchScore}% Match
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="rounded-xl bg-slate-900/50 border border-slate-800 p-4">
          <p className="text-xs font-semibold text-emerald-400 mb-2 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" /> Matched Skills ({matchedSkills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {matchedSkills.length > 0 ? (
              matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-full text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">None detected yet</span>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-slate-900/50 border border-slate-800 p-4">
          <p className="text-xs font-semibold text-rose-400 mb-2 flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4" /> Missing Signals ({missingSkills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {missingSkills.length > 0 ? (
              missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-full text-xs bg-rose-500/15 text-rose-300 border border-rose-500/30"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-emerald-300">All target skills covered!</span>
            )}
          </div>
        </div>
      </div>

      {recommendations.length > 0 && (
        <div className="space-y-1.5 text-xs text-slate-300">
          <p className="font-semibold text-slate-200">Role-Specific Recommendations:</p>
          <ul className="space-y-1">
            {recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-cyan-400">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
