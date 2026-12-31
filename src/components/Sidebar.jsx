import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  ListOrdered,
  Network,
  BrainCircuit,
  Trophy,
  BookOpen,
  X,
  RotateCcw,
  ShieldAlert,
  Presentation,
  ClipboardList,
  Bot,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
  { path: '/cases', label: 'Case Files', icon: FolderKanban, badge: 'briefing' },
  { path: '/investigation', label: 'Investigation Board', icon: ClipboardList, badge: null },
  { path: '/script-lab', label: 'Script Lab', icon: ListOrdered, badge: 'script' },
  { path: '/ontology', label: 'Ontology Explorer', icon: Network, badge: 'ontology' },
  { path: '/reasoning', label: 'AI Reasoning Centre', icon: BrainCircuit, badge: 'reasoning' },
  { path: '/assistant', label: 'AI Assistant', icon: Bot, badge: null },
  { path: '/results', label: 'Results', icon: Trophy, badge: 'results' },
  { path: '/learn', label: 'Learning Centre', icon: BookOpen, badge: null },
  { path: '/settings', label: 'Settings', icon: Settings, badge: null },
];

export default function Sidebar({
  mobileOpen,
  onCloseMobile,
  collapsed = false,
  onToggleCollapse,
  progress,
  scoreSummary,
  onRestart,
  onStartDemo,
  caseData,
  cases,
  onSelectCase,
}) {
  const isBadgeDone = (key) => {
    switch (key) {
      case 'briefing':
        return progress.briefingReviewed;
      case 'script':
        return progress.scriptSolved;
      case 'ontology':
        return (progress.inspectedNodeIds?.length || 0) >= 4;
      case 'reasoning':
        return progress.reasoningRun;
      case 'results':
        return scoreSummary.mysterySolved;
      default:
        return false;
    }
  };

  const renderNavContent = (isCollapsed) => (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-kq-border px-4 py-4">
        <Link to="/" onClick={onCloseMobile} className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-kq-primary via-kq-highlight to-kq-secondary shadow-glow-indigo">
            <ShieldAlert className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold tracking-wider text-kq-text">
                KNOWLEDGE QUEST
              </div>
              <div className="text-[11px] font-medium text-kq-muted">
                AI Command Centre
              </div>
            </div>
          )}
        </Link>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-lg p-1.5 text-kq-muted hover:bg-kq-primary/10 hover:text-kq-text lg:inline-flex"
          >
            {isCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-kq-muted hover:bg-kq-primary/10 hover:text-kq-text lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Mission Status Pill */}
      {!isCollapsed && (
        <div className="mx-3.5 mt-3.5 rounded-xl border border-kq-primary/25 bg-kq-primary/10 px-3 py-2.5">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-kq-highlight">
            <span>Active Case</span>
            <span>{scoreSummary.completionPct}%</span>
          </div>
          <Link to="/mission" className="mt-1 block truncate text-xs font-semibold text-kq-text hover:text-kq-secondary">
            {caseData.code}: {caseData.title}
          </Link>
          <label className="mt-2 block text-[10px] font-semibold uppercase tracking-wide text-kq-muted">
            Select investigation
            <select
              aria-label="Select investigation case"
              value={caseData.id}
              onChange={(event) => onSelectCase(event.target.value)}
              className="mt-1 w-full rounded-lg border border-kq-border bg-kq-bg2 px-2 py-1 text-xs normal-case tracking-normal text-kq-text"
            >
              {cases.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code}: {item.title}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-700/40">
            <div
              className="h-full rounded-full bg-gradient-to-r from-kq-primary via-kq-secondary to-kq-highlight transition-all duration-500"
              style={{ width: `${scoreSummary.completionPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="mt-3 flex-1 space-y-1 overflow-y-auto px-2.5 pb-4" aria-label="Main navigation">
        {NAV_ITEMS.map(({ path, label, icon: Icon, badge }) => {
          const done = badge ? isBadgeDone(badge) : false;
          return (
            <NavLink
              key={path}
              to={path}
              onClick={onCloseMobile}
              title={isCollapsed ? label : undefined}
              className={({ isActive }) =>
                `group flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-between px-3'} rounded-xl py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-kq-primary/20 to-kq-secondary/10 text-kq-text shadow-sm ring-1 ring-kq-primary/40'
                    : 'text-kq-muted hover:bg-kq-primary/10 hover:text-kq-text'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive
                          ? 'text-kq-secondary'
                          : 'text-kq-muted group-hover:text-kq-highlight'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{label}</span>}
                  </span>
                  {!isCollapsed && badge && done && (
                    <span
                      title="Completed"
                      className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(34,197,94,0.8)]"
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Demo Mode, Score & Restart */}
      {!isCollapsed && (
        <div className="space-y-2 border-t border-kq-border p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-kq-muted">Total Score</span>
            <span className="font-mono font-semibold text-kq-secondary">
              {scoreSummary.totalScore} / 100
            </span>
          </div>
          {onStartDemo && (
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onStartDemo();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-kq-highlight/40 bg-kq-highlight/15 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-kq-highlight/25 dark:text-kq-highlight"
            >
              <Presentation className="h-3.5 w-3.5" />
              Guided Demo Mode
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onRestart();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-kq-border bg-kq-card px-3 py-2 text-xs font-medium text-kq-muted transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart Mission
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-kq-border bg-kq-bg2/85 backdrop-blur-xl transition-all duration-300 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-kq-border bg-kq-bg2 shadow-2xl">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
