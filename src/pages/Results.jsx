import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { getDetectiveRank, getExperiencePoints } from '../logic/learningChallenges';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Home,
  PlayCircle,
  ListOrdered,
  Network,
  BrainCircuit,
  ShieldCheck,
  Clock,
  Lock,
  BookOpen,
  Award,
  Printer,
} from 'lucide-react';
import { runReasoningEngine } from '../logic/reasoningEngine';
import RadialProgress from '../components/RadialProgress';

const BADGE_ICONS = {
  'list-ordered': ListOrdered,
  network: Network,
  'brain-circuit': BrainCircuit,
  'shield-check': ShieldCheck,
};

export default function Results({
  progress,
  scoreSummary,
  elapsedMinutes,
  onRestart,
  caseData,
}) {
  const analysis = runReasoningEngine({
    evidence: caseData.evidence, suspects: caseData.suspects,
    nodes: caseData.ontologyNodes, edges: caseData.ontologyEdges,
    events: caseData.events, mission: caseData, rules: caseData.rules,
    displayRules: caseData.displayRules,
  });
  const supportedLead = analysis.supportedLead;
  const experiencePoints = getExperiencePoints(progress, scoreSummary.totalScore);
  const submittedSuspect = caseData.suspects.find((s) => s.id === progress.submittedSuspectId);
  const conceptsLearned = [
    { name: 'Scripts (Sequences, Scenes, Roles, Props)', active: progress.scriptSolved },
    { name: 'What-If Counterfactual Thinking', active: progress.scriptSolved },
    { name: 'Ontologies (Classes, Instances, IS-A)', active: (progress.inspectedNodeIds?.length || 0) >= 2 },
    { name: 'Rule-Based Inference & Contradictions', active: progress.reasoningRun },
    { name: 'Separating Facts vs. Assumptions', active: progress.briefingReviewed },
  ];

  useEffect(() => {
    const clearPrintMode = () => document.body.classList.remove('printing-certificate-only');
    window.addEventListener('afterprint', clearPrintMode);
    return () => {
      window.removeEventListener('afterprint', clearPrintMode);
      clearPrintMode();
    };
  }, []);

  const printCertificate = () => {
    document.body.classList.add('printing-certificate-only');
    window.print();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      {/* Hero Summary Card */}
      <section className="kq-glass relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div
          className={`pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-[100px] ${
            scoreSummary.mysterySolved ? 'bg-emerald-500/20' : 'bg-kq-primary/20'
          }`}
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-kq-border bg-kq-bg2 px-3.5 py-1 text-xs font-semibold">
              {scoreSummary.mysterySolved ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-400">MYSTERY SOLVED</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-amber-400" />
                  <span className="text-amber-400">INVESTIGATION IN PROGRESS</span>
                </>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold text-kq-text sm:text-4xl">
              {scoreSummary.mysterySolved
                ? `${caseData.code} Progress Complete`
                : 'Your Investigation Report'}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-kq-muted sm:text-base">
              {scoreSummary.mysterySolved
                ? `Outstanding evidence review. Your supported lead is ${supportedLead?.name || 'not established'}; the rule engine ranks leads and does not determine guilt.`
                : submittedSuspect
                ? `You submitted ${submittedSuspect.name}, which is not supported by the verified timeline. Revisit the AI Reasoning Centre to check contradictions and revise your deduction.`
                : `Complete each module and review your final evidence-supported lead in the AI Reasoning Centre for ${caseData.code}.`}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-kq-muted">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-kq-secondary" />
                Time Elapsed: <strong className="text-kq-text">{elapsedMinutes}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-amber-400" />
                Badges: <strong className="text-kq-text">{scoreSummary.unlockedCount}/4</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Milestones:{' '}
                <strong className="text-kq-text">
                  {scoreSummary.completedMilestones}/{scoreSummary.totalMilestones}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-kq-highlight" />
                {getDetectiveRank(experiencePoints)} · <strong className="text-kq-text">{experiencePoints} XP</strong>
              </span>
            </div>
          </div>

          {/* Animated Radial Score Ring */}
          <div className="flex shrink-0 flex-col items-center justify-center rounded-3xl border border-kq-border bg-kq-bg2/80 px-7 py-5">
            <RadialProgress
              id="results-score"
              value={scoreSummary.totalScore}
              max={100}
              size={136}
              strokeWidth={11}
              label={`${scoreSummary.totalScore}`}
              sublabel={`out of ${scoreSummary.maxScore}`}
              colorStart={scoreSummary.mysterySolved ? '#22C55E' : '#6366F1'}
              colorEnd="#06B6D4"
            />
            <div className="mt-3 text-xs font-semibold text-kq-secondary">
              {scoreSummary.completionPct}% Mission Complete
            </div>
          </div>
        </div>
      </section>

      {/* Official Solution Reveal (only once reasoning run or deduction submitted) */}
      {(scoreSummary.mysterySolved || progress.reasoningRun) && (
        <section className="kq-glass rounded-3xl border border-emerald-500/35 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
            Supported Investigative Lead: {supportedLead?.name || 'No lead met the evidence threshold'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-kq-text">
            {supportedLead
              ? `${supportedLead.name} is ranked as a follow-up lead from ${supportedLead.evidenceIds.length} linked records (${supportedLead.confidence}% heuristic evidence support). This does not establish guilt.`
              : 'The available structured evidence did not meet the minimum convergence threshold for a lead.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(supportedLead?.evidenceIds || []).map((id) => (
              <span
                key={id}
                className="rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300"
              >
                {id}
              </span>
            ))}
          </div>
        </section>
      )}

      {scoreSummary.mysterySolved && (
        <section className="print-certificate kq-glass rounded-3xl border border-kq-secondary/40 p-8 text-center sm:p-12">
          <Award className="mx-auto h-10 w-10 text-kq-secondary" />
          <p className="mt-3 font-mono text-xs font-bold tracking-[0.2em] text-kq-secondary">KNOWLEDGE QUEST · LEARNING RECORD</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-kq-text">Investigation Completion Certificate</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-kq-muted">This browser-generated certificate recognizes completion of the fictional case investigation and its evidence-based learning activities. It is not an accredited academic credential.</p>
          <p className="mt-5 text-lg font-semibold text-kq-text">{caseData.code} · {caseData.title}</p>
          <p className="mt-2 text-sm text-kq-muted">{getDetectiveRank(experiencePoints)} · {experiencePoints} XP · {scoreSummary.totalScore}/100 case score</p>
          <p className="mt-2 text-xs text-kq-muted">Completed {progress.completedAt ? new Date(progress.completedAt).toLocaleDateString() : new Date().toLocaleDateString()}</p>
          <button type="button" onClick={printCertificate} className="print:hidden mx-auto mt-5 inline-flex items-center gap-2 rounded-xl bg-kq-primary px-4 py-2.5 text-sm font-bold text-white"><Printer className="h-4 w-4" /> Print certificate</button>
        </section>
      )}

      {/* Score Breakdown + Concepts Learned */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="kq-glass rounded-2xl p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-kq-text">
            Score Breakdown
          </h2>
          <div className="mt-4 space-y-3.5">
            {scoreSummary.breakdown.map((row) => (
              <div key={row.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-kq-text">
                    {row.done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <span className="h-3.5 w-3.5 rounded-full border border-kq-muted" />
                    )}
                    {row.label}
                  </span>
                  <span className="font-mono font-semibold text-kq-secondary">
                    {row.earned} / {row.max}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/40">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-kq-primary to-kq-secondary transition-all duration-500"
                    style={{ width: `${Math.round((row.earned / row.max) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="kq-glass rounded-2xl p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-kq-text">
            <BookOpen className="h-5 w-5 text-kq-highlight" />
            Concepts Learned
          </h2>
          <ul className="mt-4 space-y-2.5">
            {conceptsLearned.map((concept) => (
              <li
                key={concept.name}
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
                  concept.active
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-kq-text'
                    : 'border-kq-border bg-kq-bg2/60 text-kq-muted'
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    concept.active ? 'text-emerald-400' : 'text-kq-muted opacity-50'
                  }`}
                />
                <span>{concept.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Achievement Badges */}
      <section>
        <h2 className="mb-4 font-display text-xl font-bold text-kq-text">
          Achievement Badges
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {scoreSummary.achievements.map((badge) => {
            const Icon = BADGE_ICONS[badge.icon] || ShieldCheck;
            return (
              <div
                key={badge.id}
                className={`kq-glass rounded-2xl p-5 ${
                  badge.unlocked ? 'ring-1 ring-white/15' : 'opacity-65'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: badge.unlocked ? `${badge.color}22` : 'rgba(100,116,139,0.12)',
                      borderColor: badge.unlocked ? `${badge.color}55` : 'rgba(148,163,184,0.2)',
                      color: badge.unlocked ? badge.color : '#64748B',
                    }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  {badge.unlocked ? (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-400">
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-kq-muted">
                      <Lock className="h-2.5 w-2.5" /> Locked
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-kq-text">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-kq-muted">
                  {badge.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Actions */}
      <section className="flex flex-wrap items-center gap-3">
        <Link
          to="/reasoning"
          state={{ autoReplay: true }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-5 py-3 text-sm font-semibold text-white shadow-glow-indigo transition hover:brightness-110"
        >
          <PlayCircle className="h-4 w-4" />
          Replay Explanation
        </Link>
        <Link
          to="/"
          className="kq-glass inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-kq-text transition hover:border-kq-secondary/60"
        >
          <Home className="h-4 w-4" />
          Return to Dashboard
        </Link>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-5 py-3 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/20"
        >
          <RotateCcw className="h-4 w-4" />
          Restart Mission
        </button>
      </section>
    </motion.div>
  );
}
