import { motion } from "framer-motion";

export default function AIFeedback({ feedback }) {
  if (!feedback) {
    return (
      <div className="glass-card p-6 text-center text-slate-400">
        Analyze a profile to see recruiter feedback
      </div>
    );
  }

  const {
    aiPowered = false,
    strengths = [],
    weaknesses = [],
    redFlags = [],
    improvements = [],
    roadmap
  } = feedback;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <span>🤖</span>
          Recruiter Feedback & 30-Day Roadmap
        </h2>
        <span
          className={`text-xs px-3 py-1 rounded-full border ${
            aiPowered
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-slate-800 border-slate-700 text-slate-300"
          }`}
        >
          {aiPowered ? "AI-Powered (OpenAI)" : "Rule Engine (No AI Key Required)"}
        </span>
      </div>

      {strengths.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold text-emerald-400 mb-3">✅ Strengths</h3>
          <ul className="space-y-2">
            {strengths.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {weaknesses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-yellow-300 mb-3">⚠️ Areas for Improvement</h3>
          <ul className="space-y-2">
            {weaknesses.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                <span className="text-yellow-300 mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {redFlags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="glass-card p-6 border border-rose-500/30"
        >
          <h3 className="text-lg font-semibold text-rose-400 mb-3">🚩 Red Flags Recruiters Notice</h3>
          <ul className="space-y-2">
            {redFlags.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                <span className="text-rose-400 mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {improvements.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-cyan-400 mb-3">💡 5 Actionable Improvements</h3>
          <ol className="space-y-3">
            {improvements.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-300 flex items-start gap-3">
                <span className="flex-shrink-0 h-6 w-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-semibold">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </motion.div>
      )}

      {roadmap && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
          className="glass-card p-6 border border-cyan-500/30"
        >
          <h3 className="text-lg font-semibold text-cyan-400 mb-3">🗺️ 30-Day Improvement Roadmap</h3>
          <div className="text-sm text-slate-300 whitespace-pre-line">{roadmap}</div>
        </motion.div>
      )}
    </div>
  );
}
