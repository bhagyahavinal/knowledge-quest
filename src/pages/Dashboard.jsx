import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { lazy, Suspense, useState } from 'react';
import {
  ArrowRight,
  ListOrdered,
  Network,
  BrainCircuit,
  Trophy,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  FileSearch,
  Lock,
  Presentation,
  ClipboardList,
  BarChart3,
  Award,
} from 'lucide-react';
import ScoreCard from '../components/ScoreCard';
import RadialProgress from '../components/RadialProgress';
import CaseCard3D from '../components/CaseCard3D';
import {
  WebGLFallbackBoundary,
  supportsWebGL,
  usePrefersReducedMotion,
} from '../components/three/WebGLFallbackBoundary';
import { getDailyChallenge, getDetectiveRank, getExperiencePoints } from '../logic/learningChallenges';

const HeroBrainScene = lazy(() => import('../components/three/HeroBrainScene'));

function DailyChallenge({ caseData, progress, onComplete }) {
  const dateKey = new Date().toISOString().slice(0, 10);
  const challenge = getDailyChallenge(caseData, dateKey);
  const alreadySolved = progress.dailyChallengeDate === dateKey && progress.dailyChallengeSolved;
  const [selectedId, setSelectedId] = useState('');
  const [feedback, setFeedback] = useState('');
  if (!challenge) return null;

  const checkAnswer = () => {
    if (!selectedId) return;
    if (selectedId === challenge.answerId) {
      if (!alreadySolved) onComplete(dateKey);
      setFeedback('Correct. This daily challenge is based on the selected case file.');
    } else {
      setFeedback('Not quite. Review the evidence classification and try again.');
    }
  };

  return (
    <section className="kq-glass rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold text-kq-secondary">DAILY CASE CHALLENGE · {dateKey}</p>
          <h2 className="mt-1 font-display text-base font-bold text-kq-text">{challenge.prompt}</h2>
        </div>
        <Award className="h-5 w-5 shrink-0 text-amber-400" />
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {challenge.options.map((option) => (
          <button key={option.id} type="button" disabled={alreadySolved} aria-pressed={selectedId === option.id}
            onClick={() => { setSelectedId(option.id); setFeedback(''); }}
            className={`rounded-xl border p-3 text-left text-xs transition ${selectedId === option.id ? 'border-kq-secondary bg-kq-secondary/10 text-kq-text' : 'border-kq-border bg-kq-bg2/60 text-kq-muted'} disabled:opacity-70`}>
            {option.label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-kq-muted" aria-live="polite">{alreadySolved ? 'Completed today · +10 challenge XP' : feedback}</p>
        {!alreadySolved && <button type="button" onClick={checkAnswer} disabled={!selectedId} className="rounded-lg bg-kq-primary px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Check answer</button>}
      </div>
    </section>
  );
}

const ACHIEVEMENT_ICONS = {
  'list-ordered': ListOrdered,
  network: Network,
  'brain-circuit': BrainCircuit,
  'shield-check': ShieldCheck,
};

function HeroNetworkIllustration({ caseCode, objectName, locationName }) {
  return (
    <div className="relative mx-auto flex h-72 w-full max-w-md items-center justify-center sm:h-80">
      {/* Glow rings */}
      <div className="absolute h-56 w-56 animate-pulse-slow rounded-full border border-kq-primary/25 bg-kq-primary/5 blur-[1px]" />
      <div className="absolute h-40 w-40 rounded-full border border-dashed border-kq-secondary/35" />

      <svg viewBox="0 0 360 280" className="relative h-full w-full drop-shadow-2xl">
        <defs>
          <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.85" />
          </linearGradient>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="180" cy="140" r="78" fill="url(#coreGlow)" />

        {/* Connection lines */}
        <g stroke="url(#edgeGrad)" strokeWidth="2" strokeLinecap="round">
          <line x1="180" y1="140" x2="72" y2="70" strokeDasharray="5 5" />
          <line x1="180" y1="140" x2="292" y2="72" />
          <line x1="180" y1="140" x2="68" y2="212" />
          <line x1="180" y1="140" x2="292" y2="210" strokeDasharray="5 5" />
          <line x1="72" y1="70" x2="180" y2="34" strokeOpacity="0.45" />
          <line x1="292" y1="72" x2="180" y2="34" strokeOpacity="0.45" />
          <line x1="68" y1="212" x2="180" y2="246" strokeOpacity="0.45" />
          <line x1="292" y1="210" x2="180" y2="246" strokeOpacity="0.45" />
        </g>

        {/* Edge Labels with pill backgrounds for crisp readability */}
        <g className="font-mono text-[8.5px] font-bold" textAnchor="middle">
          <rect x="104" y="92" width="32" height="14" rx="5" fill="#0F172A" stroke="#A78BFA" strokeOpacity="0.6" strokeWidth="1" />
          <text x="120" y="102" fill="#E2E8F0">IS-A</text>

          <rect x="218" y="94" width="54" height="14" rx="5" fill="#0F172A" stroke="#06B6D4" strokeOpacity="0.6" strokeWidth="1" />
          <text x="245" y="104" fill="#E2E8F0">TRIGGERS</text>

          <rect x="86" y="176" width="64" height="14" rx="5" fill="#0F172A" stroke="#22C55E" strokeOpacity="0.6" strokeWidth="1" />
          <text x="118" y="186" fill="#E2E8F0">PRESENT-AT</text>

          <rect x="220" y="176" width="48" height="14" rx="5" fill="#0F172A" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1" />
          <text x="244" y="186" fill="#E2E8F0">INFERS</text>
        </g>

        {/* Outer Nodes */}
        <g>
          <rect x="28" y="48" width="88" height="40" rx="12" fill="#151E35" stroke="#A78BFA" strokeWidth="1.8" />
          <text x="72" y="66" textAnchor="middle" fill="#A78BFA" fontSize="8.5" fontWeight="700">CLASS</text>
          <text x="72" y="80" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">Person</text>

          <rect x="246" y="50" width="92" height="40" rx="12" fill="#151E35" stroke="#06B6D4" strokeWidth="1.8" />
          <text x="292" y="68" textAnchor="middle" fill="#06B6D4" fontSize="8.5" fontWeight="700">SCRIPT</text>
          <text x="292" y="82" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">Timeline</text>

          <rect x="22" y="192" width="94" height="40" rx="12" fill="#151E35" stroke="#22C55E" strokeWidth="1.8" />
          <text x="69" y="210" textAnchor="middle" fill="#22C55E" fontSize="8.5" fontWeight="700">LOCATION</text>
          <text x="69" y="224" textAnchor="middle" fill="#F8FAFC" fontSize="9" fontWeight="700">{locationName.slice(0, 15)}</text>

          <rect x="244" y="190" width="96" height="40" rx="12" fill="#151E35" stroke="#F59E0B" strokeWidth="1.8" />
          <text x="292" y="208" textAnchor="middle" fill="#F59E0B" fontSize="8.5" fontWeight="700">OBJECT</text>
          <text x="292" y="222" textAnchor="middle" fill="#F8FAFC" fontSize="8.5" fontWeight="700">{objectName.slice(0, 16)}</text>

          <circle cx="180" cy="34" r="10" fill="#151E35" stroke="#6366F1" strokeWidth="2" />
          <circle cx="180" cy="34" r="3.5" fill="#A78BFA" />
          <circle cx="180" cy="246" r="10" fill="#151E35" stroke="#06B6D4" strokeWidth="2" />
          <circle cx="180" cy="246" r="3.5" fill="#22C55E" />
        </g>

        {/* Central Hub Node */}
        <g>
          <circle cx="180" cy="140" r="38" fill="#10172A" stroke="#6366F1" strokeWidth="2.5" />
          <circle cx="180" cy="140" r="30" fill="#6366F1" fillOpacity="0.18" />
          <text x="180" y="136" textAnchor="middle" fill="#06B6D4" fontSize="9.5" fontWeight="700">AI ENGINE</text>
          <text x="180" y="152" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700">{caseCode}</text>
        </g>
      </svg>
    </div>
  );
}

export default function Dashboard({ scoreSummary, progress, onStartDemo, caseData, cases, onSelectCase, onDailyChallengeComplete }) {
  const navigate = useNavigate();
  const experiencePoints = getExperiencePoints(progress, scoreSummary.totalScore);
  const webglReady = supportsWebGL();
  const reducedMotion = usePrefersReducedMotion();

  const handleOpenCase = (caseId) => {
    onSelectCase(caseId);
    navigate('/mission');
  };
  const steps = [
    { label: 'Briefing', to: '/mission', done: Boolean(progress?.briefingReviewed) },
    { label: 'Script Lab', to: '/script-lab', done: Boolean(progress?.scriptSolved) },
    { label: 'Ontology', to: '/ontology', done: (progress?.inspectedNodeIds?.length || 0) >= 4 },
    { label: 'Reasoning', to: '/reasoning', done: Boolean(progress?.reasoningRun) },
    { label: 'Results', to: '/results', done: Boolean(scoreSummary.mysterySolved) },
  ];
  const nextStep = steps.find((s) => !s.done) || steps[steps.length - 1];

  const engines = [
    {
      title: 'SCRIPT ENGINE',
      question: '“What happens next?”',
      description:
        `Reconstruct the ${caseData.title} timeline using chronological scenes, roles, props, and What-If simulations.`,
      icon: ListOrdered,
      accent: '#06B6D4',
      to: '/script-lab',
      cta: 'Open Script Lab',
    },
    {
      title: 'ONTOLOGY ENGINE',
      question: '“How are things connected?”',
      description:
        'Explore an interactive React Flow knowledge graph linking People, Objects, Locations, and OWL-style IS-A classes.',
      icon: Network,
      accent: '#A78BFA',
      to: '/ontology',
      cta: 'Explore Knowledge Graph',
    },
    {
      title: 'AI REASONING ENGINE',
      question: '“What can we conclude?”',
      description:
        'Run a transparent rule-based engine combining Scripts and Ontologies to detect contradictions and separate facts from assumptions.',
      icon: BrainCircuit,
      accent: '#6366F1',
      to: '/reasoning',
      cta: 'Run AI Analysis',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      {/* Hero Banner */}
      <section className="kq-glass relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-kq-primary/20 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-kq-secondary/15 blur-[90px]" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-kq-primary/35 bg-kq-primary/12 px-3.5 py-1 text-xs font-semibold text-kq-highlight">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive AI Knowledge Representation Project
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-kq-text sm:text-5xl lg:text-6xl">
              KNOWLEDGE{' '}
              <span className="bg-gradient-to-r from-kq-primary via-kq-highlight to-kq-secondary bg-clip-text text-transparent">
                QUEST
              </span>
            </h1>

            <p className="mt-3 font-display text-lg font-medium text-kq-secondary sm:text-xl">
              Think Like an AI. Solve Like a Detective.
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-kq-muted sm:text-base">
              {caseData.summary} Instead of guessing, use{' '}
              <strong className="text-kq-text">Scripts</strong> to map what happened,{' '}
              <strong className="text-kq-text">Ontologies</strong> to connect every person, object,
              and location, and a{' '}
              <strong className="text-kq-text">rule-based reasoning engine</strong> to solve{' '}
              {caseData.code}: {caseData.title}.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/mission"
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-kq-primary via-cyan-500 to-kq-secondary px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_0_28px_-4px_rgba(6,182,212,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_38px_-2px_rgba(6,182,212,0.85)]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">ENTER INVESTIGATION</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center gap-2 rounded-xl border border-kq-highlight/50 bg-kq-highlight/15 px-4 py-3 text-sm font-semibold text-violet-700 transition hover:-translate-y-0.5 hover:bg-kq-highlight/25 dark:text-kq-highlight"
              >
                <Presentation className="h-4 w-4" />
                Start Demo Mode
              </button>
              <Link
                to="/script-lab"
                className="kq-glass inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-kq-text transition hover:-translate-y-0.5 hover:border-kq-secondary/60 hover:text-kq-secondary"
              >
                <ListOrdered className="h-4 w-4 text-kq-secondary" />
                Learn Scripts
              </Link>
              <Link
                to="/ontology"
                className="kq-glass inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-kq-text transition hover:-translate-y-0.5 hover:border-kq-highlight/60 hover:text-kq-highlight"
              >
                <Network className="h-4 w-4 text-kq-highlight" />
                Explore Ontologies
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {webglReady ? (
              <WebGLFallbackBoundary
                fallback={
                  <HeroNetworkIllustration
                    caseCode={caseData.code}
                    objectName={caseData.objects[0]?.name || 'Case object'}
                    locationName={caseData.locations[0]?.name || 'Case location'}
                  />
                }
              >
                <Suspense
                  fallback={
                    <HeroNetworkIllustration
                      caseCode={caseData.code}
                      objectName={caseData.objects[0]?.name || 'Case object'}
                      locationName={caseData.locations[0]?.name || 'Case location'}
                    />
                  }
                >
                  <HeroBrainScene
                    caseCode={caseData.code}
                    objectName={caseData.objects[0]?.name || 'Case object'}
                    locationName={caseData.locations[0]?.name || 'Case location'}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              </WebGLFallbackBoundary>
            ) : (
              <HeroNetworkIllustration
                caseCode={caseData.code}
                objectName={caseData.objects[0]?.name || 'Case object'}
                locationName={caseData.locations[0]?.name || 'Case location'}
              />
            )}
          </div>
        </div>
      </section>

      {/* Key Metrics with live radial progress chart */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="kq-glass kq-glass-hover flex items-center justify-between gap-4 rounded-2xl p-5 sm:col-span-2 lg:col-span-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-kq-muted">
              Investigation Readiness
            </p>
            <p className="mt-1.5 font-display text-lg font-bold text-kq-text">
              {scoreSummary.mysterySolved ? 'Case Closed!' : `${scoreSummary.completedMilestones} of ${scoreSummary.totalMilestones} Objectives`}
            </p>
            <p className="mt-1 text-xs text-kq-muted">
              Score: <strong className="font-mono text-kq-secondary">{scoreSummary.totalScore}/100</strong> • {scoreSummary.unlockedCount}/4 badges
            </p>
            <p className="mt-1 text-[11px] text-kq-muted">{getDetectiveRank(experiencePoints)} · {experiencePoints} XP</p>
          </div>
          <RadialProgress
            id="dash-readiness"
            value={scoreSummary.completionPct}
            max={100}
            size={92}
            strokeWidth={8}
            label={`${scoreSummary.completionPct}%`}
            sublabel="Done"
          />
        </div>
        <div className="lg:col-span-3">
          <ScoreCard
            label="Total Cases"
            value={`${cases.length} Cases`}
            subtitle={`${cases.filter((c) => {
              try {
                const k = c.id === 'CASE-001' ? 'knowledge_quest_progress_v1' : `knowledge_quest_progress_v1_${c.id}`;
                const raw = window.localStorage.getItem(k);
                return raw && JSON.parse(raw).deductionCorrect;
              } catch { return false; }
            }).length} Completed • ${scoreSummary.totalScore}/100 Active`}
            icon={Trophy}
            accent="#F59E0B"
          />
        </div>
        <div className="lg:col-span-2">
          <ScoreCard
            label="AI Reasoning"
            value={progress.reasoningRun ? 'Executed' : 'Pending'}
            subtitle={`${scoreSummary.unlockedCount}/4 Badges`}
            icon={BrainCircuit}
            accent="#A78BFA"
          />
        </div>
        <div className="lg:col-span-3">
          <ScoreCard
            label="Active Case"
            value={scoreSummary.mysterySolved ? 'Solved' : 'Active'}
            subtitle={`${caseData.code}: ${caseData.title}`}
            icon={FileSearch}
            accent="#06B6D4"
          />
        </div>
      </section>

      <DailyChallenge caseData={caseData} progress={progress} onComplete={onDailyChallengeComplete} />

      {/* Investigation Roadmap Strip */}
      <section className="kq-glass rounded-2xl p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {steps.map((step, idx) => (
              <div key={step.label} className="flex items-center gap-2 sm:gap-3">
                <Link
                  to={step.to}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    step.done
                      ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                      : nextStep.label === step.label
                      ? 'border-kq-primary bg-kq-primary/15 text-kq-text shadow-sm'
                      : 'border-kq-border bg-kq-bg2/60 text-kq-muted hover:text-kq-text'
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                  ) : (
                    <span className="font-mono text-[10px] opacity-80">{idx + 1}</span>
                  )}
                  {step.label}
                </Link>
                {idx < steps.length - 1 && (
                  <span className="hidden text-xs text-kq-muted sm:inline">→</span>
                )}
              </div>
            ))}
          </div>

          <Link
            to={nextStep.to}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-kq-primary/15 px-4 py-2 text-xs font-bold text-kq-primary transition hover:bg-kq-primary hover:text-white dark:text-kq-highlight dark:hover:text-white"
          >
            {scoreSummary.mysterySolved ? 'View Case Report' : `Continue: ${nextStep.label}`}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Three Core Engine Cards */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-kq-text sm:text-2xl">
              Investigation Modules
            </h2>
            <p className="text-sm text-kq-muted">
              Three interactive AI Knowledge Representation engines working together.
            </p>
          </div>
          <Link
            to="/learn"
            className="hidden text-xs font-semibold text-kq-secondary hover:underline sm:inline"
          >
            Read theory guide →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {engines.map(({ title, question, description, icon: Icon, accent, to, cta }) => (
            <div
              key={title}
              className="kq-glass kq-glass-hover flex flex-col rounded-2xl p-6"
            >
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl border"
                style={{
                  backgroundColor: `${accent}1A`,
                  borderColor: `${accent}44`,
                  color: accent,
                }}
              >
                <Icon className="h-6 w-6" />
              </div>
              <p
                className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider"
                style={{ color: accent }}
              >
                {title}
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-kq-text">
                {question}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-kq-muted">
                {description}
              </p>
              <Link
                to={to}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold transition hover:gap-2.5"
                style={{ color: accent }}
              >
                {cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="font-display text-xl font-bold text-kq-text sm:text-2xl">
            3D Investigation Case Files
          </h2>
          <p className="text-sm text-kq-muted">
            Select any of the five independent cases to open its dossier, 3D knowledge graph, timeline, and AI reasoning engine.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cases.map((item, idx) => (
            <CaseCard3D
              key={item.id}
              item={item}
              index={idx}
              isSelected={item.id === caseData.id}
              onOpenCase={handleOpenCase}
            />
          ))}
        </div>
      </section>

      {/* Achievement Badges Preview */}
      <section className="grid gap-4 md:grid-cols-2">
        <Link to="/investigation" className="kq-glass kq-glass-hover flex items-center gap-4 rounded-2xl p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-kq-secondary"><ClipboardList className="h-5 w-5" /></span>
          <span><strong className="block font-display text-sm text-kq-text">Investigation Workspace</strong><span className="mt-1 block text-xs text-kq-muted">Filter evidence, create relationships, and ask the local detective assistant.</span></span>
          <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-kq-secondary" />
        </Link>
        <Link to="/analytics" className="kq-glass kq-glass-hover flex items-center gap-4 rounded-2xl p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-kq-highlight"><BarChart3 className="h-5 w-5" /></span>
          <span><strong className="block font-display text-sm text-kq-text">Analytics Dashboard</strong><span className="mt-1 block text-xs text-kq-muted">Review progress, evidence coverage, contradictions, and score.</span></span>
          <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-kq-highlight" />
        </Link>
      </section>

      {/* Achievement Badges Preview */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-kq-text sm:text-2xl">
              Detective Achievements
            </h2>
            <p className="text-sm text-kq-muted">
              Progress saves automatically in your browser’s LocalStorage.
            </p>
          </div>
          <Link
            to="/results"
            className="text-xs font-semibold text-kq-highlight hover:underline"
          >
            Full results →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {scoreSummary.achievements.map((badge) => {
            const Icon = ACHIEVEMENT_ICONS[badge.icon] || ShieldCheck;
            return (
              <div
                key={badge.id}
                className={`kq-glass rounded-2xl p-5 transition ${
                  badge.unlocked ? 'ring-1 ring-white/10' : 'opacity-70'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: badge.unlocked ? `${badge.color}22` : 'rgba(100,116,139,0.12)',
                      borderColor: badge.unlocked ? `${badge.color}55` : 'rgba(148,163,184,0.2)',
                      color: badge.unlocked ? badge.color : '#64748B',
                    }}
                  >
                    <Icon className="h-5 w-5" />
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
                <h3 className="mt-3 font-display text-sm font-bold text-kq-text">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-kq-muted">
                  {badge.description}
                </p>
                <p className="mt-2.5 font-mono text-[10px] text-kq-muted">
                  {badge.requirement}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
