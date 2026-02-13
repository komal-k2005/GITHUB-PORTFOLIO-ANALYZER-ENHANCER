import { useState } from "react";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import ScoreGauge from "@/components/ScoreGauge";
import StatsCards from "@/components/StatsCards";
import LanguagesChart from "@/components/LanguagesChart";
import ActivityChart from "@/components/ActivityChart";
import AIFeedback from "@/components/AIFeedback";

function getVerdict(score) {
  if (score >= 90) {
    return {
      label: "🏆 Top 1% Profile",
      description: "Exceptional portfolio. FAANG-ready with strong documentation, impact, and technical depth.",
      badge: "Elite"
    };
  }
  if (score >= 75) {
    return {
      label: "🟢 Interview Ready",
      description: "Strong profile. Ready for technical interviews at top tech companies.",
      badge: "Strong"
    };
  }
  if (score >= 55) {
    return {
      label: "🟡 Improving",
      description: "Good foundation but needs improvement in key areas to be recruiter-ready.",
      badge: "Developing"
    };
  }
  return {
    label: "🔴 Not Ready",
    description: "Profile needs significant work. Focus on documentation, real projects, and consistency.",
    badge: "Needs Work"
  };
}

export default function Analyzer() {
  const [githubUrl, setGithubUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareUrl, setCompareUrl] = useState("");

  const extractUsername = (url) => {
    const match = url.match(/github\.com\/([^\/\s]+)/);
    return match ? match[1] : url.trim();
  };

  const handleAnalyze = async () => {
    if (!githubUrl.trim()) {
      setError("Please enter a GitHub profile URL");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const username = extractUsername(githubUrl);
      const body = { username };

      if (compareMode && compareUrl.trim()) {
        body.compareUsername = extractUsername(compareUrl);
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Analysis failed");
      }

      const data = await res.json();
      setResults(data);
    } catch (err) {
      setError(err.message || "Failed to analyze profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
            GitHub Portfolio Analyzer
          </h1>
          <p className="text-slate-400">
            Enter your GitHub profile URL to get an AI-powered recruiter analysis
          </p>
        </motion.div>

        {/* Input Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 mb-8"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                GitHub Profile URL
              </label>
              <input
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username"
                className="w-full px-4 py-3 rounded-lg bg-slate-900/60 border border-slate-700/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 transition-colors"
                disabled={loading}
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="compare"
                checked={compareMode}
                onChange={(e) => setCompareMode(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500"
                disabled={loading}
              />
              <label htmlFor="compare" className="text-sm text-slate-300">
                Compare with another profile (optional)
              </label>
            </div>

            {compareMode && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Compare With (GitHub URL)
                </label>
                <input
                  type="text"
                  value={compareUrl}
                  onChange={(e) => setCompareUrl(e.target.value)}
                  placeholder="https://github.com/other-username"
                  className="w-full px-4 py-3 rounded-lg bg-slate-900/60 border border-slate-700/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 transition-colors"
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
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-semibold hover:from-cyan-400 hover:to-indigo-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Analyzing...
                </>
              ) : (
                "Analyze Profile"
              )}
            </button>
          </div>
        </motion.div>

        {/* Results */}
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Score Card */}
            <ScoreGauge score={results.score} verdict={getVerdict(results.score)} />

            {/* Stats Cards */}
            <StatsCards summary={results.summary} />

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6">
              <LanguagesChart languages={results.summary?.languages} />
              <ActivityChart activity={results.summary?.activity} />
            </div>

            {/* AI Feedback */}
            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <span>🤖</span>
                AI Recruiter Feedback
              </h2>
              <AIFeedback feedback={results.aiFeedback} />
            </div>

            {/* Comparison Results */}
            {results.comparison && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 border border-indigo-500/30"
              >
                <h3 className="text-xl font-semibold mb-4 text-indigo-400">Profile Comparison</h3>
                <div className="text-sm text-slate-300 whitespace-pre-line">
                  {results.comparison}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
