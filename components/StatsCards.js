export default function StatsCards({ summary }) {
  const {
    repoCount = 0,
    pinnedCount = 0,
    totalStars = 0,
    totalForks = 0,
    primaryLanguages = [],
    lastActive,
    avgCommitsPerMonth
  } = summary || {};

  const lastActiveLabel = lastActive
    ? new Date(lastActive).toLocaleDateString()
    : "N/A";

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
      <div className="glass-card p-4">
        <p className="text-xs text-slate-400 mb-1">Public Repos</p>
        <p className="text-2xl font-semibold">{repoCount}</p>
        <p className="mt-1 text-[0.7rem] text-slate-500">
          {pinnedCount} pinned, {primaryLanguages.length} primary languages
        </p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-400 mb-1">Stars & Forks</p>
        <p className="text-2xl font-semibold">{totalStars}</p>
        <p className="mt-1 text-[0.7rem] text-slate-500">{totalForks} forks across repos</p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-400 mb-1">Activity</p>
        <p className="text-2xl font-semibold">
          {avgCommitsPerMonth != null ? avgCommitsPerMonth.toFixed(1) : "–"}
        </p>
        <p className="mt-1 text-[0.7rem] text-slate-500">avg commits / month (last year)</p>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-slate-400 mb-1">Last Active</p>
        <p className="text-2xl font-semibold text-emerald-400">{lastActiveLabel}</p>
        <p className="mt-1 text-[0.7rem] text-slate-500">
          Consistency is a strong recruiter signal
        </p>
      </div>
    </div>
  );
}

