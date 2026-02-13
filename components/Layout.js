import Link from "next/link";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-8 py-5 border-b border-slate-800/60 bg-black/40 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-2xl bg-gradient-to-tr from-cyan-400 via-sky-500 to-indigo-500 flex items-center justify-center text-xs font-bold">
            GH
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-semibold tracking-tight">GitHire</span>
            <span className="text-xs text-slate-400">AI GitHub Portfolio Analyzer</span>
          </div>
        </Link>

        <nav className="flex items-center gap-6 text-sm text-slate-300">
          <Link href="/analyzer" className="hover:text-cyan-400 transition-colors">
            Analyzer
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-cyan-400 transition-colors"
          >
            GitHub
          </a>
        </nav>
      </header>

      <main className="flex-1 px-4 md:px-8 py-6 md:py-10 max-w-6xl mx-auto w-full">
        {children}
      </main>

      <footer className="px-8 py-4 text-xs text-slate-500 border-t border-slate-800/60 bg-black/40 backdrop-blur-xl">
        GitHire · AI-powered GitHub portfolio scoring for students & early-career engineers.
      </footer>
    </div>
  );
}

