import { ExternalLink, Users, GitFork, Star, Calendar } from "lucide-react";

export default function StatsCards({ summary }) {
  const {
    user,
    repoCount = 0,
    pinnedCount = 0,
    totalStars = 0,
    totalForks = 0,
    primaryLanguages = [],
    lastActive,
    avgCommitsPerMonth,
    exactDataFromGraphQl
  } = summary || {};

  const lastActiveLabel = lastActive ? new Date(lastActive).toLocaleDateString() : "N/A";

  return (
    <div className="space-y-4">
      {user && (
        <div className="glass-card p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div className="flex items-center gap-4">
            {user.avatarUrl && (
              <img
                src={user.avatarUrl}
                alt={user.login}
                className="h-14 w-14 rounded-2xl border border-slate-700/70 object-cover"
              />
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-semibold text-slate-100">
                  {user.name || user.login}
                </h2>
                <span className="text-xs text-slate-400">@{user.login}</span>
                <span
                  className={`text-[0.65rem] px-2 py-0.5 rounded-full border ${
                    exactDataFromGraphQl
                      ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                      : "bg-slate-800 border-slate-700 text-slate-300"
                  }`}
                >
                  {exactDataFromGraphQl ? "Exact GraphQL Signals" : "REST + Events Signals"}
                </span>
              </div>
              {user.bio && <p className="text-sm text-slate-400 mt-1">{user.bio}</p>}
              <div className="flex items-center gap-4 text-xs text-slate-400 mt-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {user.followers} followers · {user.following} following
                </span>
                {user.location && <span>{user.location}</span>}
              </div>
            </div>
          </div>

          {user.htmlUrl && (
            <a
              href={user.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/70 border border-slate-700/60 text-xs text-slate-200 hover:border-cyan-500/50 transition-colors self-start sm:self-center"
            >
              View GitHub <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="glass-card p-4">
          <p className="text-xs text-slate-400 mb-1">Original Repos</p>
          <p className="text-2xl font-semibold">{repoCount}</p>
          <p className="mt-1 text-[0.7rem] text-slate-500">
            {pinnedCount} pinned, {primaryLanguages.length} top languages
          </p>
        </div>

        <div className="glass-card p-4">
          <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-yellow-400" /> Stars & Forks
          </p>
          <p className="text-2xl font-semibold">{totalStars}</p>
          <p className="mt-1 text-[0.7rem] text-slate-500 inline-flex items-center gap-1">
            <GitFork className="h-3 w-3" /> {totalForks} forks across original repos
          </p>
        </div>

        <div className="glass-card p-4">
          <p className="text-xs text-slate-400 mb-1">Monthly Activity</p>
          <p className="text-2xl font-semibold">
            {avgCommitsPerMonth != null ? avgCommitsPerMonth.toFixed(1) : "–"}
          </p>
          <p className="mt-1 text-[0.7rem] text-slate-500">avg commits / month (12m)</p>
        </div>

        <div className="glass-card p-4">
          <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-emerald-400" /> Last Active
          </p>
          <p className="text-2xl font-semibold text-emerald-400">{lastActiveLabel}</p>
          <p className="mt-1 text-[0.7rem] text-slate-500">Recent activity boosts trust</p>
        </div>
      </div>
    </div>
  );
}
