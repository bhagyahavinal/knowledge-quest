import { useMemo, useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Link2,
  Search,
  Plus,
  Trash2,
  Bot,
  Send,
  GripVertical,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  User,
  MapPin,
  Box,
  Clock,
  Sparkles,
} from 'lucide-react';
import { answerInvestigationQuestion } from '../logic/detectiveAssistant';
import { runReasoningEngine } from '../logic/reasoningEngine';

const readLinks = (storageKey) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    return Array.isArray(saved) ? saved.filter((item) => item?.sourceId && item?.targetId && item?.relation) : [];
  } catch {
    return [];
  }
};

const readStoredList = (storageKey, isValid) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    return Array.isArray(saved) ? saved.filter(isValid) : [];
  } catch {
    return [];
  }
};

function AssistantPanel({ caseData, analysis }) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const ask = (value) => {
    const result = answerInvestigationQuestion(value, {
      evidence: caseData.evidence,
      suspects: caseData.suspects,
      mission: caseData,
      events: caseData.events,
      analysis,
    });
    setMessages((items) => [...items, { question: value, ...result }]);
    setQuestion('');
  };

  return (
    <section className="kq-glass rounded-2xl p-5">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-kq-text">
        <Bot className="h-5 w-5 text-kq-secondary" /> Local Detective Assistant
      </h2>
      <p className="mt-1 text-xs text-kq-muted">Deterministic answers from this case file only. No LLM or external API is connected.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[
          `Who had access to ${caseData.locations[0].name}?`,
          'Which statement conflicts with a record?',
          'What happened before the incident?',
          'What additional evidence would help?',
        ].map((prompt) => (
          <button key={prompt} type="button" onClick={() => ask(prompt)} className="rounded-lg border border-kq-border bg-kq-bg2 px-2.5 py-1.5 text-left text-[11px] text-kq-muted hover:text-kq-text">
            {prompt}
          </button>
        ))}
      </div>
      <div className="mt-4 max-h-80 space-y-3 overflow-y-auto" aria-live="polite">
        {messages.map((message, index) => (
          <article key={`${index}-${message.question}`} className="rounded-xl border border-kq-border bg-kq-bg2/70 p-3 text-xs">
            <p className="font-semibold text-kq-text">You: {message.question}</p>
            <p className="mt-2 leading-relaxed text-kq-text">{message.answer}</p>
            {message.evidence.length > 0 && <p className="mt-2 font-mono text-[10px] text-kq-secondary">Sources: {message.evidence.map((item) => item.id).join(', ')}</p>}
            <p className="mt-1 text-[10px] text-kq-muted">Uncertainty: {message.uncertainty}</p>
          </article>
        ))}
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); if (question.trim()) ask(question.trim()); }}>
        <input aria-label="Ask the detective assistant" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a case question…" className="min-w-0 flex-1 rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-sm text-kq-text" />
        <button aria-label="Ask question" className="rounded-xl bg-kq-primary px-3 text-white" type="submit"><Send className="h-4 w-4" /></button>
      </form>
    </section>
  );
}

const CARD_WIDTH = 210;
const CARD_HEIGHT = 104;

