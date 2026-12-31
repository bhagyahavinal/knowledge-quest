import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, Sparkles, ShieldCheck, Info } from 'lucide-react';
import { answerInvestigationQuestion } from '../logic/detectiveAssistant';
import { runReasoningEngine } from '../logic/reasoningEngine';

const SUGGESTED_QUESTIONS = [
  'Who are the suspects?',
  'What evidence is available?',
  'Explain the timeline.',
  'Which evidence is contradictory?',
  'What are the possible conclusions?',
  'Explain the ontology.',
  'Explain the reasoning.',
  'What evidence is missing?',
];

export default function AIAssistant({ caseData }) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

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

  const ask = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setIsTyping(true);
    setQuestion('');
    window.setTimeout(() => {
      const result = answerInvestigationQuestion(trimmed, {
        evidence: caseData.evidence,
        suspects: caseData.suspects,
        mission: caseData,
        events: caseData.events,
        analysis,
      });
      setMessages((prev) => [...prev, { question: trimmed, ...result }]);
      setIsTyping(false);
    }, 240);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <header className="kq-glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="kq-orb-float relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-cyan-400/60 bg-slate-950/90 shadow-[0_0_28px_rgba(6,182,212,0.5)]">
              <Bot className="h-7 w-7 text-cyan-300" />
            </div>
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-kq-secondary">
                HOLOGRAPHIC AI DETECTIVE ASSISTANT · {caseData.code}
              </span>
              <h1 className="mt-1 font-display text-3xl font-bold text-kq-text">
                {caseData.title} Query Terminal
              </h1>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Local Deterministic Engine
          </span>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-kq-border bg-kq-bg2/60 p-3 text-xs text-kq-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-kq-secondary" />
          <span>
            No external LLM API is connected. Every response is generated deterministically from {caseData.code} evidence, suspects, ontology, and reasoning results, with explicit source citations and uncertainty notes.
          </span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="kq-glass rounded-2xl p-5 lg:col-span-4">
          <h2 className="flex items-center gap-2 font-display text-sm font-bold text-kq-text">
            <Sparkles className="h-4 w-4 text-cyan-400" /> Suggested Questions
          </h2>
          <div className="mt-3 grid gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ask(q)}
                className="rounded-xl border border-kq-border bg-kq-bg2/75 px-3 py-2.5 text-left text-xs font-medium text-kq-text transition hover:border-cyan-400/50 hover:bg-cyan-500/10"
              >
                {q}
              </button>
            ))}
          </div>
        </aside>

        <section className="kq-glass flex min-h-[460px] flex-col rounded-2xl p-5 lg:col-span-8">
          <div className="flex-1 space-y-3 overflow-y-auto pr-1" aria-live="polite">
            {messages.length === 0 && (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
                <Bot className="h-10 w-10 text-cyan-400/80" />
                <p className="mt-3 font-display text-base font-bold text-kq-text">
                  Ready to assist on {caseData.code}
                </p>
                <p className="mt-1 max-w-md text-xs text-kq-muted">
                  Select any suggested question on the left or ask your own question below.
                </p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <article
                key={`${idx}-${msg.question}`}
                className="rounded-2xl border border-kq-border bg-kq-bg2/80 p-4 text-xs"
              >
                <p className="font-semibold text-cyan-300">You: {msg.question}</p>
                <p className="mt-2 text-sm leading-relaxed text-kq-text">{msg.answer}</p>
                {msg.evidence?.length > 0 && (
                  <p className="mt-2 font-mono text-[10px] text-kq-secondary">
                    Cited Records: {msg.evidence.map((e) => e.id).join(', ')}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-kq-muted">
                  Uncertainty: {msg.uncertainty}
                </p>
              </article>
            ))}

            {isTyping && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 font-mono text-xs text-cyan-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
                Synthesizing deterministic case response…
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(question);
            }}
            className="mt-4 flex gap-2 border-t border-kq-border pt-4"
          >
            <input
              aria-label="Ask the AI Detective Assistant"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask about ${caseData.code} suspects, timeline, ontology, or evidence…`}
              className="min-w-0 flex-1 rounded-xl border border-kq-border bg-kq-bg2 px-3.5 py-2.5 text-sm text-kq-text focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-4 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
            >
              <Send className="h-4 w-4" /> Ask
            </button>
          </form>
        </section>
      </div>
    </motion.div>
  );
}
