import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Sun, Moon, RotateCcw, Trash2, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function Settings({ theme, onToggleTheme, caseData, cases, onRestart }) {
  const [statusMessage, setStatusMessage] = useState('');

  const handleResetActiveCase = () => {
    onRestart();
    setStatusMessage(`Reset progress for ${caseData.code}: ${caseData.title}.`);
  };

  const handleResetAllCases = () => {
    try {
      cases.forEach((item) => {
        const key =
          item.id === 'CASE-001'
            ? 'knowledge_quest_progress_v1'
            : `knowledge_quest_progress_v1_${item.id}`;
        window.localStorage.removeItem(key);
        window.localStorage.removeItem(`knowledge_quest_board_links_v1_${item.id}`);
        window.localStorage.removeItem(`knowledge_quest_board_notes_v1_${item.id}`);
        window.localStorage.removeItem(`knowledge_quest_board_history_v1_${item.id}`);
        window.localStorage.removeItem(`knowledge_quest_custom_ontology_v1_${item.id}`);
        window.localStorage.removeItem(`knowledge_quest_custom_script_events_v1_${item.id}`);
      });
      onRestart();
      setStatusMessage('Cleared saved progress and custom notes across all 5 cases.');
    } catch {
      setStatusMessage('Unable to clear localStorage in this browser environment.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <header className="kq-glass rounded-3xl p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-kq-secondary/35 bg-kq-secondary/10 px-3 py-1 font-mono text-xs font-semibold text-kq-secondary">
          <SettingsIcon className="h-3.5 w-3.5" />
          SYSTEM CONFIGURATION
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-kq-text">Platform Settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-kq-muted">
          Manage visual theme, local case storage, and deterministic execution preferences.
        </p>
      </header>

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-4 py-3 text-xs font-semibold text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <section className="kq-glass rounded-2xl p-6">
          <h2 className="font-display text-base font-bold text-kq-text">Appearance</h2>
          <p className="mt-1 text-xs text-kq-muted">
            Switch between the Cyber Command Dark theme and Light Mode. Reduced-motion preferences are automatically respected from your OS.
          </p>
          <button
            type="button"
            onClick={onToggleTheme}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-kq-border bg-kq-bg2 px-4 py-2.5 text-xs font-semibold text-kq-text transition hover:border-kq-secondary"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" /> Switch to Light Mode
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-400" /> Switch to Dark Command Mode
              </>
            )}
          </button>
        </section>

        <section className="kq-glass rounded-2xl p-6">
          <h2 className="font-display text-base font-bold text-kq-text">Case Progress &amp; Storage</h2>
          <p className="mt-1 text-xs text-kq-muted">
            All investigation progress, custom ontology nodes, and board links are stored locally in your browser.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleResetActiveCase}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
            >
              <RotateCcw className="h-4 w-4" /> Reset {caseData.code}
            </button>
            <button
              type="button"
              onClick={handleResetAllCases}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-4 w-4" /> Reset All 5 Cases
            </button>
          </div>
        </section>
      </div>

      <section className="kq-glass rounded-2xl p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-kq-text">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Execution &amp; API Transparency
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-kq-muted">
          KNOWLEDGE QUEST runs 100% locally in your browser using deterministic JavaScript symbolic reasoning (forward chaining, backward chaining, ontology traversal, and contradiction detection). No external LLM API keys or cloud services are required.
        </p>
      </section>
    </motion.div>
  );
}
