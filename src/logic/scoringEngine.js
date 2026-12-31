/**
 * Scoring & Achievement Engine — calculates total score out of 100,
 * completion percentage, and unlocked detective badges from persisted progress.
 */

export const SCORE_BREAKDOWN = {
  briefing: { max: 10, label: 'Mission Briefing Reviewed' },
  script: { max: 30, label: 'Script Lab Timeline Solved' },
  ontology: { max: 20, label: 'Ontology Graph Explored' },
  reasoning: { max: 20, label: 'AI Reasoning Analysis Executed' },
  deduction: { max: 20, label: 'Final Suspect Deduction Correct' },
};

export function computeScoreSummary(progress, scoreConfig = SCORE_BREAKDOWN, scriptTotal = 6, nodeTarget = 4) {
  const rubric = Object.fromEntries(Object.keys(SCORE_BREAKDOWN).map((key) => {
    const configured = scoreConfig?.[key];
    return [key, typeof configured === 'number'
      ? { ...SCORE_BREAKDOWN[key], max: configured }
      : { ...SCORE_BREAKDOWN[key], ...configured }];
  }));
  const briefingPts = progress.briefingReviewed ? rubric.briefing.max : 0;

  let scriptPts = 0;
  if (progress.scriptSolved) {
    scriptPts = rubric.script.max;
  } else if (progress.scriptBestCorrect > 0) {
    // Partial credit up to 15 pts for progress before solving fully
    const partialCap = Math.round(rubric.script.max / 2);
    scriptPts = Math.min(partialCap, Math.round((progress.scriptBestCorrect / Math.max(1, scriptTotal)) * partialCap));
  }

  const uniqueNodes = progress.inspectedNodeIds?.length || 0;
  const ontologyMax = rubric.ontology.max;
  const ontologyPts =
    uniqueNodes >= nodeTarget
      ? ontologyMax
      : Math.round((Math.min(uniqueNodes, nodeTarget) / nodeTarget) * ontologyMax);
  const reasoningPts = progress.reasoningRun ? rubric.reasoning.max : 0;
  const deductionPts = progress.deductionCorrect ? rubric.deduction.max : 0;
  const maxScore = Object.values(rubric).reduce((total, item) => total + item.max, 0);

  const totalScore = Math.min(
    maxScore,
    briefingPts + scriptPts + ontologyPts + reasoningPts + deductionPts
  );

  // Completion percentage counts the 5 core milestones
  const completedMilestones = [
    progress.briefingReviewed,
    progress.scriptSolved,
    uniqueNodes >= nodeTarget,
    progress.reasoningRun,
    Boolean(progress.submittedSuspectId),
  ].filter(Boolean).length;

  const completionPct = Math.round((completedMilestones / 5) * 100);

  const breakdown = [
    {
      id: 'briefing',
      label: rubric.briefing.label,
      earned: briefingPts,
      max: rubric.briefing.max,
      done: progress.briefingReviewed,
    },
    {
      id: 'script',
      label: rubric.script.label,
      earned: scriptPts,
      max: rubric.script.max,
      done: progress.scriptSolved,
    },
    {
      id: 'ontology',
      label: `${rubric.ontology.label} (${Math.min(uniqueNodes, nodeTarget)}/${nodeTarget} nodes)`,
      earned: ontologyPts,
      max: ontologyMax,
      done: uniqueNodes >= nodeTarget,
    },
    {
      id: 'reasoning',
      label: rubric.reasoning.label,
      earned: reasoningPts,
      max: rubric.reasoning.max,
      done: progress.reasoningRun,
    },
    {
      id: 'deduction',
      label: rubric.deduction.label,
      earned: deductionPts,
      max: rubric.deduction.max,
      done: progress.deductionCorrect,
    },
  ];

  const achievements = [
    {
      id: 'script-master',
      title: 'Script Master',
      description: 'Correctly reconstruct the selected case event sequence.',
      unlocked: progress.scriptSolved,
      color: '#06B6D4',
      icon: 'list-ordered',
      requirement: 'Solve Script Lab',
    },
    {
      id: 'ontology-explorer',
      title: 'Ontology Explorer',
      description: 'Inspect at least 4 distinct nodes across the interactive knowledge graph.',
      unlocked: uniqueNodes >= 4,
      color: '#A78BFA',
      icon: 'network',
      requirement: `${Math.min(uniqueNodes, 4)}/4 nodes inspected`,
    },
    {
      id: 'logical-thinker',
      title: 'Logical Thinker',
      description: 'Execute the Rule-Based Reasoning Engine and inspect contradictions.',
      unlocked: progress.reasoningRun,
      color: '#F59E0B',
      icon: 'brain-circuit',
      requirement: 'Run AI Analysis',
    },
    {
      id: 'ai-detective',
      title: 'AI Detective',
      description: 'Submit the supported investigative lead and earn at least 80 points.',
      unlocked: Boolean(progress.deductionCorrect && totalScore >= 80),
      color: '#22C55E',
      icon: 'shield-check',
      requirement: 'Correct culprit + 80+ pts',
    },
  ];

  return {
    totalScore,
    maxScore,
    completionPct,
    completedMilestones,
    totalMilestones: 5,
    breakdown,
    achievements,
    unlockedCount: achievements.filter((a) => a.unlocked).length,
    mysterySolved: Boolean(progress.deductionCorrect),
  };
}
