import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, X, Sparkles, Maximize2, Minimize2 } from 'lucide-react';
import { answerInvestigationQuestion } from '../logic/detectiveAssistant';
import { runReasoningEngine } from '../logic/reasoningEngine';

export default function DetectiveAssistantOrb({ caseData }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isResponding, setIsResponding] = useState(false);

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

  useEffect(() => {
    setMessages([]);
  }, [caseData.id]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const ask = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setIsResponding(true);
    setQuestion('');
    window.setTimeout(() => {
      const result = answerInvestigationQuestion(trimmed, {
        evidence: caseData.evidence,
        suspects: caseData.suspects,
        mission: caseData,
        events: caseData.events,
        analysis,
      });
      setMessages((items) => [...items, { question: trimmed, ...result }]);
      setIsResponding(false);
    }, 220);
  };

  const quickPrompts = [
    'Who are the suspects?',
    'What evidence is available?',
    'Explain the timeline.',
    'Which evidence is contradictory?',
    'What are the possible conclusions?',
    'Explain the ontology.',
    'Explain the reasoning.',
    'What evidence is missing?',
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            aria-label="Holographic AI Detective Assistant"
            className={`kq-glass flex flex-col overflow-hidden rounded-3xl border border-cyan-400/35 shadow-[0_24px_60px_-15px_rgba(6,182,212,0.4)] ${
              expanded ? 'h-[34rem] w-[min(92vw,32rem)]' : 'h-[27rem] w-[min(92vw,24rem)]'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-kq-border bg-slate-950/60 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-violet-500 shadow-[0_0_16px_rgba(6,182,212,0.65)]">
                  <Bot className="h-4 w-4 text-white" />
                  <span
                    className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-slate-950 ${
                      isResponding ? 'animate-ping bg-cyan-300' : 'bg-emerald-400'
                    }`}
                  />
                </div>
                <div>
                  <p className="font-display text-xs font-bold text-kq-text">
                    AI Detective Assistant
                  </p>
                  <p className="font-mono text-[10px] text-cyan-400">
                    {caseData.code} · Deterministic Case Engine
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  aria-label={expanded ? 'Compact assistant panel' : 'Expand assistant panel'}
                  className="rounded-lg p-1.5 text-kq-muted transition hover:bg-white/10 hover:text-kq-text"
                >
                  {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI Detective Assistant"
                  className="rounded-lg p-1.5 text-kq-muted transition hover:bg-white/10 hover:text-kq-text"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Quick Prompts */}
            <div className="flex flex-wrap gap-1.5 border-b border-kq-border bg-kq-bg2/40 px-3 py-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => ask(prompt)}
                  className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2 py-1 text-left text-[10px] font-medium text-cyan-200 transition hover:border-cyan-400/60 hover:bg-cyan-500/20"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs" aria-live="polite">
              {messages.length === 0 && (
                <div className="rounded-2xl border border-kq-border bg-kq-bg2/60 p-3 text-kq-muted">
                  <p className="flex items-center gap-1.5 font-semibold text-kq-text">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                    Ready for {caseData.code}: {caseData.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed">
                    Ask about access logs, timeline conflicts, suspect alibis, or reasoning leads. All answers cite verified records from this case file.
                  </p>
                </div>
              )}

              {messages.map((msg, idx) => (
                <article
                  key={`${idx}-${msg.question}`}
                  className="rounded-2xl border border-kq-border bg-kq-bg2/80 p-3"
                >
                  <p className="font-semibold text-cyan-300">You: {msg.question}</p>
                  <p className="mt-1.5 leading-relaxed text-kq-text">{msg.answer}</p>
                  {msg.evidence?.length > 0 && (
                    <p className="mt-2 font-mono text-[10px] text-kq-secondary">
                      Sources: {msg.evidence.map((e) => e.id).join(', ')}
                    </p>
                  )}
                  <p className="mt-1 text-[10px] text-kq-muted">
                    Uncertainty: {msg.uncertainty}
                  </p>
                </article>
              ))}

              {isResponding && (
                <div className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 font-mono text-[11px] text-cyan-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
                  Querying case ontology &amp; evidence…
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(question);
              }}
              className="flex gap-2 border-t border-kq-border bg-slate-950/60 p-3"
            >
              <input
                aria-label="Ask the holographic AI assistant"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about suspects, logs, or conflicts…"
                className="min-w-0 flex-1 rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="flex items-center justify-center rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-3 text-white transition hover:brightness-110"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Holographic Floating Orb Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Minimize AI Detective Assistant' : 'Open AI Detective Assistant'}
        className="kq-orb-float group relative flex h-14 w-14 items-center justify-center rounded-full border border-cyan-400/60 bg-slate-950/90 shadow-[0_0_28px_rgba(6,182,212,0.55),0_0_48px_rgba(167,139,250,0.3)] transition-transform duration-300 hover:scale-105"
      >
        <span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/35 via-indigo-500/25 to-purple-500/40 blur-[2px]" />
        <span className="pointer-events-none absolute -inset-1 rounded-full border border-dashed border-cyan-400/45" />
        <Bot className="relative h-6 w-6 text-cyan-300 transition-colors group-hover:text-white" />
      </button>
    </div>
  );
}
