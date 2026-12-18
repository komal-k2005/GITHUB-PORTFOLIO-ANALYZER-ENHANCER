import { useState } from "react";
import { Sparkles, Check, X, Copy, Download, ExternalLink } from "lucide-react";
import { generateRepoReadme } from "../api/client";

function SignalPill({ active, label }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.68rem] border ${
        active
          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
          : "bg-slate-800/80 border-slate-700/70 text-slate-500"
      }`}
    >
      {active ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
      {label}
    </span>
  );
}

export default function RepoAuditTable({ username, repoAudits = [] }) {
  const [generatingRepo, setGeneratingRepo] = useState(null);
  const [modalData, setModalData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  if (!repoAudits || repoAudits.length === 0) return null;

  const handleGenerate = async (repo) => {
    setGeneratingRepo(repo.name);
    setError(null);
    try {
      const res = await generateRepoReadme({
        username,
        repoName: repo.name,
        description: repo.description,
        language: repo.language,
        topics: repo.topics || [],
        homepage: repo.homepage || "",
        hasTests: repo.hasTests,
        hasCi: repo.hasCi,
        hasDocker: repo.hasDocker,
        hasLicense: repo.hasLicense
      });
      setModalData({ repoName: repo.name, ...res });
      setCopied(false);
    } catch (err) {
      setError(err.message || "Failed to generate README");
    } finally {
      setGeneratingRepo(null);
    }
  };

  const handleCopy = async () => {
    if (!modalData?.markdown) return;
    await navigator.clipboard.writeText(modalData.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!modalData?.markdown) return;
    const blob = new Blob([modalData.markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${modalData.repoName}-README.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass-card p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">
            Repository Health Audit & 1-Click README Enhancer
          </h3>
          <p className="text-xs text-slate-400">
            Real file-tree checks for README, automated tests, CI/CD workflows, Docker, and license.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {repoAudits.map((repo) => (
          <div
            key={repo.name}
            className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-cyan-300 hover:underline inline-flex items-center gap-1"
                >
                  {repo.name} <ExternalLink className="h-3.5 w-3.5" />
                </a>
                {repo.pinned && (
                  <span className="text-[0.65rem] px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300">
                    Pinned
                  </span>
                )}
                {repo.language && (
                  <span className="text-[0.65rem] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {repo.language}
                  </span>
                )}
                <span className="text-xs text-slate-400">
                  ★ {repo.stars} · Health{" "}
                  <strong
                    className={
                      repo.healthScore >= 75
                        ? "text-emerald-400"
                        : repo.healthScore >= 50
                        ? "text-yellow-300"
                        : "text-rose-400"
                    }
                  >
                    {repo.healthScore}/100
                  </strong>
                </span>
              </div>

              <p className="text-xs text-slate-400">
                {repo.description || "No repository description provided."}
              </p>

              <div className="flex flex-wrap gap-1.5">
                <SignalPill active={repo.hasReadme} label="README" />
                <SignalPill active={repo.hasTests} label="Tests" />
                <SignalPill active={repo.hasCi} label="CI/CD" />
                <SignalPill active={repo.hasDocker} label="Docker" />
                <SignalPill active={repo.hasLicense} label="License" />
                <SignalPill active={Boolean(repo.homepage)} label="Live Demo" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleGenerate(repo)}
              disabled={generatingRepo === repo.name}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 border border-cyan-500/40 text-xs font-semibold text-cyan-300 hover:from-cyan-500/30 hover:to-indigo-500/30 transition-all disabled:opacity-50 self-start lg:self-center"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {generatingRepo === repo.name ? "Generating..." : "Enhance README.md"}
            </button>
          </div>
        ))}
      </div>

      {modalData && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card border border-cyan-500/30 max-w-3xl w-full max-h-[85vh] flex flex-col p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="font-semibold text-slate-100">
                  Generated README.md for {modalData.repoName}
                </h4>
                <p className="text-xs text-slate-400">
                  Source: {modalData.aiPowered ? "AI-Generated" : "Smart Template Engine"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalData(null)}
                className="text-slate-400 hover:text-slate-200 text-sm px-2 py-1"
              >
                Close
              </button>
            </div>

            <pre className="flex-1 overflow-auto rounded-xl bg-slate-950/90 border border-slate-800 p-4 text-xs text-slate-200 whitespace-pre-wrap font-mono">
              {modalData.markdown}
            </pre>

            <div className="flex items-center justify-end gap-3 mt-4">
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" /> Download README.md
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
