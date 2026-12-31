import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ListOrdered,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  UtensilsCrossed,
  Layers,
  Users,
  Box,
  DoorOpen,
  FlaskConical,
  ArrowRight,
  Info,
  Plus,
  Trash2,
} from 'lucide-react';
import EventCard from '../components/EventCard';
import Timeline3D from '../components/Timeline3D';
import {
  RESTAURANT_SCRIPT,
} from '../data/scriptData';
import {
  evaluateEventSequence,
  getInitialEvents,
  moveItem,
} from '../logic/scriptEngine';

const COMP_ICONS = {
  door: DoorOpen,
  users: Users,
  box: Box,
  layers: Layers,
  check: CheckCircle2,
};

const readCustomEvents = (key) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(saved)
      ? saved.filter((event) => event && typeof event.id === 'string' &&
          typeof event.title === 'string' && typeof event.time === 'string' &&
          typeof event.scene === 'string')
        .map((event) => ({ ...event, dependsOn: Array.isArray(event.dependsOn)
          ? event.dependsOn.filter((id) => typeof id === 'string')
          : [] }))
      : [];
  } catch {
    return [];
  }
};

const timeSortKey = (value) => {
  const twelveHour = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (twelveHour) {
    const hour = Number(twelveHour[1]) % 12;
    return (hour + (twelveHour[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(twelveHour[2]);
  }
  const twentyFourHour = value.match(/^(\d{1,2}):(\d{2})/);
  return twentyFourHour ? Number(twentyFourHour[1]) * 60 + Number(twentyFourHour[2]) : Number.MAX_SAFE_INTEGER;
};

export default function ScriptLab({ progress, recordScriptAttempt, saveScriptOrder, caseData }) {
  const { initialEventIds, scriptMeta, whatIfScenarios } = caseData;
  const customEventsKey = `knowledge_quest_custom_script_events_v1_${caseData.id}`;
  const [customEvents, setCustomEvents] = useState(() => readCustomEvents(customEventsKey));
  const eventSequence = useMemo(() => [...caseData.events, ...customEvents]
    .map((event, index) => ({ event, index }))
    .sort((a, b) => timeSortKey(a.event.time) - timeSortKey(b.event.time) || a.index - b.index)
    .map(({ event }) => event), [caseData.events, customEvents]);
  const [events, setEvents] = useState(() => {
    if (progress.scriptSolved) {
      return [...eventSequence];
    }
    if (progress.scriptOrderIds?.length === eventSequence.length) {
      return getInitialEvents(progress.scriptOrderIds, eventSequence);
    }
    return getInitialEvents(initialEventIds, eventSequence);
  });

  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [evaluation, setEvaluation] = useState(() =>
    progress.scriptSolved ? evaluateEventSequence(eventSequence, eventSequence) : null
  );
  const [selectedScenarioId, setSelectedScenarioId] = useState('baseline');
  const [customTitle, setCustomTitle] = useState('');
  const [customTime, setCustomTime] = useState('12:00');
  const [customScene, setCustomScene] = useState('');
  const [customDependency, setCustomDependency] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(customEventsKey, JSON.stringify(customEvents));
    } catch (error) {
      console.error('Unable to persist custom script events.', error);
    }
  }, [customEventsKey, customEvents]);

  const feedbackMap = useMemo(() => {
    const map = new Map();
    if (evaluation?.feedback) {
      evaluation.feedback.forEach((f) => map.set(f.id, f));
    }
    return map;
  }, [evaluation]);

  const activeScenario = useMemo(
    () => whatIfScenarios.find((s) => s.id === selectedScenarioId) || whatIfScenarios[0],
    [selectedScenarioId, whatIfScenarios]
  );

  const updateOrder = (newList) => {
    setEvents(newList);
    setEvaluation(null);
    saveScriptOrder(newList.map((e) => e.id));
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    updateOrder(moveItem(events, index, index - 1));
  };

  const handleMoveDown = (index) => {
    if (index === events.length - 1) return;
    updateOrder(moveItem(events, index, index + 1));
  };

  const handleDragStart = (index, e) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (index, e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (targetIndex, e) => {
    e.preventDefault();
    const fromIndex =
      dragIndex !== null ? dragIndex : Number(e.dataTransfer.getData('text/plain'));
    if (!Number.isNaN(fromIndex) && fromIndex !== targetIndex) {
      updateOrder(moveItem(events, fromIndex, targetIndex));
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleCheckSequence = () => {
    const result = evaluateEventSequence(events, eventSequence);
    setEvaluation(result);
    recordScriptAttempt(
      result.correctCount,
      result.isComplete,
      events.map((e) => e.id)
    );
  };

  const handleAddCustomEvent = (event) => {
    event.preventDefault();
    const title = customTitle.trim();
    const scene = customScene.trim();
    if (!title || !scene) return;
    const newEvent = {
      id: `CUSTOM-${Date.now()}`,
      title,
      time: customTime,
      scene,
      detail: 'User-created script event. Validate its placement against the case timeline.',
      dependsOn: customDependency ? [customDependency] : [],
    };
    const nextCustomEvents = [...customEvents, newEvent];
    setCustomEvents(nextCustomEvents);
    updateOrder([...events, newEvent]);
    setCustomTitle('');
    setCustomScene('');
    setCustomDependency('');
  };

  const handleRemoveCustomEvent = (eventId) => {
    const nextCustom = customEvents.filter((event) => event.id !== eventId);
    setCustomEvents(nextCustom);
    updateOrder(events.filter((event) => event.id !== eventId));
    setEvaluation(null);
  };

  const handleShuffle = () => {
    const fresh = getInitialEvents([...initialEventIds, ...customEvents.map((event) => event.id)], eventSequence);
    setEvents(fresh);
    setEvaluation(null);
    saveScriptOrder(fresh.map((e) => e.id));
  };

  const showTimes = Boolean(evaluation?.isComplete || progress.scriptSolved);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      {/* Header */}
      <section className="kq-glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-kq-secondary/35 bg-kq-secondary/12 px-3 py-1 font-mono text-xs font-semibold text-kq-secondary">
              <ListOrdered className="h-3.5 w-3.5" />
              SCRIPT LAB • KNOWLEDGE REPRESENTATION
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-kq-text">
              Reconstruct the Incident Script
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-kq-muted sm:text-base">
              “A <strong className="text-kq-text">script</strong> represents a sequence of events
              that normally occur in a               particular situation.” Arrange the shuffled {caseData.code} events
              into their logical chronological order using drag-and-drop or the mobile up/down buttons.
            </p>
          </div>
          {progress.scriptSolved && (
            <div className="shrink-0 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 text-sm font-bold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Solved
              </div>
              <div className="mt-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-300">+30 pts earned</div>
            </div>
          )}
        </div>
      </section>

      {/* 3D Interactive Chronological Timeline */}
      <Timeline3D events={events} caseData={caseData} showTimes={showTimes} />

      {/* Interactive Timeline Puzzle */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-kq-muted">
              Drag cards to reorder — or use the ↑ / ↓ buttons on touch devices.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShuffle}
                className="kq-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-kq-muted transition hover:text-kq-text"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Order
              </button>
              <button
                type="button"
                onClick={handleCheckSequence}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-4 py-2 text-xs font-semibold text-white shadow-glow-indigo transition hover:brightness-110"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Check Sequence
              </button>
            </div>
          </div>

          {/* Feedback banner */}
          {evaluation && (
            <div
              className={`rounded-2xl border p-4 text-sm ${
                evaluation.isComplete
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/12 text-amber-900 dark:text-amber-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {evaluation.isComplete ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  )}
                  <div>
                    <p className="font-display font-bold">
                      {evaluation.isComplete
                        ? `Timeline Verified (${evaluation.total} / ${evaluation.total} Correct)`
                        : `${evaluation.correctCount} / ${evaluation.total} Events Correctly Placed (${evaluation.accuracy}%)`}
                    </p>
                    <p className="mt-1 text-xs opacity-90">{evaluation.summaryMessage}</p>
                  </div>
                </div>
                {evaluation.isComplete && (
                  <Link
                    to="/ontology"
                    className="hidden shrink-0 items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:brightness-110 sm:inline-flex"
                  >
                    Next: Ontology <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Event cards list */}
          <div className="space-y-3">
            {events.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                index={index}
                total={events.length}
                feedback={feedbackMap.get(event.id)}
                showTime={showTimes}
                isDragging={dragIndex === index}
                isDragOver={dragOverIndex === index && dragIndex !== index}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                draggableProps={{
                  draggable: true,
                  onDragStart: (e) => handleDragStart(index, e),
                  onDragOver: (e) => handleDragOver(index, e),
                  onDragLeave: () => setDragOverIndex(null),
                  onDrop: (e) => handleDrop(index, e),
                  onDragEnd: handleDragEnd,
                }}
              />
            ))}
          </div>
        </div>

        {/* Side panel: Components of Lab Script */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="kq-glass rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-kq-text">Create a script event</h2>
            <p className="mt-1 text-xs text-kq-muted">Custom events are stored locally for this case and must still satisfy chronological and dependency checks.</p>
            <form onSubmit={handleAddCustomEvent} className="mt-3 space-y-2">
              <input aria-label="Custom event title" value={customTitle} onChange={(event) => setCustomTitle(event.target.value)} placeholder="Event title" required maxLength={100} className="w-full rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text" />
              <div className="grid grid-cols-2 gap-2">
                <input aria-label="Custom event time" type="time" value={customTime} onChange={(event) => setCustomTime(event.target.value)} required className="min-w-0 rounded-xl border border-kq-border bg-kq-bg2 px-2 py-2 text-xs text-kq-text" />
                <input aria-label="Custom event scene" value={customScene} onChange={(event) => setCustomScene(event.target.value)} placeholder="Scene/location" required maxLength={80} className="min-w-0 rounded-xl border border-kq-border bg-kq-bg2 px-2 py-2 text-xs text-kq-text" />
              </div>
              <select aria-label="Custom event dependency" value={customDependency} onChange={(event) => setCustomDependency(event.target.value)} className="w-full rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text">
                <option value="">No prerequisite event</option>
                {eventSequence.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
              </select>
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-kq-primary px-3 py-2 text-xs font-bold text-white"><Plus className="h-3.5 w-3.5" /> Add event</button>
            </form>
            {customEvents.map((event) => <div key={event.id} className="mt-2 flex items-center gap-2 rounded-lg border border-kq-border p-2 text-[10px] text-kq-muted"><span className="min-w-0 flex-1 truncate">{event.time} · {event.title}</span><button type="button" aria-label={`Remove ${event.title}`} onClick={() => handleRemoveCustomEvent(event.id)} className="text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button></div>)}
          </div>
          <div className="kq-glass rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-kq-text">
              Lab Script Components
            </h2>
            <p className="mt-1 text-xs text-kq-muted">
              Every AI script organizes situational knowledge into five structured slots:
            </p>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <h3 className="font-semibold text-kq-secondary">1. Entry Conditions</h3>
                <ul className="mt-1 space-y-1 text-kq-muted">
                  {scriptMeta.entryConditions.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-kq-highlight">2. Roles</h3>
                <ul className="mt-1 space-y-1 text-kq-muted">
                  {scriptMeta.roles.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-amber-400">3. Props</h3>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {scriptMeta.props.map((p, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-kq-border bg-kq-bg2 px-2 py-0.5 text-[11px] text-kq-muted"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-kq-primary">4. Scenes</h3>
                <ul className="mt-1 space-y-1 text-kq-muted">
                  {scriptMeta.scenes.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-emerald-400">5. Results</h3>
                <ul className="mt-1 space-y-1 text-kq-muted">
                  {scriptMeta.results.map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="kq-glass rounded-2xl border-kq-secondary/30 p-4 text-xs text-kq-muted">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-kq-secondary" />
              <span>
                <strong className="text-kq-text">Critical Distinction:</strong> Correctly ordering
                the timeline proves <em>when</em> events happened — it does not, by itself, prove responsibility. You
                need the <strong className="text-kq-highlight">Ontology Explorer</strong> and{' '}
                <strong className="text-kq-primary">AI Reasoning Centre</strong> to combine facts
                responsibly.
              </span>
            </div>
          </div>
        </aside>
      </section>

      {/* What-If Simulator */}
      <section className="kq-glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-kq-highlight/35 bg-kq-highlight/12 px-3 py-1 font-mono text-[11px] font-semibold text-kq-highlight">
              <FlaskConical className="h-3.5 w-3.5" />
              WHAT-IF SIMULATOR
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-kq-text">
              Test Hypothetical Script Changes
            </h2>
            <p className="mt-1 text-sm text-kq-muted">
              Select a hypothetical event to see how it alters the expected script. Hypotheticals are{' '}
              <strong className="text-amber-400">never treated as verified facts</strong>.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            {whatIfScenarios.map((scenario) => {
              const active = scenario.id === selectedScenarioId;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => setSelectedScenarioId(scenario.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-kq-secondary bg-kq-secondary/12 text-kq-text shadow-sm'
                      : 'border-kq-border bg-kq-bg2/60 text-kq-muted hover:border-kq-primary/40 hover:text-kq-text'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{scenario.label}</span>
                    {scenario.isHypothetical ? (
                      <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-400">
                        Hypothetical
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-400">
                        Baseline
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-kq-border bg-kq-bg2/75 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  activeScenario.isHypothetical
                    ? 'border border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-400'
                    : 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {activeScenario.isHypothetical
                  ? 'Hypothetical Simulation (Not Verified Evidence)'
                  : 'Verified Case Baseline'}
              </span>
              <span className="rounded-full bg-kq-primary/15 px-2.5 py-0.5 text-[10px] font-semibold text-kq-primary dark:text-kq-highlight">
                Status: {activeScenario.status.toUpperCase()}
              </span>
              {activeScenario.affectedFactIds?.map((fid) => (
                <span
                  key={fid}
                  className="rounded-md border border-kq-border bg-kq-bg px-1.5 py-0.5 font-mono text-[10px] font-semibold text-kq-secondary"
                >
                  {fid}
                </span>
              ))}
            </div>

            <h3 className="mt-3 font-display text-lg font-bold text-kq-text">
              {activeScenario.modifiedEvent}
            </h3>
            <p className="mt-1 text-xs font-medium text-cyan-700 dark:text-kq-secondary">
              Affected Script Stage: {activeScenario.affectedScene}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-kq-muted">
              {activeScenario.explanation}
            </p>

            {/* Side-by-Side Comparison: Original Verified vs Modified Hypothetical */}
            {(() => {
              const baseline = whatIfScenarios[0];
              const rows = [
                { key: 'suspectPool', label: 'Suspect Pool' },
                { key: 'scriptOutcome', label: 'Script Outcome' },
                { key: 'alibiConflicts', label: 'Contradictions' },
                { key: 'certainty', label: 'Inference Certainty' },
              ];
              return (
                <div className="mt-4 overflow-hidden rounded-2xl border border-kq-border">
                  <div className="grid grid-cols-1 divide-y divide-kq-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                    {/* Original Column */}
                    <div className="bg-emerald-500/8 p-3.5">
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Original Verified Scenario
                      </div>
                      <dl className="space-y-2 text-xs">
                        {rows.map((r) => (
                          <div key={r.key}>
                            <dt className="text-[10px] font-semibold uppercase text-kq-muted">
                              {r.label}
                            </dt>
                            <dd className="font-medium text-kq-text">
                              {baseline.comparison[r.key]}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    {/* Modified Column */}
                    <div
                      className={`p-3.5 ${
                        activeScenario.isHypothetical
                          ? 'bg-amber-500/10'
                          : 'bg-kq-bg2/60'
                      }`}
                    >
                      <div
                        className={`mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${
                          activeScenario.isHypothetical
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-kq-secondary'
                        }`}
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                        {activeScenario.isHypothetical
                          ? 'Modified Hypothetical'
                          : 'Active View (Matches Baseline)'}
                      </div>
                      <dl className="space-y-2 text-xs">
                        {rows.map((r) => (
                          <div key={r.key}>
                            <dt className="text-[10px] font-semibold uppercase text-kq-muted">
                              {r.label}
                            </dt>
                            <dd
                              className={`font-medium ${
                                activeScenario.isHypothetical &&
                                activeScenario.comparison[r.key] !== baseline.comparison[r.key]
                                  ? 'text-amber-800 dark:text-amber-200'
                                  : 'text-kq-text'
                              }`}
                            >
                              {activeScenario.comparison[r.key]}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="mt-4 rounded-xl border border-kq-border bg-kq-bg/70 p-3 text-xs">
              <span className="font-semibold text-kq-text">Reasoning Engine Impact: </span>
              <span className="text-kq-muted">{activeScenario.ruleImpact}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Restaurant Script Familiar Example */}
      <section className="kq-glass rounded-3xl p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15 text-amber-400">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-kq-text sm:text-2xl">
              {RESTAURANT_SCRIPT.title}
            </h2>
            <p className="mt-1 text-sm text-kq-muted">{RESTAURANT_SCRIPT.summary}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {RESTAURANT_SCRIPT.components.map((comp) => {
            const Icon = COMP_ICONS[comp.icon] || Layers;
            return (
              <div
                key={comp.name}
                className="rounded-2xl border border-kq-border bg-kq-bg2/60 p-4"
              >
                <div className="flex items-center gap-2 text-kq-secondary">
                  <Icon className="h-4 w-4" />
                  <h3 className="font-display text-xs font-bold uppercase tracking-wide text-kq-text">
                    {comp.name}
                  </h3>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-kq-muted">
                  {comp.items.map((item, idx) => (
                    <li key={idx}>• {item}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
