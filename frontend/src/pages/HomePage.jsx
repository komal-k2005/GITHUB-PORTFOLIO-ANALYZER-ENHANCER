import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";

export default function HomePage() {
  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16 md:mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/80 border border-slate-800/60 text-xs text-slate-300 mb-6">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Spring Boot + React · Real GitHub Signals (AI Optional)
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
            GitHire
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-4 max-w-2xl mx-auto">
            Analyze & enhance your GitHub profile like a senior tech recruiter
          </p>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Inspects real READMEs, tests, CI/CD workflows, Dockerfiles, role readiness, and generates
            ready-to-use READMEs and improvement roadmaps.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/analyzer"
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-semibold hover:from-cyan-400 hover:to-indigo-400 transition-all shadow-lg shadow-cyan-500/20"
            >
              Analyze & Enhance Profile →
            </Link>
            <a
              href="#features"
              className="px-8 py-4 rounded-xl glass-card border border-slate-700/60 text-slate-200 font-semibold hover:border-cyan-500/40 transition-all"
            >
              Explore Features
            </a>
          </div>
        </motion.div>

        <div id="features" className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="glass-card p-6">
            <div className="h-12 w-12 rounded-xl bg-cyan-500/15 flex items-center justify-center mb-4 text-2xl">
              📊
            </div>
            <h3 className="text-lg font-semibold mb-2">6-Dimension Audit</h3>
            <p className="text-sm text-slate-400">
              Evaluates real README content, tests, CI/CD, Dockerfiles, activity, impact, and repo
              organization on a 0–100 scale.
            </p>
          </div>

          <div className="glass-card p-6">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/15 flex items-center justify-center mb-4 text-2xl">
              🎯
            </div>
            <h3 className="text-lg font-semibold mb-2">Role Match & Comparison</h3>
            <p className="text-sm text-slate-400">
              Check readiness for Backend Java, React Frontend, Full-Stack, AI/ML, or DevOps roles
              and compare profiles side-by-side.
            </p>
          </div>

          <div className="glass-card p-6">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/15 flex items-center justify-center mb-4 text-2xl">
              ✨
            </div>
            <h3 className="text-lg font-semibold mb-2">1-Click README Enhancer</h3>
            <p className="text-sm text-slate-400">
              Generate tailored repository README.md files, profile READMEs, bio suggestions, and a
              30-day action plan — with or without OpenAI.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
