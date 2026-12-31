import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  Play,
  AlertTriangle,
  ShieldCheck,
  Info,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  GitMerge,
  Scale,
  Ban,
  Database,
  Network,
  ListOrdered,
  Lightbulb,
  Flag,
  Loader2,
} from 'lucide-react';
import { runReasoningEngine } from '../logic/reasoningEngine';
import {
  WebGLFallbackBoundary,
  supportsWebGL,
  usePrefersReducedMotion,
} from '../components/three/WebGLFallbackBoundary';

const HeroBrainScene = lazy(() => import('../components/three/HeroBrainScene'));

const STAGE_ICONS = {
  'read-facts': Database,
  'identify-relations': Network,
  'examine-timeline': ListOrdered,
  'apply-rules': Scale,
  'produce-inferences': Lightbulb,
  'final-conclusion': Flag,
};

export default function ReasoningCentre({
  progress,
  recordReasoningRun,
  submitDeduction,
  caseData,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [analysis, setAnalysis] = useState(() =>
    progress.reasoningRun ? runReasoningEngine({
      evidence: caseData.evidence, suspects: caseData.suspects,
      nodes: caseData.ontologyNodes, edges: caseData.ontologyEdges,
      events: caseData.events, mission: caseData,
      rules: caseData.rules, displayRules: caseData.displayRules,
    }) : null
  );
  const [isRunning, setIsRunning] = useState(false);
  const [activeThinkingStage, setActiveThinkingStage] = useState(() =>
    progress.reasoningRun ? 9 : 0
  );
  const webglReady = supportsWebGL();
  const reducedMotion = usePrefersReducedMotion();
  const [visibleSteps, setVisibleSteps] = useState(() =>
    progress.reasoningRun ? 5 : 0
  );
  const [selectedSuspectId, setSelectedSuspectId] = useState(
    progress.submittedSuspectId || ''
  );
  const [deductionFeedback, setDeductionFeedback] = useState(null);
  const [hintLevel, setHintLevel] = useState(0);
  const timerRef = useRef([]);

  const buildNineStages = useCallback((result) => {
    if (!result) return [];
    return [
      {
        id: 'load-evidence',
        stageNumber: 1,
        shortLabel: 'Load Evidence',
        title: 'Loading Evidence',
        color: '#06B6D4',
        summary: `Ingested ${caseData.evidence.length} total records from ${caseData.code}.`,
        artifacts: caseData.evidence.slice(0, 3).map((e) => `${e.id}: ${e.title}`),
      },
      {
        id: 'extract-facts',
        stageNumber: 2,
        shortLabel: 'Extract Facts',
        title: 'Extracting Facts',
        color: '#22C55E',
        summary: `Extracted ${result.stats.verifiedFactsCount} verified facts and ${result.stats.witnessCount} witness statements; excluded ${result.stats.assumptionsExcludedCount} assumptions.`,
        artifacts: result.excludedAssumptions.slice(0, 2).map((a) => `Excluded ${a.id}: ${a.title}`),
      },
      {
        id: 'understand-entities',
        stageNumber: 3,
        shortLabel: 'Entities',
        title: 'Understanding Entities',
        color: '#38BDF8',
        summary: `Mapped ${caseData.suspects.length} suspects, ${caseData.locations.length} location(s), and ${caseData.objects.length} case object(s).`,
        artifacts: caseData.suspects.slice(0, 3).map((s) => `${s.name} (${s.role})`),
      },
      {
        id: 'check-ontology',
        stageNumber: 4,
        shortLabel: 'Ontology',
        title: 'Checking Ontology Relationships',
        color: '#A78BFA',
        summary: `Traversed ${result.stats.ontologyNodesCount} ontology nodes and ${result.stats.ontologyEdgesCount} relationships including IS-A inheritance.`,
        artifacts: caseData.ontologyEdges.slice(0, 3).map((e) => `${e.source} —${e.label}→ ${e.target}`),
      },
      {
        id: 'apply-rules',
        stageNumber: 5,
        shortLabel: 'Logical Rules',
        title: 'Applying Logical Rules',
        color: '#6366F1',
        summary: `Evaluated ${caseData.displayRules.length} symbolic IF–THEN rules across structured claims.`,
        artifacts: caseData.displayRules.slice(0, 3).map((r) => `${r.id}: ${r.name}`),
      },
      {
        id: 'perform-inference',
        stageNumber: 6,
        shortLabel: 'Inference',
        title: 'Performing Inference',
        color: '#F59E0B',
        summary: `Forward chaining converged in ${result.stats.forwardIterations} iteration(s), deriving ${result.stats.forwardInferences} new fact(s).`,
        artifacts: result.forwardInferences.slice(0, 3).map((f) => `${f.subject} ${f.predicate} ${f.object}`),
      },
      {
        id: 'detect-contradictions',
        stageNumber: 7,
        shortLabel: 'Contradictions',
        title: 'Detecting Contradictions',
        color: '#EF4444',
        summary: result.contradictions.length
          ? `Flagged ${result.contradictions.length} timeline/record contradiction(s) while preserving both sources.`
          : 'No structured claim contradictions detected in this dataset.',
        artifacts: result.contradictions.length
          ? result.contradictions.map((c) => `${c.id}: ${c.evidenceIds.join(' vs ')}`)
          : ['All structured claims consistent'],
      },
      {
        id: 'evaluate-explanations',
        stageNumber: 8,
        shortLabel: 'Explanations',
        title: 'Evaluating Explanations',
        color: '#EC4899',
        summary: `Backward proof ${result.leadProof?.proved ? `succeeded via ${result.leadProof.ruleId}` : 'checked alternative hypotheses'}.`,
        artifacts: result.suspectAssessments.map((s) => `${s.name}: ${s.status}`),
      },
      {
        id: 'generate-report',
        stageNumber: 9,
        shortLabel: 'Report',
        title: 'Generating Report',
        color: '#10B981',
        summary: result.supportedLead
          ? `Ranked ${result.supportedLead.name} (${result.supportedLead.confidence}% support score). Not a determination of guilt.`
          : 'No entity met the minimum evidence convergence threshold.',
        artifacts: result.supportedLead
          ? [`Lead: ${result.supportedLead.name}`, `Sources: ${result.supportedLead.evidenceIds.join(', ')}`]
          : ['Human review required'],
      },
    ];
  }, [caseData]);

  const nineStages = buildNineStages(analysis);

  const handleRunAnalysis = useCallback(() => {
    timerRef.current.forEach((id) => clearTimeout(id));
    timerRef.current = [];

    const result = runReasoningEngine({
      evidence: caseData.evidence, suspects: caseData.suspects,
      nodes: caseData.ontologyNodes, edges: caseData.ontologyEdges,
      events: caseData.events, mission: caseData,
      rules: caseData.rules, displayRules: caseData.displayRules,
    });
    setAnalysis(result);
    setIsRunning(true);
    setActiveThinkingStage(0);
    setVisibleSteps(0);

    // 9-stage live visual reasoning animation powered by actual case data
    for (let sIdx = 0; sIdx < 9; sIdx += 1) {
      const id = setTimeout(() => {
        setActiveThinkingStage(sIdx + 1);
        if (sIdx >= 2 && sIdx <= 6) {
          setVisibleSteps(Math.min(5, sIdx - 1));
        }
        if (sIdx === 8) {
          setVisibleSteps(result.steps.length);
          setIsRunning(false);
          recordReasoningRun();
        }
      }, (sIdx + 1) * 340);
      timerRef.current.push(id);
    }
  }, [recordReasoningRun, caseData]);

  useEffect(() => {
    if (location.state?.autoReplay) {
      handleRunAnalysis();
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate, handleRunAnalysis]);

  useEffect(() => {
    return () => {
      timerRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handleSubmitDeduction = (e) => {
    e.preventDefault();
    if (!selectedSuspectId) return;
    const isCorrect = submitDeduction(selectedSuspectId, analysis?.supportedLead?.id);
    const chosen = caseData.suspects.find((s) => s.id === selectedSuspectId);

    setDeductionFeedback({
      isCorrect,
      message: isCorrect
        ? `Evidence-supported lead: ${chosen.name} has converging records in ${caseData.code}. This is a rule-based investigative lead, not a finding of guilt.`
        : `The current case evidence does not rank ${chosen.name} as the strongest lead. Recheck the cited records and alternatives; an unsupported lead is not necessarily a statement about guilt.`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      {/* Header */}
      <section className="kq-glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-kq-primary/20 blur-[90px]" />
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-kq-primary/40 bg-kq-primary/15 px-3 py-1 font-mono text-xs font-semibold text-kq-primary dark:text-kq-highlight">
              <BrainCircuit className="h-3.5 w-3.5" />
              RULE-BASED REASONING SIMULATION
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-kq-text">
              AI Reasoning Centre
            </h1>
            <p className="mt-2 text-sm text-kq-muted sm:text-base">
              Combines the verified <strong className="text-kq-secondary">Script Timeline</strong>{' '}
              with the <strong className="text-kq-highlight">Domain Ontology</strong> using
              transparent, deterministic IF-THEN logical rules. No machine learning or external AI
              API is used — every conclusion can be audited step by step.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={isRunning}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-kq-primary via-kq-highlight to-kq-secondary px-6 py-3.5 text-sm font-bold text-white shadow-glow-indigo transition hover:brightness-110 disabled:opacity-75"
          >
            {isRunning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {isRunning
              ? `Thinking (${activeThinkingStage}/9)...`
              : analysis
              ? 'Re-Run AI Analysis'
              : 'RUN AI ANALYSIS'}
          </button>
        </div>

        {/* Glowing 3D AI Core + Score Formula Transparency */}
        <div className="mt-5 grid items-center gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {webglReady ? (
              <WebGLFallbackBoundary fallback={null}>
                <Suspense fallback={<div className="kq-glass h-52 rounded-2xl flex items-center justify-center text-xs text-kq-muted">Loading 3D AI Core…</div>}>
                  <HeroBrainScene
                    caseCode={caseData.code}
                    objectName={caseData.objects[0]?.name || 'Case Asset'}
                    locationName={caseData.locations[0]?.name || 'Case Location'}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              </WebGLFallbackBoundary>
            ) : null}
          </div>
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-start gap-2.5 rounded-2xl border border-kq-secondary/30 bg-kq-secondary/10 px-4 py-3 text-xs text-kq-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-kq-secondary" />
              <span>
                <strong className="text-kq-text">Academic Integrity Note:</strong> This module is a
                JavaScript <strong className="text-kq-text">rule-based reasoning simulation</strong>{' '}
                demonstrating symbolic AI Knowledge Representation — not a generative AI model or ML
                classifier.
              </span>
            </div>
            <div className="rounded-2xl border border-kq-border bg-kq-bg2/70 px-4 py-3 text-xs text-kq-muted">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-kq-highlight">
                Evidence Support Score Formula
              </p>
              <p className="mt-1">
                <code className="text-cyan-300">score = min(94%, (linkedRecords × 24% × avgReliability) + (contradiction ? 20% : 0))</code>.
                Assumptions carry 0 weight; access or presence alone never produces a high score.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Active Logical Rules Reference */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-kq-text">
          <Scale className="h-5 w-5 text-kq-highlight" />
          Knowledge Base Logical Rules ({caseData.displayRules.length})
        </h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {caseData.displayRules.map((rule) => (
            <div key={rule.id} className="kq-glass kq-glass-hover flex flex-col rounded-2xl p-4">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-kq-secondary">
                {rule.id}
              </span>
              <h3 className="mt-1 font-display text-xs font-bold text-kq-text">
                {rule.name}
              </h3>
              <p className="mt-2 text-[11px] leading-relaxed text-kq-muted">
                <strong className="text-kq-highlight">IF:</strong>{' '}
                {rule.condition.replace(/^IF\s+/i, '')}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-kq-muted">
                <strong className="text-emerald-600 dark:text-emerald-400">THEN:</strong>{' '}
                {rule.action.replace(/^THEN\s+/i, '')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {analysis && (
        <section className="kq-glass rounded-2xl border border-amber-500/25 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-bold text-amber-500">INVESTIGATOR HINTS · {hintLevel}/3</p>
              <h2 className="mt-1 font-display text-base font-bold text-kq-text">Need a nudge?</h2>
            </div>
            {hintLevel < 3 && <button type="button" onClick={() => setHintLevel((level) => Math.min(3, level + 1))} className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-600 dark:text-amber-300">Reveal next hint</button>}
          </div>
          {hintLevel > 0 && <ol className="mt-3 space-y-2 text-xs text-kq-muted">
            {hintLevel >= 1 && <li><strong className="text-kq-text">1.</strong> Begin with verified records. A witness statement is evidence to evaluate, not automatically a verified fact.</li>}
            {hintLevel >= 2 && <li><strong className="text-kq-text">2.</strong> Look for independent evidence types that converge on a timeline or action. Access and presence alone do not prove responsibility.</li>}
            {hintLevel >= 3 && <li><strong className="text-kq-text">3.</strong> The current leading proof references: {analysis.supportedLead?.evidenceIds?.join(', ') || 'no lead currently meets the support threshold'}.</li>}
          </ol>}
        </section>
      )}

      {/* Analysis Output */}
      {!analysis ? (
        <section className="kq-glass flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-kq-primary/35 bg-kq-primary/12 text-kq-highlight shadow-glow-indigo">
            <GitMerge className="h-8 w-8" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-kq-text">
            Ready to Synthesize Scripts + Ontologies
          </h3>
          <p className="mt-2 max-w-md text-sm text-kq-muted">
            Click <strong className="text-kq-text">RUN AI ANALYSIS</strong> above to watch the
            6-stage Interactive AI Thinking pipeline execute across real facts, relationships,
            timeline scenes, and logical rules.
          </p>
          <button
            type="button"
            onClick={handleRunAnalysis}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-5 py-2.5 text-sm font-semibold text-white shadow-glow-indigo transition hover:brightness-110"
          >
            <Play className="h-4 w-4" /> Execute Reasoning Engine
          </button>
        </section>
      ) : (
        <div className="space-y-8">
          {/* 7-Stage Animated Visual Reasoning Pipeline */}
          <section className="kq-glass rounded-3xl border border-kq-primary/30 p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-kq-secondary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Visual AI Reasoning Engine
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-kq-text">
                  Live Execution Trace ({Math.min(activeThinkingStage, 9)} / 9 Stages)
                </h2>
              </div>
              <span className="rounded-full border border-kq-border bg-kq-bg2 px-3 py-1 font-mono text-[11px] text-kq-muted">
                {isRunning ? 'Processing case data...' : `Completed at ${analysis.executedAt}`}
              </span>
            </div>

            {/* Animated Neural Node & Path Conduit */}
            <div className="relative mt-6">
              <div className="pointer-events-none absolute left-6 right-6 top-7 hidden h-0.5 bg-slate-800 xl:block">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${(Math.min(activeThinkingStage, 9) / 9) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
                {nineStages.map((stage, idx) => {
                  const isDone = activeThinkingStage > idx;
                  const isCurrent = isRunning && activeThinkingStage === idx;
                  return (
                    <motion.div
                      key={stage.id}
                      animate={{
                        scale: isCurrent ? 1.04 : 1,
                        y: isCurrent ? -3 : 0,
                      }}
                      className={`relative z-10 rounded-2xl border p-3 transition-all duration-300 ${
                        isDone
                          ? 'border-emerald-500/45 bg-emerald-500/10 shadow-[0_0_18px_rgba(16,185,129,0.18)]'
                          : isCurrent
                          ? 'border-kq-secondary bg-kq-secondary/15 ring-2 ring-kq-secondary/50 shadow-[0_0_22px_rgba(6,182,212,0.3)]'
                          : 'border-kq-border bg-kq-bg2/60 opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                          style={{
                            backgroundColor: `${stage.color}25`,
                            color: stage.color,
                            border: `1px solid ${stage.color}66`,
                          }}
                        >
                          {stage.stageNumber}
                        </span>
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                        ) : isCurrent ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-kq-secondary" />
                        ) : (
                          <span className="font-mono text-[10px] text-kq-muted">
                            0{stage.stageNumber}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 font-display text-xs font-bold text-kq-text">
                        {stage.shortLabel}
                      </div>
                      <div className="mt-0.5 text-[10px] text-kq-muted">
                        {isDone ? 'Verified' : isCurrent ? 'Running...' : 'Queued'}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Detailed Live Stage Output Feed */}
            <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence>
                {nineStages.slice(0, activeThinkingStage).map((stage) => (
                  <motion.div
                    key={stage.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28 }}
                    className="rounded-2xl border border-kq-border bg-kq-bg2/75 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[10px] font-bold"
                        style={{
                          backgroundColor: `${stage.color}22`,
                          color: stage.color,
                        }}
                      >
                        Stage {stage.stageNumber}
                      </span>
                      <h3 className="font-display text-xs font-bold text-kq-text">
                        {stage.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-kq-muted">
                      {stage.summary}
                    </p>
                    <ul className="mt-2.5 space-y-1 border-t border-kq-border pt-2 font-mono text-[10px] text-kq-text">
                      {stage.artifacts.slice(0, 3).map((art, i) => (
                        <li key={i} className="truncate" title={art}>
                          • {art}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>

          {/* Metrics bar */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="kq-glass rounded-2xl p-4 text-center">
              <div className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {analysis.stats.verifiedFactsCount}
              </div>
              <div className="text-[11px] text-kq-muted">Verified Facts Loaded</div>
            </div>
            <div className="kq-glass rounded-2xl p-4 text-center">
              <div className="font-display text-2xl font-bold text-kq-highlight">
                {analysis.stats.ontologyEdgesCount}
              </div>
              <div className="text-[11px] text-kq-muted">Ontology Links Checked</div>
            </div>
            <div className="kq-glass rounded-2xl p-4 text-center">
              <div className="font-display text-2xl font-bold text-amber-600 dark:text-amber-400">
                {analysis.stats.contradictionsCount}
              </div>
              <div className="text-[11px] text-kq-muted">Contradictions Flagged</div>
            </div>
            <div className="kq-glass rounded-2xl p-4 text-center">
              <div className="font-display text-2xl font-bold text-rose-600 dark:text-rose-400">
                {analysis.stats.assumptionsExcludedCount}
              </div>
              <div className="text-[11px] text-kq-muted">Assumptions Excluded</div>
            </div>
          </section>

          {/* Step-by-Step Reasoning Trace */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-kq-text">
                Auditable Rule-by-Rule Explanation
              </h2>
              <span className="font-mono text-xs text-kq-muted">
                {visibleSteps} / 5 rules displayed
              </span>
            </div>

            <div className="space-y-4">
              <AnimatePresence>
                {analysis.steps.slice(0, visibleSteps).map((step) => (
                  <motion.div
                    key={step.ruleId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="kq-glass rounded-2xl border-l-4 p-5"
                    style={{ borderLeftColor: step.badgeColor }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor: `${step.badgeColor}22`,
                          color: step.badgeColor,
                        }}
                      >
                        Rule {step.stepNumber} • {step.ruleId}
                      </span>
                      <h3 className="font-display text-base font-bold text-kq-text">
                        {step.ruleName}
                      </h3>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-3.5 text-xs">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          Observed Fact
                        </div>
                        <p className="mt-1 leading-relaxed text-kq-text">{step.observedFact}</p>
                      </div>

                      <div className="rounded-xl border border-kq-highlight/25 bg-kq-highlight/8 p-3.5 text-xs">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-kq-highlight">
                          Ontology Relationship
                        </div>
                        <p className="mt-1 leading-relaxed text-kq-text">{step.ontologyLink}</p>
                      </div>

                      <div className="rounded-xl border border-kq-secondary/25 bg-kq-secondary/8 p-3.5 text-xs">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-kq-secondary">
                          Inference
                        </div>
                        <p className="mt-1 leading-relaxed text-kq-text">{step.inference}</p>
                      </div>

                      <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-xs">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                          Limitation / Guardrail
                        </div>
                        <p className="mt-1 leading-relaxed text-kq-text">{step.limitation}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>

          {/* Contradiction Warnings & Excluded Assumptions */}
          {visibleSteps >= 4 && (
            <section className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-8">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-kq-text">
                  <AlertTriangle className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                  Contradiction Warnings
                </h2>
                {analysis.contradictions.map((c) => (
                  <div
                    key={c.id}
                    className={`kq-glass rounded-2xl border p-4 ${
                      c.severity === 'high'
                        ? 'border-rose-500/45 bg-rose-500/8'
                        : c.severity === 'medium'
                        ? 'border-amber-500/40 bg-amber-500/8'
                        : 'border-kq-border'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-kq-text">{c.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          c.severity === 'high'
                            ? 'bg-rose-500/20 text-rose-700 dark:text-rose-400'
                            : c.severity === 'medium'
                            ? 'bg-amber-500/20 text-amber-700 dark:text-amber-400'
                            : 'bg-slate-500/20 text-kq-muted'
                        }`}
                      >
                        {c.severity} conflict
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-1 text-xs text-kq-muted">
                      <p>
                        <strong className="text-kq-text">Record A:</strong> {c.sourceA}
                      </p>
                      <p>
                        <strong className="text-kq-text">Record B:</strong> {c.sourceB}
                      </p>
                      <p className="pt-1 text-cyan-700 dark:text-kq-secondary">
                        <strong>Logical Resolution:</strong> {c.resolution}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 lg:col-span-4">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-kq-text">
                  <Ban className="h-5 w-5 text-rose-500 dark:text-rose-400" />
                  Excluded Assumptions
                </h2>
                <div className="kq-glass space-y-2.5 rounded-2xl p-4">
                  <p className="text-xs text-kq-muted">
                    The rule engine deliberately ignored these unverified claims so they cannot bias
                    the investigation:
                  </p>
                  {analysis.excludedAssumptions.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-rose-500/25 bg-rose-500/8 p-3 text-xs"
                    >
                      <div className="font-mono text-[10px] font-bold text-rose-700 dark:text-rose-400">
                        {a.id}
                      </div>
                      <div className="font-semibold text-kq-text">{a.title}</div>
                      <div className="mt-0.5 text-[11px] text-kq-muted">{a.reason}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Suspect Assessment Matrix */}
          {visibleSteps === 5 && (
            <section className="space-y-4">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-kq-text">
                <ShieldCheck className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />
                Rule-Based Suspect Assessment
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {analysis.suspectAssessments.map((s) => (
                  <div key={s.id} className="kq-glass kq-glass-hover rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-kq-text">
                          {s.name}
                        </h3>
                        <p className="text-xs text-kq-muted">{s.role}</p>
                      </div>
                      <span
                        className="rounded-full px-3 py-1 text-[11px] font-bold"
                        style={{
                          backgroundColor: `${s.color}20`,
                          color: s.color,
                          border: `1px solid ${s.color}45`,
                        }}
                      >
                        {s.status}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-kq-muted">{s.reason}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-kq-border pt-2.5 text-[10px]">
                      <span className="rounded-full bg-kq-primary/12 px-2 py-1 font-semibold text-kq-secondary">
                        Heuristic confidence: {s.confidence}%
                      </span>
                      <span className="font-mono text-kq-muted">
                        Evidence: {s.evidenceIds.length ? s.evidenceIds.join(', ') : 'none'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Final Detective Deduction Submission */}
          {visibleSteps === 5 && (
            <section className="kq-glass rounded-3xl border border-kq-primary/35 p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-kq-primary to-kq-secondary text-white shadow-glow-indigo">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-kq-text sm:text-2xl">
                    Submit Your Final Deduction
                  </h2>
                  <p className="mt-1 text-sm text-kq-muted">
                    Based on the verified evidence, Script timeline, Ontology links, and rule-based
                    analysis, which suspect is the strongest supported investigative lead for{' '}
                    {caseData.assetId}?
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmitDeduction} className="mt-5 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {caseData.suspects.map((suspect) => {
                    const active = selectedSuspectId === suspect.id;
                    return (
                      <button
                        key={suspect.id}
                        type="button"
                        onClick={() => {
                          setSelectedSuspectId(suspect.id);
                          setDeductionFeedback(null);
                        }}
                        className={`rounded-2xl border p-4 text-left transition ${
                          active
                            ? 'border-kq-secondary bg-kq-secondary/15 ring-2 ring-kq-secondary/40'
                            : 'border-kq-border bg-kq-bg2/60 hover:border-kq-primary/50'
                        }`}
                      >
                        <div className="font-display text-sm font-bold text-kq-text">
                          {suspect.name}
                        </div>
                        <div className="mt-0.5 text-xs text-kq-muted">{suspect.role}</div>
                      </button>
                    );
                  })}
                </div>

                {deductionFeedback && (
                  <div
                    className={`flex items-start gap-2.5 rounded-2xl border p-4 text-xs sm:text-sm ${
                      deductionFeedback.isCorrect
                        ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300'
                        : 'border-rose-500/45 bg-rose-500/12 text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    {deductionFeedback.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500 dark:text-rose-400" />
                    )}
                    <div>
                      <p className="font-semibold">{deductionFeedback.message}</p>
                      {deductionFeedback.isCorrect && (
                        <button
                          type="button"
                          onClick={() => navigate('/results')}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:brightness-110"
                        >
                          View Results & Achievements <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={!selectedSuspectId}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-5 py-2.5 text-sm font-semibold text-white shadow-glow-indigo transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Lock In Deduction
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to="/results"
                    className="text-xs font-semibold text-kq-muted hover:text-kq-text"
                  >
                    Go to Results Screen →
                  </Link>
                </div>
              </form>
            </section>
          )}
        </div>
      )}
    </motion.div>
  );
}
