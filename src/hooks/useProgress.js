import { useState, useEffect, useCallback, useMemo } from 'react';
import { computeScoreSummary } from '../logic/scoringEngine';
import { DAILY_CHALLENGE_XP } from '../logic/learningChallenges';

const STORAGE_KEY = 'knowledge_quest_progress_v1';
const THEME_KEY = 'knowledge_quest_theme_v1';

const DEFAULT_PROGRESS = {
  startedAt: Date.now(),
  completedAt: null,
  briefingReviewed: false,
  scriptSolved: false,
  scriptAttempts: 0,
  scriptBestCorrect: 0,
  scriptOrderIds: null,
  inspectedNodeIds: [],
  ontologyFiltersUsed: [],
  reasoningRun: false,
  reasoningTimestamp: null,
  submittedSuspectId: null,
  deductionCorrect: false,
  deductionNotes: '',
  visitedLearn: false,
  correctQuizCount: 0,
  quizCorrectIds: [],
  dailyChallengeDate: null,
  dailyChallengeSolved: false,
  dailyChallengeXp: 0,
};

function readStoredProgress(storageKey) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { ...DEFAULT_PROGRESS, startedAt: Date.now() };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch {
    return { ...DEFAULT_PROGRESS, startedAt: Date.now() };
  }
}

export function useProgress(caseData) {
  const caseId = caseData?.id || 'CASE-001';
  const storageKey = caseId === 'CASE-001' ? STORAGE_KEY : `${STORAGE_KEY}_${caseId}`;
  const [progress, setProgress] = useState(() => readStoredProgress(storageKey));
  const [resetCounter, setResetCounter] = useState(0);
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem(THEME_KEY) || 'dark';
    } catch {
      return 'dark';
    }
  });

  // Sync progress to LocalStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress, storageKey]);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const markBriefingReviewed = useCallback(() => {
    setProgress((prev) => (prev.briefingReviewed ? prev : { ...prev, briefingReviewed: true }));
  }, []);

  const recordScriptAttempt = useCallback((correctCount, isComplete, orderIds) => {
    setProgress((prev) => ({
      ...prev,
      scriptAttempts: prev.scriptAttempts + 1,
      scriptBestCorrect: Math.max(prev.scriptBestCorrect, correctCount),
      scriptSolved: prev.scriptSolved || isComplete,
      scriptOrderIds: orderIds,
    }));
  }, []);

  const saveScriptOrder = useCallback((orderIds) => {
    setProgress((prev) => ({ ...prev, scriptOrderIds: orderIds }));
  }, []);

  const recordNodeInspected = useCallback((nodeId) => {
    setProgress((prev) => {
      if (prev.inspectedNodeIds.includes(nodeId)) return prev;
      return { ...prev, inspectedNodeIds: [...prev.inspectedNodeIds, nodeId] };
    });
  }, []);

  const recordFilterUsed = useCallback((filterId) => {
    setProgress((prev) => {
      if (prev.ontologyFiltersUsed.includes(filterId)) return prev;
      return { ...prev, ontologyFiltersUsed: [...prev.ontologyFiltersUsed, filterId] };
    });
  }, []);

  const recordReasoningRun = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      reasoningRun: true,
      reasoningTimestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
  }, []);

  const submitDeduction = useCallback((suspectId, expectedSuspectId, notes = '') => {
    const isCorrect = Boolean(expectedSuspectId) && suspectId === expectedSuspectId;
    setProgress((prev) => ({
      ...prev,
      submittedSuspectId: suspectId,
      deductionCorrect: isCorrect,
      deductionNotes: notes,
      completedAt: isCorrect ? prev.completedAt || Date.now() : prev.completedAt,
    }));
    return isCorrect;
  }, []);

  const markLearnVisited = useCallback(() => {
    setProgress((prev) => (prev.visitedLearn ? prev : { ...prev, visitedLearn: true }));
  }, []);

  const recordQuizAnswer = useCallback((questionId, correct) => {
    if (!correct) return;
    setProgress((prev) => {
      const completed = Array.isArray(prev.quizCorrectIds) ? prev.quizCorrectIds : [];
      if (completed.includes(questionId)) return prev;
      const quizCorrectIds = [...completed, questionId];
      return { ...prev, quizCorrectIds, correctQuizCount: quizCorrectIds.length };
    });
  }, []);

  const recordDailyChallenge = useCallback((dateKey) => {
    setProgress((prev) => {
      if (prev.dailyChallengeDate === dateKey && prev.dailyChallengeSolved) return prev;
      return {
        ...prev,
        dailyChallengeDate: dateKey,
        dailyChallengeSolved: true,
        dailyChallengeXp: (prev.dailyChallengeXp || 0) + DAILY_CHALLENGE_XP,
      };
    });
  }, []);

  const restartMission = useCallback(() => {
    const fresh = { ...DEFAULT_PROGRESS, startedAt: Date.now() };
    setProgress(fresh);
    setResetCounter((c) => c + 1);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  const scoreSummary = useMemo(
    () => computeScoreSummary(progress, caseData?.scoring, caseData?.events?.length, 4),
    [progress, caseData]
  );

  // Human-readable elapsed time string
  const elapsedMinutes = useMemo(() => {
    const end = progress.completedAt || Date.now();
    const diffSec = Math.max(1, Math.floor((end - (progress.startedAt || end)) / 1000));
    if (diffSec < 60) return `${diffSec}s`;
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    return `${mins}m ${secs}s`;
  }, [progress.completedAt, progress.startedAt]);

  return {
    progress,
    resetCounter,
    scoreSummary,
    elapsedMinutes,
    theme,
    toggleTheme,
    markBriefingReviewed,
    recordScriptAttempt,
    saveScriptOrder,
    recordNodeInspected,
    recordFilterUsed,
    recordReasoningRun,
    submitDeduction,
    markLearnVisited,
    recordQuizAnswer,
    recordDailyChallenge,
    restartMission,
  };
}
