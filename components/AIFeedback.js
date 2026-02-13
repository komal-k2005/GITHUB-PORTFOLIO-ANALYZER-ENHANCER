import { motion } from "framer-motion";

export default function AIFeedback({ feedback }) {
  if (!feedback) {
    return (
      <div className="glass-card p-6 text-center text-slate-400">
        Analyze a profile to see AI recruiter feedback
      </div>
    );
  }

  const { strengths = [], weaknesses = [], redFlags = [], improvements = [], roadmap } = feedback;

  return (
    <div className="space-y-6">
      {/* Strengths */}
      {strengths.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">✅</span>
            <h3 className="text-lg font-semibold text-emerald-400">Strengths</h3>
          </div>
          <ul className="space-y-2">
            {strengths.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                <span className="text-emerald-400 mt-1">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Weaknesses */}
      {weaknesses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">⚠️</span>
            <h3 className="text-lg font-semibold text-yellow-300">Areas for Improvement</h3>
          </div>
          <ul className="space-y-2">
            {weaknesses.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                <span className="text-yellow-300 mt-1">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Red Flags */}
      {redFlags && redFlags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 border border-rose-500/30"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🚩</span>
            <h3 className="text-lg font-semibold text-rose-400">Red Flags Recruiters Notice</h3>
          </div>
          <ul className="space-y-2">
            {redFlags.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                <span className="text-rose-400 mt-1">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Improvements */}
      {improvements.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">💡</span>
            <h3 className="text-lg font-semibold text-cyan-400">5 Actionable Improvements</h3>
          </div>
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

      {/* Roadmap */}
      {roadmap && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6 border border-cyan-500/30"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🗺️</span>
            <h3 className="text-lg font-semibold text-cyan-400">30-Day Improvement Roadmap</h3>
          </div>
          <div className="text-sm text-slate-300 whitespace-pre-line">{roadmap}</div>
        </motion.div>
      )}
    </div>
  );
}
