import { motion } from "framer-motion";

function scoreColor(score) {
  if (score >= 90) return "text-emerald-400";
  if (score >= 75) return "text-cyan-400";
  if (score >= 55) return "text-yellow-300";
  return "text-rose-400";
}

function ringColor(score) {
  if (score >= 90) return "stroke-emerald-400";
  if (score >= 75) return "stroke-cyan-400";
  if (score >= 55) return "stroke-yellow-300";
  return "stroke-rose-400";
}

export default function ScoreGauge({ score = 0, verdict }) {
  const normalized = Math.max(0, Math.min(100, score));
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (normalized / 100) * circumference;

  return (
    <div className="glass-card gradient-border relative p-6 md:p-8 flex flex-col md:flex-row gap-6 md:gap-10 items-center">
      <div className="relative flex-shrink-0">
        <svg width="180" height="180" className="-rotate-90">
          <circle
            cx="90"
            cy="90"
            r={radius}
            className="stroke-slate-800"
            strokeWidth="10"
            fill="transparent"
          />
          <motion.circle
            cx="90"
            cy="90"
            r={radius}
            className={`${ringColor(normalized)} drop-shadow-lg`}
            strokeWidth="10"
            fill="transparent"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.0, ease: "easeOut" }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-1">
            Portfolio
          </span>
          <span className={`text-4xl font-bold ${scoreColor(normalized)}`}>{normalized}</span>
          <span className="text-[0.7rem] text-slate-500 mt-1">out of 100</span>
        </div>
      </div>

      <div className="flex-1 space-y-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.25em] text-slate-400">
            Recruiter Verdict
          </p>
          <p className="mt-2 text-xl font-semibold text-slate-100">
            {verdict?.label || "Analyze a profile to see verdict"}
          </p>
          {verdict?.description && (
            <p className="mt-1 text-sm text-slate-400">{verdict.description}</p>
          )}
        </div>

        {verdict?.badge && (
          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-slate-900/70 border border-slate-700/70 px-3 py-1 text-xs">
            <span className="text-cyan-300 font-medium">{verdict.badge}</span>
            <span className="text-slate-400">profile band</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-xs text-slate-400 pt-2">
          <div>
            <p className="font-semibold text-slate-300 text-sm mb-1">Benchmarks</p>
            <p>75+ = interview ready</p>
            <p>90+ = top 1% profile</p>
          </div>
          <div>
            <p className="font-semibold text-slate-300 text-sm mb-1">Signals Checked</p>
            <p>READMEs, CI/CD, tests, Docker, impact & consistency</p>
          </div>
        </div>
      </div>
    </div>
  );
}
