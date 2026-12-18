import { useState } from "react";
import { UserCheck, Copy, Download, Sparkles } from "lucide-react";
import { generateProfileReadme } from "../api/client";

export default function ProfileEnhancerCard({ username, summary, repoAudits = [], targetRole }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await generateProfileReadme({
        username,
        displayName: summary?.user?.name || username,
        targetRole: targetRole || "Software Engineer",
        topLanguages: (summary?.primaryLanguages || []).map((l) => l.name),
        topRepoNames: repoAudits.slice(0, 6).map((r) => r.name)
      });
      setResult(res);
      setCopied(false);
    } catch (err) {
      setError(err.message || "Failed to generate profile README");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.markdown) return;
    await navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result?.markdown) return;
    const blob = new Blob([result.markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${username}-profile-README.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass-card p-6 border border-indigo-500/25">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <UserCheck className="h-5 w-5 text-indigo-400" />
          <div>
            <h3 className="text-lg font-semibold text-slate-100">
              Profile README & Bio Enhancer
            </h3>
            <p className="text-xs text-slate-400">
              Generate a ready-to-use <code className="text-cyan-300">{username}/{username}</code> profile README and bio.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 self-start sm:self-center"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {loading ? "Generating..." : "Generate Profile README"}
        </button>
      </div>

      {error && (
        <div className="mb-3 p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 mt-4">
          <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4">
            <p className="text-xs font-semibold text-cyan-300 mb-1">Suggested GitHub Bio:</p>
            <p className="text-sm text-slate-200">{result.suggestedBio}</p>
          </div>

          <pre className="max-h-72 overflow-auto rounded-xl bg-slate-950/90 border border-slate-800 p-4 text-xs text-slate-200 whitespace-pre-wrap font-mono">
            {result.markdown}
          </pre>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
            >
              <Copy className="h-3.5 w-3.5" /> {copied ? "Copied!" : "Copy Markdown"}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-500/20 border border-indigo-500/40 text-xs font-semibold text-indigo-300"
            >
              <Download className="h-3.5 w-3.5" /> Download README.md
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