export default function InvestigationWorkspace({ caseData }) {
  const linksKey = `knowledge_quest_board_links_v1_${caseData.id}`;
  const notesKey = `knowledge_quest_board_notes_v1_${caseData.id}`;
  const historyKey = `knowledge_quest_board_history_v1_${caseData.id}`;
  const evidenceItems = caseData.evidence;

  const analysis = useMemo(
    () =>
      runReasoningEngine({
        evidence: evidenceItems,
        suspects: caseData.suspects,
        nodes: caseData.ontologyNodes,
        edges: caseData.ontologyEdges,
        events: caseData.events,
        mission: caseData,
        rules: caseData.rules,
        displayRules: caseData.displayRules,
      }),
    [caseData, evidenceItems]
  );

  const contradictoryIds = useMemo(() => {
    const ids = new Set();
    analysis.contradictions.forEach((c) => c.evidenceIds.forEach((id) => ids.add(id)));
    return ids;
  }, [analysis.contradictions]);

  const boardNodes = useMemo(
    () => [
      ...evidenceItems.map((item) => ({
        id: item.id,
        label: `${item.id} · ${item.title}`,
        sub: item.timestamp,
        kind: contradictoryIds.has(item.id) ? 'contradiction' : item.type,
      })),
      ...caseData.suspects.map((item) => ({ id: item.id, label: item.name, sub: item.role, kind: 'person' })),
      ...caseData.locations.map((item) => ({ id: item.id, label: item.name, sub: item.code, kind: 'location' })),
      ...caseData.objects.map((item) => ({ id: item.id, label: item.name, sub: item.code, kind: 'object' })),
      ...caseData.events.slice(0, 3).map((item) => ({ id: item.id, label: item.title, sub: item.time, kind: 'event' })),
    ],
    [caseData, evidenceItems, contradictoryIds]
  );

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [links, setLinks] = useState(() => readLinks(linksKey));
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [relation, setRelation] = useState('supports');
  const [customEvidence, setCustomEvidence] = useState('');
  const [customItems, setCustomItems] = useState(() =>
    readStoredList(notesKey, (item) => item && typeof item.id === 'string' && typeof item.label === 'string')
  );
  const [history, setHistory] = useState(() =>
    readStoredList(historyKey, (item) => item && typeof item.id === 'string' && typeof item.action === 'string' && typeof item.at === 'string')
  );
  const [draggedId, setDraggedId] = useState(null);
  const [order, setOrder] = useState(evidenceItems.map((item) => item.id));

  // Spatial 2.5D Board State
  const boardRef = useRef(null);
  const [positions, setPositions] = useState(() => {
    const init = {};
    boardNodes.slice(0, 10).forEach((node, idx) => {
      init[node.id] = {
        x: 24 + (idx % 3) * 245,
        y: 24 + Math.floor(idx / 3) * 130,
      };
    });
    return init;
  });
  const [draggingCard, setDraggingCard] = useState(null);
  const [connectStartId, setConnectStartId] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(notesKey, JSON.stringify(customItems));
      window.localStorage.setItem(historyKey, JSON.stringify(history.slice(-50)));
    } catch (error) {
      console.error('Unable to persist investigation notes or history.', error);
    }
  }, [notesKey, historyKey, customItems, history]);

  const nodes = useMemo(() => [...boardNodes, ...customItems], [boardNodes, customItems]);
  const spatialNodes = useMemo(() => {
    const base = boardNodes.slice(0, 10);
    return [...base, ...customItems];
  }, [boardNodes, customItems]);

  const visibleEvidence = useMemo(() => {
    const ordered = order.map((id) => evidenceItems.find((item) => item.id === id)).filter(Boolean);
    return ordered.filter(
      (item) =>
        (filter === 'all' || item.type === filter) &&
        `${item.id} ${item.title} ${item.detail}`.toLowerCase().includes(search.toLowerCase())
    );
  }, [filter, order, search, evidenceItems]);

  const saveLinks = (next) => {
    setLinks(next);
    try {
      window.localStorage.setItem(linksKey, JSON.stringify(next));
    } catch (error) {
      console.error('Unable to save investigation board links.', error);
    }
  };

  const recordActivity = (action) => {
    setHistory((items) => [...items, { id: `${Date.now()}-${items.length}`, action, at: new Date().toLocaleString() }]);
  };

  const createLinkBetween = (src, tgt, rel = relation) => {
    if (!src || !tgt || src === tgt) return;
    if (links.some((item) => item.sourceId === src && item.targetId === tgt && item.relation === rel)) return;
    saveLinks([...links, { id: `link-${Date.now()}`, sourceId: src, targetId: tgt, relation: rel }]);
    recordActivity(`Added ${rel} relationship.`);
  };

  const addLink = (event) => {
    event.preventDefault();
    createLinkBetween(sourceId, targetId, relation);
  };

  const addEvidence = (event) => {
    event.preventDefault();
    const title = customEvidence.trim();
    if (!title) return;
    const item = { id: `NOTE-${Date.now()}`, label: title, sub: 'User Note', kind: 'unverified' };
    setCustomItems((items) => [...items, item]);
    setPositions((prev) => ({
      ...prev,
      [item.id]: { x: 40 + (customItems.length * 30) % 400, y: 390 },
    }));
    recordActivity(`Added unverified note: ${title}`);
    setCustomEvidence('');
  };

  const reorder = (target) => {
    if (!draggedId || draggedId === target) return;
    const next = [...order];
    const from = next.indexOf(draggedId);
    const to = next.indexOf(target);
    if (from >= 0 && to >= 0) {
      next.splice(to, 0, ...next.splice(from, 1));
      setOrder(next);
    }
    setDraggedId(null);
  };

  const handleBoardPointerDown = (id, e) => {
    if (e.target.closest('button')) return;
    const pos = positions[id] || { x: 24, y: 24 };
    setDraggingCard({
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    });
  };

  const handleBoardPointerMove = (e) => {
    if (!draggingCard || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const dx = e.clientX - draggingCard.startX;
    const dy = e.clientY - draggingCard.startY;
    const nextX = Math.max(8, Math.min(rect.width - CARD_WIDTH - 8, draggingCard.origX + dx));
    const nextY = Math.max(8, Math.min(rect.height - CARD_HEIGHT - 8, draggingCard.origY + dy));
    setPositions((prev) => ({
      ...prev,
      [draggingCard.id]: { x: nextX, y: nextY },
    }));
  };

  const handleBoardPointerUp = () => {
    if (draggingCard) setDraggingCard(null);
  };

  const labelFor = (id) => nodes.find((item) => item.id === id)?.label || id;

  const getKindStyle = (kind) => {
    if (kind === 'fact') return { border: 'border-emerald-400/55 bg-emerald-950/25', badge: 'Verified', badgeColor: 'text-emerald-300', icon: ShieldCheck };
    if (kind === 'contradiction') return { border: 'border-rose-500/75 bg-rose-950/35 shadow-[0_0_20px_rgba(244,63,94,0.35)]', badge: 'Contradiction', badgeColor: 'text-rose-300', icon: AlertTriangle };
    if (kind === 'witness' || kind === 'assumption' || kind === 'unverified') return { border: 'border-dashed border-amber-400/55 bg-amber-950/20', badge: 'Unverified', badgeColor: 'text-amber-300', icon: HelpCircle };
    if (kind === 'person') return { border: 'border-cyan-400/50 bg-cyan-950/25', badge: 'Suspect', badgeColor: 'text-cyan-300', icon: User };
    if (kind === 'location') return { border: 'border-indigo-400/50 bg-indigo-950/25', badge: 'Location', badgeColor: 'text-indigo-300', icon: MapPin };
    if (kind === 'event') return { border: 'border-violet-400/50 bg-violet-950/25', badge: 'Timeline', badgeColor: 'text-violet-300', icon: Clock };
    return { border: 'border-slate-500/45 bg-slate-900/60', badge: 'Object', badgeColor: 'text-slate-300', icon: Box };
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <header className="kq-glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-kq-secondary">
          <ShieldCheck className="h-4 w-4" /> INVESTIGATION WORKSPACE · {caseData.code}
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold text-kq-text">
          Interactive 3D Evidence &amp; Relationship Board
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-kq-muted">
          Drag evidence, suspect, location, and timeline cards across the spatial board, click <strong className="text-kq-text">Link</strong> on any two cards to draw animated connections, and inspect verified vs. unverified vs. contradictory records.
        </p>
      </header>

      {/* Spatial 2.5D Investigation Board */}
      <section className="kq-glass kq-perspective rounded-3xl p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display text-base font-bold text-kq-text">
              Spatial Evidence Canvas
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
            <span className="rounded-full border border-emerald-400/50 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300">Verified</span>
            <span className="rounded-full border border-dashed border-amber-400/50 bg-amber-500/10 px-2.5 py-0.5 text-amber-300">Unverified</span>
            <span className="rounded-full border border-rose-500/60 bg-rose-500/15 px-2.5 py-0.5 text-rose-300">Contradiction</span>
            {connectStartId && (
              <button
                type="button"
                onClick={() => setConnectStartId(null)}
                className="rounded-full border border-cyan-400 bg-cyan-500/20 px-2.5 py-0.5 text-cyan-200"
              >
                Linking from {labelFor(connectStartId)} (Cancel)
              </button>
            )}
          </div>
        </div>

        <div
          ref={boardRef}
          onPointerMove={handleBoardPointerMove}
          onPointerUp={handleBoardPointerUp}
          onPointerLeave={handleBoardPointerUp}
          className="relative h-[500px] w-full touch-none overflow-auto rounded-2xl border border-cyan-500/25 bg-[#050a18] shadow-[inset_0_0_40px_rgba(6,182,212,0.1)]"
        >
          {/* Animated SVG Connection Layer */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full min-w-[760px]">
            <defs>
              <linearGradient id="boardLinkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06B6D4" />
                <stop offset="100%" stopColor="#A78BFA" />
              </linearGradient>
            </defs>
            {links.map((link) => {
              const p1 = positions[link.sourceId];
              const p2 = positions[link.targetId];
              if (!p1 || !p2) return null;
              const x1 = p1.x + CARD_WIDTH / 2;
              const y1 = p1.y + CARD_HEIGHT / 2;
              const x2 = p2.x + CARD_WIDTH / 2;
              const y2 = p2.y + CARD_HEIGHT / 2;
              const isConflict = link.relation === 'contradicts';
              return (
                <g key={link.id}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isConflict ? '#F43F5E' : 'url(#boardLinkGrad)'}
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                  <rect
                    x={(x1 + x2) / 2 - 34}
                    y={(y1 + y2) / 2 - 9}
                    width="68"
                    height="18"
                    rx="6"
                    fill="#080f20"
                    stroke={isConflict ? '#F43F5E' : '#06B6D4'}
                    strokeWidth="1"
                  />
                  <text
                    x={(x1 + x2) / 2}
                    y={(y1 + y2) / 2 + 3}
                    textAnchor="middle"
                    fill={isConflict ? '#FDA4AF' : '#67E8F9'}
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {link.relation}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Draggable Spatial Cards */}
          <div className="relative h-full min-w-[760px]">
            {spatialNodes.map((node, idx) => {
              const pos = positions[node.id] || { x: 24 + (idx % 3) * 245, y: 24 + Math.floor(idx / 3) * 130 };
              const style = getKindStyle(node.kind);
              const Icon = style.icon;
              const isLinking = connectStartId === node.id;

              return (
                <div
                  key={node.id}
                  onPointerDown={(e) => handleBoardPointerDown(node.id, e)}
                  style={{
                    left: pos.x,
                    top: pos.y,
                    width: CARD_WIDTH,
                    height: CARD_HEIGHT,
                  }}
                  className={`absolute flex cursor-grab flex-col justify-between rounded-xl border p-2.5 backdrop-blur-md transition-shadow active:cursor-grabbing ${style.border} ${
                    isLinking ? 'ring-2 ring-cyan-400' : 'hover:shadow-[0_10px_28px_rgba(6,182,212,0.25)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className={`inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase ${style.badgeColor}`}>
                      <Icon className="h-3 w-3" />
                      {style.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!connectStartId) {
                          setConnectStartId(node.id);
                        } else if (connectStartId === node.id) {
                          setConnectStartId(null);
                        } else {
                          createLinkBetween(connectStartId, node.id, relation);
                          setConnectStartId(null);
                        }
                      }}
                      className="rounded-md border border-cyan-500/35 bg-slate-950/75 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-300 hover:border-cyan-400"
                    >
                      {connectStartId ? (isLinking ? 'Cancel' : 'Connect Here') : 'Link'}
                    </button>
                  </div>
                  <p className="line-clamp-2 text-xs font-bold text-slate-100">{node.label}</p>
                  <p className="truncate font-mono text-[9px] text-slate-400">{node.sub}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        <section className="kq-glass rounded-2xl p-5 xl:col-span-8">
          <div className="flex flex-wrap gap-2">
            <label className="relative min-w-48 flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-kq-muted" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search evidence…" aria-label="Search evidence" className="w-full rounded-xl border border-kq-border bg-kq-bg2 py-2 pl-9 pr-3 text-sm text-kq-text" />
            </label>
            <select aria-label="Filter evidence category" value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border border-kq-border bg-kq-bg2 px-3 text-sm text-kq-text">
              <option value="all">All categories</option>
              <option value="fact">Verified</option>
              <option value="witness">Witness</option>
              <option value="assumption">Unverified</option>
              <option value="conclusion">Derived</option>
            </select>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {visibleEvidence.map((item) => {
              const isConflict = contradictoryIds.has(item.id);
              return (
                <article
                  key={item.id}
                  draggable
                  onDragStart={() => setDraggedId(item.id)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => reorder(item.id)}
                  className={`rounded-xl border p-3.5 ${
                    isConflict
                      ? 'border-rose-500/60 bg-rose-500/10'
                      : item.type === 'fact'
                      ? 'border-emerald-500/35 bg-kq-bg2/75'
                      : 'border-dashed border-amber-500/40 bg-kq-bg2/65'
                  }`}
                >
                  <div className="flex gap-2">
                    <GripVertical className="mt-0.5 h-4 w-4 shrink-0 cursor-grab text-kq-muted" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-kq-secondary">
                          {item.id} · {item.type.toUpperCase()}
                        </span>
                        {isConflict && (
                          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-rose-400">
                            CONTRADICTION
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-kq-text">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-kq-muted">{item.detail}</p>
                      <p className="mt-2 text-[10px] text-kq-muted">{item.timestamp} · {item.reliability}</p>
                    </div>
                  </div>
                </article>
              );
            })}
            {visibleEvidence.length === 0 && <p className="col-span-full py-8 text-center text-sm text-kq-muted">No evidence matches the current search/filter.</p>}
          </div>
        </section>

        <div className="space-y-5 xl:col-span-4">
          <section className="kq-glass rounded-2xl p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-kq-text">
              <Link2 className="h-4 w-4 text-kq-secondary" /> Create relationship
            </h2>
            <form onSubmit={addLink} className="mt-3 space-y-2">
              <select aria-label="Relationship source" value={sourceId} onChange={(event) => setSourceId(event.target.value)} required className="w-full rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text">
                <option value="">From entity…</option>
                {nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}
              </select>
              <select aria-label="Relationship type" value={relation} onChange={(event) => setRelation(event.target.value)} className="w-full rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text">
                {['supports', 'contradicts', 'located-at', 'has-access', 'part-of', 'related-to'].map((item) => <option key={item}>{item}</option>)}
              </select>
              <select aria-label="Relationship target" value={targetId} onChange={(event) => setTargetId(event.target.value)} required className="w-full rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text">
                <option value="">To entity…</option>
                {nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}
              </select>
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-kq-primary px-3 py-2 text-xs font-bold text-white" type="submit">
                <Plus className="h-3.5 w-3.5" /> Add link
              </button>
            </form>
            <form onSubmit={addEvidence} className="mt-4 flex gap-2 border-t border-kq-border pt-3">
              <input aria-label="Custom evidence note" value={customEvidence} onChange={(event) => setCustomEvidence(event.target.value)} placeholder="Add an unverified note…" className="min-w-0 flex-1 rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text" />
              <button aria-label="Add evidence note" className="rounded-xl border border-kq-border px-3 text-kq-secondary" type="submit">
                <Plus className="h-4 w-4" />
              </button>
            </form>
          </section>

          <section className="kq-glass rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-kq-text">Board links ({links.length})</h2>
            <div className="mt-3 max-h-56 space-y-2 overflow-auto">
              {links.map((link) => (
                <div key={link.id} className="flex items-center gap-2 rounded-xl border border-kq-border bg-kq-bg2/70 p-2 text-[11px]">
                  <span className="min-w-0 flex-1 text-kq-text">
                    {labelFor(link.sourceId)} <b className="text-kq-secondary">—{link.relation}→</b> {labelFor(link.targetId)}
                  </span>
                  <button aria-label={`Remove relationship ${link.id}`} onClick={() => { saveLinks(links.filter((item) => item.id !== link.id)); recordActivity(`Removed ${link.relation} relationship.`); }} className="text-rose-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {customItems.map((item) => (
                <div key={item.id} className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-700 dark:text-amber-300">
                  <span className="min-w-0 flex-1">{item.label} · UNVERIFIED USER NOTE</span>
                  <button aria-label={`Remove note ${item.id}`} onClick={() => { setCustomItems((items) => items.filter((note) => note.id !== item.id)); recordActivity('Removed a user note.'); }} className="text-rose-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {!links.length && !customItems.length && <p className="text-xs text-kq-muted">No custom links or notes yet. The original source records remain unchanged.</p>}
            </div>
          </section>
        </div>
      </div>

      <section className="kq-glass rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-kq-text">Case timeline</h2>
        <ol className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {caseData.events.map((event) => (
            <li key={event.id} className="rounded-xl border border-kq-border bg-kq-bg2/70 p-3">
              <span className="font-mono text-[10px] text-kq-secondary">{event.time} · {event.scene}</span>
              <p className="mt-1 text-xs font-semibold text-kq-text">{event.title}</p>
              <p className="mt-1 text-[11px] text-kq-muted">{event.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="kq-glass rounded-2xl p-5">
        <h2 className="font-display text-base font-bold text-kq-text">Investigation history ({history.length})</h2>
        <ol className="mt-3 max-h-40 space-y-2 overflow-auto text-[11px]">
          {history.slice().reverse().map((entry) => (
            <li key={entry.id} className="border-l-2 border-kq-secondary/50 pl-2">
              <span className="text-kq-text">{entry.action}</span>
              <span className="block text-[9px] text-kq-muted">{entry.at}</span>
            </li>
          ))}
          {!history.length && <li className="text-kq-muted">No custom board actions have been recorded.</li>}
        </ol>
      </section>

      <AssistantPanel caseData={caseData} analysis={analysis} />
      <Link to="/reasoning" className="inline-flex text-sm font-semibold text-kq-secondary hover:underline">Open evidence reasoning trace →</Link>
    </motion.div>
  );
}
