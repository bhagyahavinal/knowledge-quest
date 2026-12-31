export const QUIZ_CORRECT_XP = 5;
export const DAILY_CHALLENGE_XP = 10;

const hashText = (value) => [...value].reduce((hash, character) => (
  ((hash * 31) + character.charCodeAt(0)) >>> 0
), 7);

export function getDailyChallenge(caseData, dateKey = new Date().toISOString().slice(0, 10)) {
  const verified = caseData.evidence.filter((item) => item.type === 'fact');
  const otherEvidence = caseData.evidence.filter((item) => item.type !== 'fact');
  if (!verified.length || !otherEvidence.length) return null;

  const seed = hashText(`${caseData.id}:${dateKey}`);
  const answer = verified[seed % verified.length];
  const distractorA = otherEvidence[seed % otherEvidence.length];
  const distractorB = otherEvidence[(seed + 1) % otherEvidence.length];
  const options = [answer, distractorA, distractorB]
    .filter((item, index, list) => list.findIndex((entry) => entry.id === item.id) === index)
    .map((item) => ({ id: item.id, label: `${item.id} · ${item.title}` }))
    .sort((a, b) => hashText(`${dateKey}:${a.id}`) - hashText(`${dateKey}:${b.id}`));

  return {
    id: `${caseData.id}-${dateKey}`,
    prompt: 'Which record is explicitly classified as verified evidence?',
    options,
    answerId: answer.id,
  };
}

export function getDetectiveRank(experiencePoints) {
  if (experiencePoints >= 500) return 'Senior Detective';
  if (experiencePoints >= 250) return 'Lead Investigator';
  if (experiencePoints >= 100) return 'Case Analyst';
  return 'Cadet Detective';
}

export function getExperiencePoints(progress = {}, score = 0) {
  return score + (progress.quizCorrectIds?.length || 0) * QUIZ_CORRECT_XP +
    (progress.dailyChallengeXp || 0);
}
