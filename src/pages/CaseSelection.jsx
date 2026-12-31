import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderKanban, CheckCircle2, Sparkles } from 'lucide-react';
import CaseCard3D from '../components/CaseCard3D';
import { computeScoreSummary } from '../logic/scoringEngine';

function getCaseProgressPct(caseItem) {
  try {
    const key =
      caseItem.id === 'CASE-001'
        ? 'knowledge_quest_progress_v1'
        : `knowledge_quest_progress_v1_${caseItem.id}`;
    const raw = window.localStorage.getItem(key);
    if (!raw) return { pct: 0, solved: false };
    const parsed = JSON.parse(raw);
    const summary = computeScoreSummary(parsed, caseItem);
    return { pct: summary.completionPct, solved: summary.mysterySolved };
  } catch {
    return { pct: 0, solved: false };
  }
}

export default function CaseSelection({ cases, activeCaseId, onSelectCase }) {
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const perCase = Object.fromEntries(cases.map((c) => [c.id, getCaseProgressPct(c)]));
    const completed = Object.values(perCase).filter((s) => s.solved).length;
    return { perCase, completed };
  }, [cases]);

  const handleOpen = (caseId) => {
    onSelectCase(caseId);
    navigate('/mission');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <header className="kq-glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-semibold text-kq-secondary">
              <FolderKanban className="h-3.5 w-3.5" />
              MULTI-CASE REPOSITORY · 5 INDEPENDENT SCENARIOS
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-kq-text">
              3D Investigation Case Files
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-kq-muted">
              Each case maintains isolated suspects, evidence, locations, scripts, ontologies, reasoning rules, and saved progress. Flip any card to inspect dossier metrics or click to launch.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-kq-border bg-kq-bg2/80 px-4 py-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="font-mono text-xs font-bold text-kq-text">
                {stats.completed} / {cases.length} Completed
              </p>
              <p className="flex items-center gap-1 text-[11px] text-kq-muted">
                <Sparkles className="h-3 w-3 text-cyan-400" /> Independent local progress
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cases.map((item, idx) => {
          const info = stats.perCase[item.id] || { pct: 0, solved: false };
          return (
            <CaseCard3D
              key={item.id}
              item={item}
              index={idx}
              isSelected={item.id === activeCaseId}
              completionPct={info.pct}
              statusLabel={info.solved ? 'Completed' : info.pct > 0 ? 'In Progress' : 'Not Started'}
              onOpenCase={handleOpen}
            />
          );
        })}
      </div>
    </motion.div>
  );
}
