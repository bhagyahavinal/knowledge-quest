import { Menu, Sun, Moon, Trophy, CheckCircle2, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar({
  onOpenMobile,
  scoreSummary,
  theme,
  onToggleTheme,
  caseData,
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-kq-border bg-kq-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile menu button + current mission */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open navigation menu"
            className="rounded-xl border border-kq-border bg-kq-card p-2 text-kq-text transition hover:border-kq-primary/50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <span className="font-display text-sm font-bold tracking-wide text-kq-text">
              KNOWLEDGE QUEST
            </span>
          </Link>

          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="flex items-center gap-1.5 rounded-full border border-kq-secondary/30 bg-kq-secondary/10 px-3 py-1 text-xs font-semibold text-kq-secondary">
              <Compass className="h-3.5 w-3.5" />
              {caseData.code}
            </span>
            <span className="truncate text-sm font-medium text-kq-muted">
              {caseData.title} — {caseData.subtitle}
            </span>
          </div>
        </div>

        {/* Right: Progress + Score + Theme toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Progress indicator */}
          <div className="hidden items-center gap-2 rounded-xl border border-kq-border bg-kq-card px-3 py-1.5 md:flex">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-700/40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-kq-primary to-kq-secondary transition-all duration-500"
                  style={{ width: `${scoreSummary.completionPct}%` }}
                />
              </div>
              <span className="font-mono text-xs font-semibold text-kq-text">
                {scoreSummary.completionPct}%
              </span>
            </div>
          </div>

          {/* Score pill */}
          <Link
            to="/results"
            className="flex items-center gap-2 rounded-xl border border-kq-primary/35 bg-kq-primary/12 px-3 py-1.5 text-xs font-semibold text-kq-text transition hover:border-kq-primary hover:bg-kq-primary/20"
            title="View Results & Achievements"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono">{scoreSummary.totalScore}</span>
            <span className="hidden text-kq-muted sm:inline">/ 100 pts</span>
          </Link>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-kq-border bg-kq-card text-kq-muted transition hover:border-kq-primary/50 hover:text-kq-text"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
