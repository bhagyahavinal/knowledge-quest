import test from 'node:test';
import assert from 'node:assert/strict';
import { backwardChain, forwardChain, INFERENCE_RULES, runReasoningEngine } from './reasoningEngine.js';
import { evaluateEventSequence, moveItem } from './scriptEngine.js';
import { computeScoreSummary } from './scoringEngine.js';
import { answerInvestigationQuestion } from './detectiveAssistant.js';
import { CORRECT_EVENT_SEQUENCE } from '../data/scriptData.js';
import { CASES, DEFAULT_CASE_ID, getCase } from '../data/caseLibrary.js';
import { getDailyChallenge, getDetectiveRank, getExperiencePoints } from './learningChallenges.js';

test('reasoning derives a lead from claims and excludes assumptions', () => {
  const result = runReasoningEngine();
  assert.equal(result.supportedLead?.id, 'arjun');
  assert.ok(result.supportedLead.confidence > 0);
  assert.ok(result.supportedLead.evidenceIds.includes('F-07'));
  assert.ok(result.supportedLead.evidenceIds.includes('F-08'));
  assert.equal(result.suspectAssessments.find((item) => item.id === 'rahul').status, 'Temporally Ruled Out');
  assert.equal(result.excludedAssumptions.length, 3);
  assert.ok(result.contradictions.some((item) => item.evidenceIds.includes('W-02')));
  assert.ok(result.forwardInferences.some((fact) => fact.predicate === 'potential-lead'));
  assert.equal(result.leadProof.proved, true);
  assert.equal(result.leadProof.ruleId, 'FWD-LEAD');
});

test('forward and backward chaining retain the evidence proof path', () => {
  const facts = [
    { subject: 'detective', predicate: 'used-credential', object: 'card', evidenceId: 'E1', confidence: 90 },
    { subject: 'detective', predicate: 'carried-matching-item', object: 'laptop', evidenceId: 'E2', confidence: 80 },
  ];
  const forward = forwardChain(facts);
  const derived = forward.facts.find((fact) => fact.predicate === 'potential-lead');
  assert.deepEqual(derived.evidenceIds, ['E1', 'E2']);
  const proof = backwardChain({ subject: 'detective', predicate: 'potential-lead', object: 'laptop' }, INFERENCE_RULES, facts);
  assert.equal(proof.proved, true);
  assert.deepEqual(proof.evidenceIds, ['E1', 'E2']);
});

test('reasoning does not emit a lead when the evidence has no structured support', () => {
  const result = runReasoningEngine({
    evidence: [{ id: 'A', type: 'assumption', title: 'Rumor', reliability: 'Unreliable', entityIds: ['x'] }],
    suspects: [{ id: 'x', name: 'X', role: 'Person' }],
    nodes: [],
    edges: [],
    events: [],
  });
  assert.equal(result.supportedLead, null);
  assert.equal(result.suspectAssessments[0].confidence, 0);
});

test('script engine detects missing and duplicate events and validates dependencies', () => {
  const partial = evaluateEventSequence([CORRECT_EVENT_SEQUENCE[0], CORRECT_EVENT_SEQUENCE[0]]);
  assert.equal(partial.isComplete, false);
  assert.equal(partial.missingEvents.length, CORRECT_EVENT_SEQUENCE.length - 1);
  assert.match(partial.feedback[1].explanation, /Duplicate/);
  const extra = evaluateEventSequence([...CORRECT_EVENT_SEQUENCE, { id: 'outside', title: 'Unregistered event' }]);
  assert.equal(extra.isComplete, false);
  assert.match(extra.feedback.at(-1).explanation, /not part of the selected reference script/);

  const dependent = [
    { id: 'second', title: 'Second', time: '2:00', dependsOn: ['first'] },
    { id: 'first', title: 'First', time: '1:00' },
  ];
  assert.ok(evaluateEventSequence(dependent, [...dependent].reverse()).dependencyErrors.length > 0);
});

test('script move helper preserves input and moves the requested event', () => {
  const events = [1, 2, 3];
  assert.deepEqual(moveItem(events, 0, 2), [2, 3, 1]);
  assert.deepEqual(events, [1, 2, 3]);
});

