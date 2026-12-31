import { motion } from 'framer-motion';
import { BarChart3, Clock3, FileCheck2, Gauge, Lightbulb, ShieldAlert, Users } from 'lucide-react';
import { runReasoningEngine } from '../logic/reasoningEngine';
import { computeScoreSummary } from '../logic/scoringEngine';
import { getDetectiveRank, getExperiencePoints } from '../logic/learningChallenges';

function Metric({ label, value, icon: Icon, accent }) {
  return <article className="kq-glass rounded-2xl p-4"><div className="flex items-center justify-between"><span className="text-xs text-kq-muted">{label}</span><Icon className="h-4 w-4" style={{ color: accent }} /></div><div className="mt-2 font-display text-2xl font-bold text-kq-text">{value}</div></article>;
}

function readCaseProgress(caseData) {
  const key = caseData.id === 'CASE-001'
    ? 'knowledge_quest_progress_v1'
    : `knowledge_quest_progress_v1_${caseData.id}`;
  try {
    return JSON.parse(window.localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

export default function Analytics({ scoreSummary, progress, elapsedMinutes, caseData, cases }) {
  const analysis = runReasoningEngine({
    evidence: caseData.evidence, suspects: caseData.suspects,
    nodes: caseData.ontologyNodes, edges: caseData.ontologyEdges,
    events: caseData.events, mission: caseData, rules: caseData.rules,
    displayRules: caseData.displayRules,
  });
  const evidenceItems = caseData.evidence;
  const verified = evidenceItems.filter((item) => item.type === 'fact').length;
  const unverified = evidenceItems.filter((item) => item.type === 'assumption').length;
  const eliminated = analysis.suspectAssessments.filter((item) => item.status === 'Temporally Ruled Out').length;
  const caseProgress = cases.map((item) => ({ caseData: item, progress: readCaseProgress(item) }));
  const completedCases = caseProgress.filter((item) => item.progress?.deductionCorrect).length;
  const activeCases = caseProgress.filter((item) => item.progress && !item.progress.deductionCorrect).length;
  const totalXP = caseProgress.reduce((sum, item) => item.progress
    ? sum + getExperiencePoints(
      item.progress,
      computeScoreSummary(item.progress, item.caseData.scoring, item.caseData.events.length).totalScore
    )
    : sum, 0);
  const rows = [
    { label: 'Verified evidence reviewed', value: progress.briefingReviewed ? verified : 0, max: verified, color: '#22C55E' },
    { label: 'Ontology exploration', value: Math.min(progress.inspectedNodeIds?.length || 0, 4), max: 4, color: '#A78BFA' },
    { label: 'Reasoning analysis', value: progress.reasoningRun ? analysis.stats.successfulInferences : 0, max: analysis.stats.successfulInferences || 1, color: '#06B6D4' },
    { label: 'Script sequence', value: progress.scriptSolved ? caseData.events.length : progress.scriptBestCorrect || 0, max: caseData.events.length, color: '#F59E0B' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <header className="kq-glass rounded-3xl p-6 sm:p-8">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-kq-secondary"><BarChart3 className="h-4 w-4" /> INVESTIGATION ANALYTICS</span>
        <h1 className="mt-3 font-display text-3xl font-bold text-kq-text">Progress & Performance</h1>
        <p className="mt-2 text-sm text-kq-muted">Metrics are computed from this browser’s saved activity and the deterministic evidence engine. No leaderboard or server-side tracking is used.</p>
      </header>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Total cases" value={cases.length} icon={BarChart3} accent="#06B6D4" />
        <Metric label="Completed cases" value={completedCases} icon={FileCheck2} accent="#22C55E" />
        <Metric label="Active cases" value={activeCases} icon={Clock3} accent="#F59E0B" />
        <Metric label="XP across saved cases" value={totalXP} icon={Gauge} accent="#A78BFA" />
        <Metric label="Personal detective rank" value={getDetectiveRank(totalXP)} icon={Users} accent="#F59E0B" />
        <Metric label="Investigation complete" value={`${scoreSummary.completionPct}%`} icon={Gauge} accent="#06B6D4" />
        <Metric label="Evidence examined" value={progress.reasoningRun ? evidenceItems.length : 0} icon={FileCheck2} accent="#22C55E" />
        <Metric label="Contradictions detected" value={analysis.stats.contradictionsCount} icon={ShieldAlert} accent="#F59E0B" />
        <Metric label="Successful inferences" value={analysis.stats.successfulInferences} icon={Lightbulb} accent="#A78BFA" />
        <Metric label="Verified evidence" value={verified} icon={FileCheck2} accent="#22C55E" />
        <Metric label="Unverified assumptions" value={unverified} icon={ShieldAlert} accent="#EF4444" />
        <Metric label="Suspects temporally eliminated" value={eliminated} icon={Users} accent="#A78BFA" />
        <Metric label="Investigation time" value={elapsedMinutes} icon={Clock3} accent="#06B6D4" />
      </section>
      <section className="kq-glass rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-kq-text">Module performance · {caseData.code}</h2>
        <div className="mt-4 space-y-4">
          {rows.map((row) => {
            const pct = Math.round((row.value / row.max) * 100);
            return <div key={row.label}><div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="text-kq-text">{row.label}</span><span className="font-mono text-kq-muted">{row.value}/{row.max}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-slate-500/20"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: row.color }} /></div></div>;
          })}
        </div>
        <div className="mt-5 rounded-xl border border-kq-border bg-kq-bg2/60 p-4 text-xs text-kq-muted">
          <strong className="text-kq-text">Performance score:</strong> {scoreSummary.totalScore}/100 from the existing mission rubric. Evidence reliability is displayed separately and is not an accusation score.
        </div>
      </section>
    </motion.div>
  );
}
