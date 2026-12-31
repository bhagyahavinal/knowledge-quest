import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Presentation,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Users,
} from 'lucide-react';

/**
 * Curated 6-step guided classroom Demo Mode walkthrough.
 * Designed so a 5-member student team can smoothly present Scripts, Ontologies,
 * their combination inside the Rule-Based Reasoning Engine, and AI importance.
 */
export const DEMO_STEPS = [
  {
    id: 'intro',
    step: 1,
    speaker: 'Member 1',
    route: '/',
    title: 'Welcome to Knowledge Quest',
    tag: 'Introduction & Problem',
    talkingPoint:
      'Instead of reading static AI slides, Knowledge Quest turns Knowledge Representation into an interactive mystery: CASE #001 — The Missing Laptop.',
    conceptNote:
      'Notice the three engines: Scripts (“What happens next?”), Ontologies (“How are things connected?”), and Rule-Based Reasoning (“What can we conclude?”).',
    highlightAction: 'Point out the live progress ring, roadmap, and Dark/Light projector toggle.',
  },
  {
    id: 'mission',
    step: 2,
    speaker: 'Member 2',
    route: '/mission',
    title: 'Facts vs. Statements vs. Assumptions',
    tag: 'Case Briefing',
    talkingPoint:
      'Meet the 4 suspects (Rahul, Priya, Arjun, Sneha), 4 locations, and 4 tracked objects. Good AI systems never mix unverified rumors with verified system logs.',
    conceptNote:
      'Use the Evidence filter tabs to separate objective Verified Facts (green) from Witness Statements (amber), Assumptions (red), and Derived Conclusions (cyan).',
    highlightAction: 'Click "Assumptions" to show the refuted spare-key rumor (A-01).',
  },
  {
    id: 'scripts',
    step: 3,
    speaker: 'Member 3',
    route: '/script-lab',
    title: 'Scripts & Event Timelines',
    tag: 'Script Representation',
    talkingPoint:
      'A Script models the stereotypical sequence of events in a situation using 5 components: Entry Conditions, Roles, Props, Scenes, and Results.',
    conceptNote:
      'Drag cards (or use ↑/↓ buttons on mobile) to rebuild the Lab-B timeline, then test the side-by-side What-If Simulator to see how hypothetical changes affect the script.',
    highlightAction: 'Click "Check Sequence", then switch to a hypothetical What-If scenario.',
  },
  {
    id: 'ontology',
    step: 4,
    speaker: 'Member 4',
    route: '/ontology',
    title: 'Ontologies & Live Knowledge Graph',
    tag: 'Ontology Representation',
    talkingPoint:
      'An Ontology models what exists in a domain: Classes, Instances, Properties, and typed Relationships like IS-A, PRESENT-AT, WORKS-AT, and ASSIGNED-CARD.',
    conceptNote:
      'Click any person or object (like Arjun or Laptop) to animate direct relationships, highlight parent IS-A classes automatically, and inspect connected entities.',
    highlightAction: 'Click "Arjun" or "Laptop" to demonstrate multi-hop parent class highlighting.',
  },
  {
    id: 'reasoning',
    step: 5,
    speaker: 'Member 5',
    route: '/reasoning',
    title: 'Combining Scripts + Ontologies',
    tag: 'Rule-Based AI Thinking',
    talkingPoint:
      'Here is where Scripts and Ontologies unite inside a transparent JavaScript IF–THEN rule engine — zero black-box APIs or fake generative AI claims.',
    conceptNote:
      'Watch the 6-stage Interactive AI Thinking pipeline read real facts, traverse ontology links, examine the timeline, apply 5 rules, flag contradictions, and solve the case.',
    highlightAction: 'Click "RUN AI ANALYSIS" and show the Contradiction Warnings & Excluded Assumptions.',
  },
  {
    id: 'summary',
    step: 6,
    speaker: 'All Members',
    route: '/results',
    title: 'Why Knowledge Representation Matters',
    tag: 'Summary & Impact',
    talkingPoint:
      'Scripts capture temporal order while Ontologies capture structured meaning. Together they enable explainable, auditable AI reasoning in medicine, cybersecurity, and law.',
    conceptNote:
      'Every conclusion cites specific facts (F-01–F-10) and refuses to convict on assumptions or access privileges alone.',
    highlightAction: 'Review the score breakdown, badges, and key takeaways below for Q&A.',
    isSummary: true,
  },
];

