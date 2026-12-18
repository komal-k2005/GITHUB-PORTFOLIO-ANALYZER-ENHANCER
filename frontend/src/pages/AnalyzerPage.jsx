import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import ScoreGauge from "../components/ScoreGauge";
import StatsCards from "../components/StatsCards";
import BreakdownChart from "../components/BreakdownChart";
import LanguagesChart from "../components/LanguagesChart";
import ActivityChart from "../components/ActivityChart";
import RoleMatchCard from "../components/RoleMatchCard";
import RepoAuditTable from "../components/RepoAuditTable";
import ProfileEnhancerCard from "../components/ProfileEnhancerCard";
import ComparisonPanel from "../components/ComparisonPanel";
import HistoryChart from "../components/HistoryChart";
import AIFeedback from "../components/AIFeedback";
import { analyzeProfile, fetchRoles } from "../api/client";

const DEMO_USERS = ["spring-projects", "gaearon", "torvalds"];

export default function AnalyzerPage() {
  const [githubUrl, setGithubUrl] = useState("");
  const [targetRole, setTargetRole] = useState("fullstack");
  const [customKeywords, setCustomKeywords] = useState("");
  const [compareMode, setCompareMode] = useState(false);
  const [compareUrl, setCompareUrl] = useState("");
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);

  const saveLocalHistory = (username, score) => {
    try {
      const key = `githire_history_${username.toLowerCase()}`;
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      const updated = [
        ...existing,
        { score, analyzedAt: new Date().toISOString() }
      ].slice(-20);
      localStorage.setItem(key, JSON.stringify(updated));
      setHistory(updated);
    } catch {
      setHistory([{ score, analyzedAt: new Date().toISOString() }]);
    }
  };

  useEffect(() => {
    fetchRoles()
      .then((data) => setRoles(data || []))
      .catch(() => {
        // Fallback options if backend isn't reachable yet
        setRoles([
          { id: "backend-java", name: "Java / Spring Boot Backend Engineer" },
          { id: "frontend-react", name: "Frontend React / TypeScript Engineer" },
          { id: "fullstack", name: "Full-Stack Software Engineer" },
          { id: "ai-ml", name: "AI / Machine Learning Engineer" },
          { id: "devops-cloud", name: "DevOps / Cloud Engineer" }
        ]);
      });
  }, []);

  const runAnalysis = async (usernameOverride) => {
    const input = (usernameOverride ?? githubUrl).trim();
    if (!input) {
      setError("Please enter a GitHub username or profile URL.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = {
        username: input,
        targetRole: targetRole || null,
        customKeywords: customKeywords.trim() || null
      };
      if (compareMode && compareUrl.trim()) {
        payload.compareUsername = compareUrl.trim();
      }
      const data = await analyzeProfile(payload);
      setResults(data);
      saveLocalHistory(data.username, data.score);
    } catch (err) {
      setError(err.message || "Failed to analyze GitHub profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runAnalysis();
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
            GitHub Portfolio Analyzer & Enhancer
          </h1>
          <p className="text-slate-400">
            Inspect real repository signals, match target roles, and generate enhanced READMEs.
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                GitHub Username or Profile URL
              </label>
              <input
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username or username"
                className="w-full px-4 py-3 rounded-lg bg-slate-900/60 border border-slate-700/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Target Role Readiness
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-lg bg-slate-900/60 border border-slate-700/60 text-slate-100 focus:outline-none focus:border-cyan-500/60"
              >
                <option value="">None (General Audit)</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Extra Job / Skill Keywords (optional, comma-separated)
            </label>
            <input
              type="text"
              value={customKeywords}
              onChange={(e) => setCustomKeywords(e.target.value)}
              placeholder="e.g., spring, kafka, redis, postgresql, kubernetes"
              className="w-full px-4 py-2.5 rounded-lg bg-slate-900/60 border border-slate-700/60 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
              disabled={loading}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={compareMode}
                onChange={(e) => setCompareMode(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-cyan-500"
                disabled={loading}
              />
              Compare with another profile
            </label>

            <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400">
              <span>Quick test:</span>
              {DEMO_USERS.map((demo) => (
                <button
                  key={demo}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setGithubUrl(demo);
                    runAnalysis(demo);
                  }}
                  className="px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/70 hover:border-cyan-500/50 text-slate-200 transition-colors"
                >
                  @{demo}
                </button>
              ))}
            </div>
          </div>

          {compareMode && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Compare With (GitHub Username or URL)
              </label>
              <input
                type="text"
                value={compareUrl}
                onChange={(e) => setCompareUrl(e.target.value)}
                placeholder="https://github.com/other-username"
                className="w-full px-4 py-3 rounded-lg bg-slate-900/60 border border-slate-700/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
                disabled={loading}
              />
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-semibold hover:from-cyan-400 hover:to-indigo-400 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? "Analyzing Repositories & Signals..." : "Analyze & Enhance Profile"}
          </button>
        </form>

        {results && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <ScoreGauge score={results.score} verdict={results.verdict} />
            <StatsCards summary={results.summary} />
            <BreakdownChart breakdown={results.breakdown} />

            <div className="grid md:grid-cols-2 gap-6">
              <LanguagesChart languages={results.summary?.languages} />
              <ActivityChart activity={results.summary?.activity} />
            </div>

            {results.roleMatch && <RoleMatchCard roleMatch={results.roleMatch} />}

            <RepoAuditTable username={results.username} repoAudits={results.repoAudits} />

            <ProfileEnhancerCard
              username={results.username}
              summary={results.summary}
              repoAudits={results.repoAudits}
              targetRole={results.roleMatch?.roleName}
            />

            {results.comparison && <ComparisonPanel comparison={results.comparison} />}

            <HistoryChart history={history} />

            <AIFeedback feedback={results.aiFeedback} />
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
