import { Link, useLocation } from "react-router-dom";

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col hero-glow">
      <header className="flex items-center justify-between px-6 md:px-8 py-4 border-b border-slate-800/60 bg-black/40 backdrop-blur-xl sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-2xl bg-gradient-to-tr from-cyan-400 via-sky-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-slate-950">
            GH
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-semibold tracking-tight text-slate-100">GitHire</span>
            <span className="text-xs text-slate-400">Spring Boot · React Portfolio Analyzer</span>
          </div>
        </Link>

        <nav className="flex items-center gap-6 text-sm text-slate-300">
          <Link
            to="/"
            className={`hover:text-cyan-400 transition-colors ${
              location.pathname === "/" ? "text-cyan-400 font-medium" : ""
            }`}
          >
            Home
          </Link>
          <Link
            to="/analyzer"
            className={`hover:text-cyan-400 transition-colors ${
              location.pathname === "/analyzer" ? "text-cyan-400 font-medium" : ""
            }`}
          >
            Analyzer & Enhancer
          </Link>
        </nav>
      </header>

      <main className="flex-1 px-4 md:px-8 py-6 md:py-10 max-w-6xl mx-auto w-full">
        {children}
      </main>

      <footer className="px-8 py-4 text-xs text-slate-500 border-t border-slate-800/60 bg-black/40 backdrop-blur-xl text-center">
        GitHire · Spring Boot + React GitHub Portfolio Analyzer & Enhancer (AI optional).
      </footer>
    </div>
  );
}