export default function DemoMode({ active, stepIndex, onChangeStep, onClose, caseData }) {
  const navigate = useNavigate();
  const current = DEMO_STEPS[stepIndex] || DEMO_STEPS[0];
  const caseNames = caseData?.suspects.map((suspect) => suspect.name).join(', ');
  const talkingPoint = current.id === 'intro'
    ? `Knowledge Quest turns Knowledge Representation into an interactive fictional investigation: ${caseData.code} — ${caseData.title}.`
    : current.id === 'mission'
    ? `This case contains ${caseData.suspects.length} suspects, ${caseData.locations.length} locations, and ${caseData.objects.length} tracked objects. Review verified facts separately from statements and assumptions.`
    : current.id === 'scripts'
    ? `Reconstruct the ${caseData.title} event sequence using the five script components, then test how a hypothetical event changes the timeline.`
    : current.id === 'ontology'
    ? `Explore ${caseData.ontologyNodes.length} case-specific entities and their typed relations. Select ${caseNames?.split(', ')[0]} or ${caseData.objects[0]?.name} to inspect connected nodes.`
    : current.id === 'reasoning'
    ? `The selected case uses ${caseData.rules.length} executable IF–THEN rules and shows its evidence-backed proof path, contradictions, and uncertainty.`
    : current.id === 'summary'
    ? `Review the evidence-supported lead for ${caseData.code}. It is an investigative direction, not a finding of guilt.`
    : current.talkingPoint;
  const highlightAction = current.id === 'mission'
    ? 'Filter the evidence list by verified facts, witness statements, and assumptions.'
    : current.id === 'scripts'
    ? 'Change the event order, check it, then create a custom event.'
    : current.id === 'ontology'
    ? 'Select an entity and explain one highlighted relationship.'
    : current.id === 'reasoning'
    ? 'Run the engine and inspect both its evidence references and uncertainty.'
    : current.highlightAction;

  useEffect(() => {
    if (active && current?.route) {
      navigate(current.route);
    }
  }, [active, current?.route, navigate]);

  const handleNext = () => {
    if (stepIndex < DEMO_STEPS.length - 1) {
      onChangeStep(stepIndex + 1);
    }
  };

  const handlePrev = () => {
    if (stepIndex > 0) {
      onChangeStep(stepIndex - 1);
    }
  };

  return (
    <AnimatePresence>
      {active && (
        <>
          {/* Final Knowledge Representation Importance Modal on Step 6 */}
          {current.isSummary && (
            <motion.div
              key="demo-summary-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm pb-36"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                className="kq-glass relative w-full max-w-2xl overflow-hidden rounded-3xl border border-kq-primary/40 p-6 shadow-2xl sm:p-8"
              >
                <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-kq-secondary/20 blur-[80px]" />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close summary"
                  className="absolute right-4 top-4 rounded-xl p-1.5 text-kq-muted transition hover:bg-kq-primary/15 hover:text-kq-text"
                >
                  <X className="h-5 w-5" />
                </button>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  DEMO COMPLETE • KEY TAKEAWAYS
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold text-kq-text sm:text-3xl">
                  Why Knowledge Representation Matters in AI
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-kq-muted">
                  Modern AI needs more than pattern guessing — it needs structured, explainable
                  knowledge so decisions can be audited, challenged, and trusted.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-kq-secondary/35 bg-kq-secondary/10 p-4 text-xs">
                    <div className="font-display text-sm font-bold text-kq-secondary">
                      Scripts (“What Happens?”)
                    </div>
                    <p className="mt-1 leading-relaxed text-kq-muted">
                      Model expected sequences of events, flag timeline anomalies, and simulate
                      hypothetical What-If disruptions.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-kq-highlight/35 bg-kq-highlight/10 p-4 text-xs">
                    <div className="font-display text-sm font-bold text-kq-highlight">
                      Ontologies (“What Exists?”)
                    </div>
                    <p className="mt-1 leading-relaxed text-kq-muted">
                      Encode classes, instances, properties, and typed relations for inheritance
                      and semantic reasoning.
                    </p>
                  </div>
                </div>

                <ul className="mt-4 space-y-2 text-xs text-kq-text">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                    <span>
                      <strong>Transparency:</strong> Every inference traces directly to verified facts
                      (`F-01`–`F-10`) and explicit IF–THEN rules.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                    <span>
                      <strong>Bias Prevention:</strong> Separates verified evidence from witness
                      claims and unsupported assumptions.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                    <span>
                      <strong>Real-World Impact:</strong> Powers medical diagnosis, cybersecurity
                      forensics, semantic search, and intelligent assistants.
                    </span>
                  </li>
                </ul>

                <div className="mt-5 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeStep(0)}
                    className="rounded-xl border border-kq-border bg-kq-bg2 px-4 py-2 text-xs font-semibold text-kq-text transition hover:border-kq-primary"
                  >
                    Restart Tour
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-4 py-2 text-xs font-bold text-white shadow-glow-indigo transition hover:brightness-110"
                  >
                    Exit Demo Mode
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Persistent Guided Walkthrough Bar (Bottom Center) */}
          <motion.div
            key="demo-floating-bar"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl lg:left-[17rem]"
          >
            <div className="kq-glass overflow-hidden rounded-2xl border border-kq-primary/50 shadow-[0_20px_50px_-12px_rgba(8,11,22,0.75)]">
              {/* Top progress bar */}
              <div className="h-1 w-full bg-slate-700/30">
                <div
                  className="h-full bg-gradient-to-r from-kq-primary via-kq-highlight to-kq-secondary transition-all duration-300"
                  style={{ width: `${((stepIndex + 1) / DEMO_STEPS.length) * 100}%` }}
                />
              </div>

              <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-kq-primary/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-kq-primary dark:text-kq-highlight">
                      <Presentation className="h-3 w-3" />
                      Demo {current.step}/{DEMO_STEPS.length}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-kq-secondary/15 px-2.5 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-kq-secondary">
                      <Users className="h-3 w-3" />
                      {current.speaker}
                    </span>
                    <span className="text-[11px] font-semibold text-kq-text">
                      {current.title}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-kq-text">
                    {talkingPoint}
                  </p>
                  <p className="flex items-start gap-1.5 text-[11px] text-kq-muted">
                    <BookOpen className="mt-0.5 h-3 w-3 shrink-0 text-kq-highlight" />
                    <span>
                      <strong className="text-kq-text">Tip:</strong> {highlightAction}
                    </span>
                  </p>
                </div>

                {/* Controls */}
                <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                  <div className="flex items-center gap-1">
                    {DEMO_STEPS.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onChangeStep(idx)}
                        aria-label={`Jump to demo step ${idx + 1}: ${s.title}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === stepIndex
                            ? 'w-5 bg-kq-secondary'
                            : 'w-2 bg-slate-500/40 hover:bg-kq-primary'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrev}
                      disabled={stepIndex === 0}
                      aria-label="Previous demo step"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-kq-border bg-kq-bg2 text-kq-text transition hover:border-kq-primary disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={stepIndex === DEMO_STEPS.length - 1}
                      className="inline-flex h-8 items-center gap-1 rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-3 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Exit demo mode"
                      title="Exit Demo Mode"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-kq-border bg-kq-bg2 text-kq-muted transition hover:border-rose-400 hover:text-rose-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
