import { EVIDENCE_CATEGORIES } from '../data/evidenceData';
import { Clock, Database, ShieldCheck, MessageSquareWarning, HelpCircle, Sparkles } from 'lucide-react';

const TYPE_ICONS = {
  fact: ShieldCheck,
  witness: MessageSquareWarning,
  assumption: HelpCircle,
  conclusion: Sparkles,
};

export default function EvidenceCard({ item }) {
  const meta = EVIDENCE_CATEGORIES[item.type] || EVIDENCE_CATEGORIES.fact;
  const Icon = TYPE_ICONS[item.type] || ShieldCheck;

  return (
    <div className="kq-glass kq-glass-hover flex h-full flex-col rounded-2xl p-4">
      <div className="flex items-start justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.bgClass}`}
        >
          <Icon className="h-3 w-3" />
          {meta.label}
        </span>
        <span className="rounded-md bg-kq-bg2 px-2 py-0.5 font-mono text-[11px] font-semibold text-kq-muted">
          {item.id}
        </span>
      </div>

      <h4 className="mt-3 font-display text-sm font-bold text-kq-text">
        {item.title}
      </h4>

      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-kq-muted">
        {item.detail}
      </p>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-kq-border pt-2.5 text-[11px] text-kq-muted">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3 text-kq-secondary" />
          {item.timestamp}
        </span>
        <span className="inline-flex items-center gap-1 truncate max-w-[60%]">
          <Database className="h-3 w-3 text-kq-highlight" />
          <span className="truncate">{item.source}</span>
        </span>
      </div>
    </div>
  );
}
