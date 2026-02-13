import { motion } from "framer-motion";
import Link from "next/link";
import Layout from "@/components/Layout";

export default function Home() {
  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 md:mb-24"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/80 border border-slate-800/60 text-xs text-slate-300 mb-6">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            AI-Powered GitHub Portfolio Analysis
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
            GitHire
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-4 max-w-2xl mx-auto">
            Get your GitHub profile scored like a FAANG recruiter
          </p>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            AI analyzes your repositories, documentation, activity, and technical depth to generate
            an objective portfolio score with actionable feedback.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/analyzer"
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-semibold hover:from-cyan-400 hover:to-indigo-400 transition-all shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40"
            >
              Analyze Your Profile →
            </Link>
            <a
              href="#features"
              className="px-8 py-4 rounded-xl glass-card border border-slate-700/60 text-slate-200 font-semibold hover:border-cyan-500/40 transition-all"
            >
              Learn More
            </a>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div id="features" className="grid md:grid-cols-3 gap-6 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 flex items-center justify-center mb-4">
              <span className="text-2xl">📊</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">Portfolio Score</h3>
            <p className="text-sm text-slate-400">
              Get a 0-100 score across documentation, code quality, activity, impact, and technical
              depth.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
              <span className="text-2xl">🤖</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">AI Recruiter Feedback</h3>
            <p className="text-sm text-slate-400">
              Receive strengths, weaknesses, red flags, and 5 actionable improvements from an AI
              trained on recruiter patterns.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-6"
          >
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-4">
              <span className="text-2xl">🚀</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">Improvement Roadmap</h3>
            <p className="text-sm text-slate-400">
              Get a personalized 30-day plan to boost your score and become interview-ready.
            </p>
          </motion.div>
        </div>

        {/* How It Works */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-8 md:p-12 mb-16"
        >
          <h2 className="text-3xl font-bold mb-8 text-center">How It Works</h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 flex items-center justify-center font-bold text-sm">
                1
              </div>
              <div>
                <h3 className="font-semibold mb-1">Enter Your GitHub URL</h3>
                <p className="text-sm text-slate-400">
                  Paste your GitHub profile link (e.g., https://github.com/username)
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div>
                <h3 className="font-semibold mb-1">AI Analysis</h3>
                <p className="text-sm text-slate-400">
                  Our system fetches your repos, commits, languages, READMEs, and analyzes them
                  using GitHub API + OpenAI.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 flex items-center justify-center font-bold text-sm">
                3
              </div>
              <div>
                <h3 className="font-semibold mb-1">Get Your Score & Feedback</h3>
                <p className="text-sm text-slate-400">
                  Receive your portfolio score, recruiter verdict, strengths, weaknesses, and
                  improvement suggestions.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-center"
        >
          <Link
            href="/analyzer"
            className="inline-block px-10 py-5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-semibold text-lg hover:from-cyan-400 hover:to-indigo-400 transition-all shadow-lg shadow-cyan-500/30"
          >
            Start Analyzing →
          </Link>
        </motion.div>
      </div>
    </Layout>
  );
}