test('score engine caps score at 100 and awards only completed milestones', () => {
  const result = computeScoreSummary({
    briefingReviewed: true, scriptSolved: true, scriptBestCorrect: 6,
    inspectedNodeIds: ['a', 'b', 'c', 'd'], reasoningRun: true,
    deductionCorrect: true, submittedSuspectId: 'arjun',
  });
  assert.equal(result.totalScore, 100);
  assert.equal(result.completionPct, 100);
  assert.equal(result.mysterySolved, true);
});

test('assistant cites evidence and distinguishes uncertainty', () => {
  const result = answerInvestigationQuestion("What contradicts Arjun's statement?");
  assert.match(result.answer, /3:48 PM/);
  assert.deepEqual(result.evidence.map((item) => item.id), ['W-02', 'F-07', 'F-08']);
  assert.match(result.uncertainty, /conflict/);
});

test('case library keeps five independent scenario datasets and supports ID lookup', () => {
  assert.equal(CASES.length, 5);
  assert.equal(getCase(DEFAULT_CASE_ID).title, 'The Missing Laptop');
  assert.equal(new Set(CASES.map((item) => item.id)).size, 5);
  assert.ok(CASES.every((item) => item.suspects.length >= 3 && item.events.length >= 5));
  assert.ok(CASES.every((item) => item.evidence.length >= 6 && item.ontologyNodes.length >= 5));
  assert.notDeepEqual(CASES[1].suspects.map((item) => item.name), CASES[2].suspects.map((item) => item.name));
});

test('case-specific rules derive leads from each independent case evidence set', () => {
  const outputs = CASES.map((item) => runReasoningEngine({
    evidence: item.evidence,
    suspects: item.suspects,
    nodes: item.ontologyNodes,
    edges: item.ontologyEdges,
    events: item.events,
    mission: item,
    rules: item.rules,
    displayRules: item.displayRules,
  }));
  assert.ok(outputs.every((result) => result.supportedLead));
  assert.equal(new Set(outputs.map((result) => result.supportedLead.id)).size, CASES.length);
  assert.ok(outputs.every((result) => result.leadProof.proved));
});

test('daily challenges are deterministic and point to a verified record', () => {
  for (const caseData of CASES) {
    const first = getDailyChallenge(caseData, '2026-03-16');
    const repeated = getDailyChallenge(caseData, '2026-03-16');
    assert.deepEqual(first, repeated);
    assert.ok(first.options.some((option) => option.id === first.answerId));
    assert.equal(caseData.evidence.find((item) => item.id === first.answerId).type, 'fact');
  }
});

test('XP ranks include learning bonuses without changing the mission score', () => {
  assert.equal(getExperiencePoints({ quizCorrectIds: ['a'], dailyChallengeXp: 10 }, 80), 95);
  assert.equal(getDetectiveRank(99), 'Cadet Detective');
  assert.equal(getDetectiveRank(100), 'Case Analyst');
  assert.equal(getDetectiveRank(250), 'Lead Investigator');
  assert.equal(getDetectiveRank(500), 'Senior Detective');
});

test('every case rubric remains capped at 100 points', () => {
  for (const caseData of CASES) {
    const summary = computeScoreSummary({}, caseData.scoring, caseData.events.length);
    assert.equal(summary.maxScore, 100, caseData.code);
    assert.equal(summary.totalScore, 0, caseData.code);
  }
});

test('assistant uses only the selected case records for cross-case questions', () => {
  const caseData = getCase('CASE-005');
  const analysis = runReasoningEngine({
    evidence: caseData.evidence,
    suspects: caseData.suspects,
    nodes: caseData.ontologyNodes,
    edges: caseData.ontologyEdges,
    events: caseData.events,
    mission: caseData,
    rules: caseData.rules,
  });
  const answer = answerInvestigationQuestion('Which statement conflicts with a record?', {
    evidence: caseData.evidence,
    suspects: caseData.suspects,
    mission: caseData,
    events: caseData.events,
    analysis,
  });
  assert.ok(answer.evidence.some((item) => item.id === 'S5-W01'));
  assert.ok(answer.evidence.some((item) => item.id === 'S5-F03'));
  assert.ok(answer.evidence.every((item) => item.id.startsWith('S5-')));
});
