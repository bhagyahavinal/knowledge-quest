import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertTriangle, ChevronLeft, ChevronRight, Sparkles, Database } from 'lucide-react';
import { runReasoningEngine } from '../logic/reasoningEngine';

export default function Timeline3D({ events, caseData, showTimes }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const analysis = useMemo(
    () =>
      runReasoningEngine({
        evidence: caseData.evidence,
        suspects: caseData.suspects,
        nodes: caseData.ontologyNodes,
        edges: caseData.ontologyEdges,
        events: caseData.events,
        mission: caseData,
        rules: caseData.rules,
        displayRules: caseData.displayRules,
      }),
    [caseData]
  );

  const selectedEvent = events[selectedIndex] || events[0];

  const relatedEvidence = useMemo(() => {
    if (!selectedEvent) return [];
    const tokens = `${selectedEvent.title} ${selectedEvent.detail} ${selectedEvent.entity || ''}`.toLowerCase();
    return caseData.evidence.filter((item) => {
      if (selectedEvent.time && item.timestamp?.toLowerCase().includes(selectedEvent.time.toLowerCase())) {
        return true;
      }
      return item.entityIds?.some((id) => tokens.includes(id.toLowerCase()));
    });
  }, [caseData.evidence, selectedEvent]);

  const contradictionIds = useMemo(() => {
    const ids = new Set();
    analysis.contradictions.forEach((c) => {
      c.evidenceIds.forEach((id) => ids.add(id));
    });
    return ids;
  }, [analysis.contradictions]);

  const eventHasContradiction = (event) => {
    const text = `${event.title} ${event.detail}`.toLowerCase();
    return analysis.contradictions.some((c) =>
      c.evidenceIds.some((id) => {
        const rec = caseData.evidence.find((e) => e.id === id);
        return rec && rec.timestamp && event.time && rec.timestamp.toLowerCase().includes(event.time.toLowerCase())
          || (rec && text.includes(rec.title.split(' ')[0].toLowerCase()));
      })
    );
  };

  if (!events.length) return null;

  return (
    <section className="kq-glass relative overflow-hidden rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-400">
            <Sparkles className="h-3 w-3" />
            3D CHRONOLOGICAL TIMELINE
          </span>
          <h2 className="mt-2 font-display text-lg font-bold text-kq-text">
            Interactive Event Stream &amp; Contradiction Scanner
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
            disabled={selectedIndex === 0}
            aria-label="Previous timeline event"
            className="rounded-xl border border-kq-border bg-kq-bg2 p-2 text-kq-muted transition hover:border-kq-secondary hover:text-kq-text disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono text-xs font-semibold text-kq-muted">
            {selectedIndex + 1} / {events.length}
          </span>
          <button
            type="button"
            onClick={() => setSelectedIndex((i) => Math.min(events.length - 1, i + 1))}
            disabled={selectedIndex === events.length - 1}
            aria-label="Next timeline event"
            className="rounded-xl border border-kq-border bg-kq-bg2 p-2 text-kq-muted transition hover:border-kq-secondary hover:text-kq-text disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 3D Perspective Floating Event Track */}
      <div className="kq-perspective relative mt-6 overflow-x-auto pb-4">
        <div className="relative flex min-w-max items-center gap-4 px-2 py-3">
          {/* Animated glowing conduit line */}
          <div className="pointer-events-none absolute left-6 right-6 top-1/2 h-0.5 -translate-y-1/2 bg-gradient-to-r from-kq-primary/30 via-kq-secondary/75 to-kq-highlight/30" />

          {events.map((event, idx) => {
            const isSelected = idx === selectedIndex;
            const hasConflict = eventHasContradiction(event);
            const depthOffset = Math.abs(idx - selectedIndex);

            return (
              <motion.button
                key={event.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                animate={{
                  scale: isSelected ? 1.04 : Math.max(0.92, 1 - depthOffset * 0.03),
                  y: isSelected ? -6 : 0,
                  rotateY: isSelected ? 0 : idx < selectedIndex ? 6 : -6,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className={`relative z-10 w-52 shrink-0 rounded-2xl border p-3.5 text-left backdrop-blur-xl transition-colors ${
                  isSelected
                    ? 'border-cyan-400 bg-slate-900/90 shadow-[0_0_24px_rgba(6,182,212,0.35)]'
                    : hasConflict
                    ? 'border-rose-500/50 bg-rose-950/30 hover:border-rose-400'
                    : 'border-kq-border bg-kq-bg2/85 hover:border-kq-primary/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-kq-primary/20 px-2 py-0.5 font-mono text-[10px] font-bold text-kq-highlight">
                    #{idx + 1}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300">
                    <Clock className="h-3 w-3" />
                    {showTimes ? event.time : 'Locked'}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 font-display text-xs font-bold text-kq-text">
                  {event.title}
                </p>
                <p className="mt-1 truncate text-[10px] text-kq-muted">{event.scene}</p>
                {hasConflict && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-rose-400">
                    <AlertTriangle className="h-2.5 w-2.5" />
                    Conflict Signal
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Event Evidence & Contradiction Details */}
      <AnimatePresence mode="wait">
        {selectedEvent && (
          <motion.div
            key={selectedEvent.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-4 grid gap-4 rounded-2xl border border-kq-border bg-kq-bg2/75 p-4 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-kq-secondary/15 px-2 py-0.5 font-mono text-[10px] font-bold text-kq-secondary">
                  {selectedEvent.scene}
                </span>
                <span className="font-mono text-xs text-kq-muted">
                  {showTimes ? selectedEvent.time : 'Timestamp reveals on sequence check'}
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-kq-text">
                {selectedEvent.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-kq-muted">
                {selectedEvent.detail}
              </p>
            </div>

            <div className="space-y-2 lg:col-span-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-kq-highlight">
                Corroborating &amp; Conflicting Evidence
              </p>
              {relatedEvidence.length > 0 ? (
                relatedEvidence.map((item) => {
                  const isConflict = contradictionIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-2.5 text-xs ${
                        isConflict
                          ? 'border-rose-500/50 bg-rose-500/10 text-rose-200'
                          : 'border-kq-border bg-kq-bg/60 text-kq-muted'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                        <span className="inline-flex items-center gap-1 font-bold text-kq-text">
                          <Database className="h-3 w-3 text-kq-secondary" />
                          {item.id} · {item.title}
                        </span>
                        {isConflict && (
                          <span className="font-bold text-rose-400">CONTRADICTION</span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px]">{item.detail}</p>
                    </div>
                  );
                })
              ) : (
                <p className="rounded-xl border border-kq-border bg-kq-bg/50 p-3 text-xs text-kq-muted">
                  No direct timestamp-matched evidence record for this step; verify dependencies in the script list below.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
