import { lazy, Suspense, useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import NetworkBackground from './components/NetworkBackground';
import DemoMode from './components/DemoMode';
import DetectiveAssistantOrb from './components/DetectiveAssistantOrb';
import { useProgress } from './hooks/useProgress';
import { DEFAULT_CASE_ID, getCase, CASES } from './data/caseLibrary';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CaseSelection = lazy(() => import('./pages/CaseSelection'));
const Mission = lazy(() => import('./pages/Mission'));
const ScriptLab = lazy(() => import('./pages/ScriptLab'));
const OntologyExplorer = lazy(() => import('./pages/OntologyExplorer'));
const ReasoningCentre = lazy(() => import('./pages/ReasoningCentre'));
const AIAssistant = lazy(() => import('./pages/AIAssistant'));
const Results = lazy(() => import('./pages/Results'));
const Learn = lazy(() => import('./pages/Learn'));
const InvestigationWorkspace = lazy(() => import('./pages/InvestigationWorkspace'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Settings = lazy(() => import('./pages/Settings'));

function AppShell({ caseData, onSelectCase }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [demoActive, setDemoActive] = useState(false);
  const [demoStep, setDemoStep] = useState(0);
  const {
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
  } = useProgress(caseData);

  return (
    <div className="relative min-h-screen bg-kq-bg text-kq-text transition-colors duration-300">
      <NetworkBackground theme={theme} />

      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        progress={progress}
        scoreSummary={scoreSummary}
        caseData={caseData}
        cases={CASES}
        onSelectCase={onSelectCase}
        onRestart={restartMission}
        onStartDemo={() => {
          setDemoStep(0);
          setDemoActive(true);
        }}
        onDailyChallengeComplete={recordDailyChallenge}
      />

      <div className={`relative z-10 flex min-h-screen flex-col transition-all duration-300 ${sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <Navbar
          onOpenMobile={() => setMobileMenuOpen(true)}
          scoreSummary={scoreSummary}
          caseData={caseData}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main className={`mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${demoActive ? 'pb-44' : ''}`}>
          <Suspense fallback={<div className="kq-glass flex min-h-64 items-center justify-center gap-3 rounded-2xl text-sm text-kq-muted"><Loader2 className="h-5 w-5 animate-spin text-kq-secondary" />Loading investigation module…</div>}>
          <Routes key={resetCounter}>
            <Route
              path="/"
              element={<LandingPage caseData={caseData} />}
            />
            <Route
              path="/dashboard"
              element={
                <Dashboard
                  scoreSummary={scoreSummary}
                  progress={progress}
                  caseData={caseData}
                  cases={CASES}
                  onSelectCase={onSelectCase}
                  onDailyChallengeComplete={recordDailyChallenge}
                  onStartDemo={() => {
                    setDemoStep(0);
                    setDemoActive(true);
                  }}
                />
              }
            />
            <Route
              path="/cases"
              element={
                <CaseSelection
                  cases={CASES}
                  activeCaseId={caseData.id}
                  onSelectCase={onSelectCase}
                />
              }
            />
            <Route
              path="/mission"
              element={
                <Mission
                  markBriefingReviewed={markBriefingReviewed}
                  progress={progress}
                  caseData={caseData}
                />
              }
            />
            <Route
              path="/script-lab"
              element={
                <ScriptLab
                  progress={progress}
                  caseData={caseData}
                  recordScriptAttempt={recordScriptAttempt}
                  saveScriptOrder={saveScriptOrder}
                />
              }
            />
            <Route
              path="/ontology"
              element={
                <OntologyExplorer
                  progress={progress}
                  recordNodeInspected={recordNodeInspected}
                  recordFilterUsed={recordFilterUsed}
                  theme={theme}
                  caseData={caseData}
                />
              }
            />
            <Route
              path="/reasoning"
              element={
                <ReasoningCentre
                  progress={progress}
                  recordReasoningRun={recordReasoningRun}
                  submitDeduction={submitDeduction}
                  caseData={caseData}
                />
              }
            />
            <Route
              path="/results"
              element={
                <Results
                  progress={progress}
                  scoreSummary={scoreSummary}
                  elapsedMinutes={elapsedMinutes}
                  onRestart={restartMission}
                  caseData={caseData}
                />
              }
            />
            <Route
              path="/learn"
              element={<Learn markLearnVisited={markLearnVisited} recordQuizAnswer={recordQuizAnswer} progress={progress} />}
            />
            <Route
              path="/investigation"
              element={<InvestigationWorkspace caseData={caseData} />}
            />
            <Route
              path="/assistant"
              element={<AIAssistant caseData={caseData} />}
            />
            <Route
              path="/analytics"
              element={
                <Analytics
                  scoreSummary={scoreSummary}
                  progress={progress}
                  elapsedMinutes={elapsedMinutes}
                  caseData={caseData}
                  cases={CASES}
                />
              }
            />
            <Route
              path="/settings"
              element={
                <Settings
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  caseData={caseData}
                  cases={CASES}
                  onRestart={restartMission}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
        </main>

        <footer className="border-t border-kq-border px-4 py-4 text-center text-[11px] text-kq-muted sm:px-6">
          KNOWLEDGE QUEST — Academic AI Project on Knowledge Representation (Scripts &amp; Ontologies) • All logic runs locally via deterministic client-side rules.
        </footer>
      </div>

      <DemoMode
        active={demoActive}
        stepIndex={demoStep}
        caseData={caseData}
        onChangeStep={setDemoStep}
        onClose={() => setDemoActive(false)}
      />

      <DetectiveAssistantOrb caseData={caseData} />
    </div>
  );
}

export default function App() {
  const [selectedCaseId, setSelectedCaseId] = useState(() => {
    try {
      return window.localStorage.getItem('knowledge_quest_selected_case_v1') || DEFAULT_CASE_ID;
    } catch {
      return DEFAULT_CASE_ID;
    }
  });
  const selectCase = (caseId) => {
    const selected = getCase(caseId);
    setSelectedCaseId(selected.id);
    try {
      window.localStorage.setItem('knowledge_quest_selected_case_v1', selected.id);
    } catch (error) {
      console.error('Unable to persist selected case.', error);
    }
  };
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <AppShell key={selectedCaseId} caseData={getCase(selectedCaseId)} onSelectCase={selectCase} />
      </HashRouter>
    </MotionConfig>
  );
}
