import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Network,
  Layers,
  User,
  Box,
  MapPin,
  ArrowRight,
  CheckCircle2,
  MousePointerClick,
  GitBranch,
  Cuboid,
} from 'lucide-react';
import NodeGraph from '../components/NodeGraph';
import {
  WebGLFallbackBoundary,
  supportsWebGL,
  usePrefersReducedMotion,
} from '../components/three/WebGLFallbackBoundary';
import {
  ONTOLOGY_CATEGORY_META,
} from '../data/ontologyData';

const KnowledgeGraph3D = lazy(() => import('../components/three/KnowledgeGraph3D'));

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Entities', icon: Network },
  { id: 'class', label: 'Classes', icon: Layers },
  { id: 'person', label: 'People', icon: User },
  { id: 'object', label: 'Objects', icon: Box },
  { id: 'location', label: 'Locations', icon: MapPin },
];

function readCustomOntology(key, baseNodes) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) || '{}');
    const categories = new Set(Object.keys(ONTOLOGY_CATEGORY_META));
    const baseIds = new Set(baseNodes.map((node) => node.id));
    const nodes = (Array.isArray(saved.nodes) ? saved.nodes : []).filter((node) =>
      node && typeof node.id === 'string' && !baseIds.has(node.id) &&
      typeof node.label === 'string' && categories.has(node.category) &&
      Number.isFinite(node.position?.x) && Number.isFinite(node.position?.y)
    );
    const validIds = new Set([...baseIds, ...nodes.map((node) => node.id)]);
    const edges = (Array.isArray(saved.edges) ? saved.edges : []).filter((edge) =>
      edge && typeof edge.id === 'string' &&
      typeof edge.source === 'string' && validIds.has(edge.source) &&
      typeof edge.target === 'string' && validIds.has(edge.target) &&
      edge.source !== edge.target && typeof edge.label === 'string'
    );
    return {
      nodes,
      edges,
    };
  } catch {
    return { nodes: [], edges: [] };
  }
}

export default function OntologyExplorer({
  progress,
  recordNodeInspected,
  recordFilterUsed,
  theme,
  caseData,
}) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [nodeSearch, setNodeSearch] = useState('');
  const [relationshipFilter, setRelationshipFilter] = useState('all');
  const webglReady = supportsWebGL();
  const reducedMotion = usePrefersReducedMotion();
  const [viewMode, setViewMode] = useState(() => (supportsWebGL() ? '3d' : '2d'));
  const ontologyStorageKey = `knowledge_quest_custom_ontology_v1_${caseData.id}`;
  const [savedOntology] = useState(() => readCustomOntology(ontologyStorageKey, caseData.ontologyNodes));
  const [customNodes, setCustomNodes] = useState(savedOntology.nodes);
  const [customEdges, setCustomEdges] = useState(savedOntology.edges);
  const [nodeLabel, setNodeLabel] = useState('');
  const [nodeCategory, setNodeCategory] = useState('person');
  const [edgeSource, setEdgeSource] = useState('');
  const [edgeTarget, setEdgeTarget] = useState('');
  const [edgeLabel, setEdgeLabel] = useState('ASSOCIATED-WITH');
  const [edgeDescription, setEdgeDescription] = useState('');
  const ontologyNodes = useMemo(() => [...caseData.ontologyNodes, ...customNodes], [caseData.ontologyNodes, customNodes]);
  const ontologyEdges = useMemo(() => [...caseData.ontologyEdges, ...customEdges], [caseData.ontologyEdges, customEdges]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ontologyStorageKey, JSON.stringify({ nodes: customNodes, edges: customEdges }));
    } catch (error) {
      console.error('Unable to save custom ontology data.', error);
    }
  }, [ontologyStorageKey, customNodes, customEdges]);
  // Start with no node dimmed so the entire ontology graph reads cleanly on first load
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  const selectedNode = useMemo(
    () => ontologyNodes.find((n) => n.id === selectedNodeId) || null,
    [ontologyNodes, selectedNodeId]
  );

  // Compute full IS-A inheritance ancestry chain for the Node Inspector
  const ancestryChain = useMemo(() => {
    if (!selectedNodeId) return [];
    const chain = [];
    let currentId = selectedNodeId;
    const seen = new Set([currentId]);
    while (true) {
      const parentEdge = ontologyEdges.find(
        (e) => e.source === currentId && e.label === 'IS-A'
      );
      if (!parentEdge || seen.has(parentEdge.target)) break;
      const parentNode = ontologyNodes.find((n) => n.id === parentEdge.target);
      if (!parentNode) break;
      chain.push(parentNode);
      seen.add(parentNode.id);
      currentId = parentNode.id;
    }
    return chain;
  }, [selectedNodeId, ontologyEdges, ontologyNodes]);

  const relatedEdges = useMemo(() => {
    if (!selectedNodeId) return [];
    return ontologyEdges.filter(
      (e) => e.source === selectedNodeId || e.target === selectedNodeId
    ).map((edge) => {
      const isOutgoing = edge.source === selectedNodeId;
      const otherId = isOutgoing ? edge.target : edge.source;
      const otherNode = ontologyNodes.find((n) => n.id === otherId);
      return {
        ...edge,
        isOutgoing,
        otherNode,
      };
    });
  }, [selectedNodeId, ontologyEdges, ontologyNodes]);

  const handleSelectNode = (nodeId) => {
    setSelectedNodeId(nodeId);
    if (nodeId) {
      recordNodeInspected(nodeId);
    }
  };

  const handleFilterChange = (filterId) => {
    setActiveFilter(filterId);
    recordFilterUsed(filterId);
    if (
      filterId !== 'all' &&
      selectedNode &&
      selectedNode.category !== filterId
    ) {
      setSelectedNodeId(null);
    }
  };

  const handleResetAll = () => {
    setActiveFilter('all');
    setSelectedNodeId(null);
    setNodeSearch('');
    setRelationshipFilter('all');
  };

  const handleAddNode = (event) => {
    event.preventDefault();
    const label = nodeLabel.trim();
    if (!label) return;
    const id = `${caseData.id.toLowerCase()}-custom-${Date.now()}`;
    setCustomNodes((items) => [...items, {
      id, label, subtitle: 'User-created entity', category: nodeCategory,
      position: { x: 150 + (items.length % 4) * 210, y: 680 + Math.floor(items.length / 4) * 120 },
      properties: { Source: 'User-created; not verified', Description: 'Custom ontology entity.' },
    }]);
    setNodeLabel('');
  };

  const handleAddEdge = (event) => {
    event.preventDefault();
    if (!edgeSource || !edgeTarget || edgeSource === edgeTarget) return;
    const id = `${caseData.id.toLowerCase()}-custom-edge-${Date.now()}`;
    setCustomEdges((items) => [...items, {
      id, source: edgeSource, target: edgeTarget, label: edgeLabel,
      kind: 'object', description: edgeDescription.trim() || 'User-created relationship; not independently verified.',
    }]);
    setEdgeDescription('');
  };

  const inspectedCount = progress.inspectedNodeIds?.length || 0;
  const ontologyMastered = inspectedCount >= 4;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Header */}
      <section className="kq-glass rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-kq-highlight/35 bg-kq-highlight/12 px-3 py-1 font-mono text-xs font-semibold text-kq-highlight">
              <Network className="h-3.5 w-3.5" />
              ONTOLOGY EXPLORER • KNOWLEDGE GRAPH
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-kq-text">
              Explore the Domain Ontology
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-kq-muted sm:text-base">
              “An <strong className="text-kq-text">ontology</strong> represents concepts, their
              properties, and relationships within a particular domain.” Click any node to highlight
              its connections and inspect properties, taxonomy inheritance, and case evidence links.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border border-kq-border bg-kq-bg2/80 px-4 py-3 text-center">
            <div className="flex items-center justify-center gap-1.5 text-sm font-bold text-kq-text">
              {ontologyMastered ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <MousePointerClick className="h-4 w-4 text-kq-highlight" />
              )}
              <span>{Math.min(inspectedCount, 4)} / 4 Explored</span>
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-kq-muted">
              {ontologyMastered ? '+20 pts earned' : 'Click nodes to inspect'}
            </div>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map(({ id, label, icon: Icon }) => {
              const active = activeFilter === id;
              const catMeta = id !== 'all' ? ONTOLOGY_CATEGORY_META[id] : null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleFilterChange(id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'border-kq-primary bg-kq-primary/20 text-kq-text shadow-sm'
                      : 'border-kq-border bg-kq-bg2/70 text-kq-muted hover:text-kq-text'
                  }`}
                >
                  <Icon
                    className="h-3.5 w-3.5"
                    style={{ color: catMeta ? catMeta.color : undefined }}
                  />
                  {label}
                  <span className="rounded bg-kq-bg2 px-1.5 py-0.5 font-mono text-[10px] text-kq-text">
                    {id === 'all'
                      ? ontologyNodes.length
                      : ontologyNodes.filter((n) => n.category === id).length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {webglReady && (
              <div className="inline-flex rounded-xl border border-kq-border bg-kq-bg2 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
                    viewMode === '3d' ? 'bg-kq-primary text-white' : 'text-kq-muted hover:text-kq-text'
                  }`}
                >
                  <Cuboid className="h-3.5 w-3.5" />
                  3D Graph
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('2d')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
                    viewMode === '2d' ? 'bg-kq-primary text-white' : 'text-kq-muted hover:text-kq-text'
                  }`}
                >
                  <Network className="h-3.5 w-3.5" />
                  2D Flow
                </button>
              </div>
            )}
            <Link
              to="/reasoning"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-kq-secondary hover:underline"
            >
              Next: AI Reasoning Centre <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <input aria-label="Search ontology nodes" value={nodeSearch} onChange={(event) => setNodeSearch(event.target.value)} placeholder="Search nodes…" className="rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text" />
          <select aria-label="Filter ontology relationships" value={relationshipFilter} onChange={(event) => setRelationshipFilter(event.target.value)} className="rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text">
            <option value="all">All relationships</option>
            {[...new Set(ontologyEdges.map((edge) => edge.label.split(' ')[0]))].map((label) => <option key={label} value={label}>{label}</option>)}
          </select>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <form onSubmit={handleAddNode} className="flex gap-2">
            <input aria-label="New ontology entity name" value={nodeLabel} onChange={(event) => setNodeLabel(event.target.value)} required placeholder="Create entity…" className="min-w-0 flex-1 rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text" />
            <select aria-label="New ontology entity type" value={nodeCategory} onChange={(event) => setNodeCategory(event.target.value)} className="rounded-xl border border-kq-border bg-kq-bg2 px-2 text-xs text-kq-text">{Object.keys(ONTOLOGY_CATEGORY_META).map((category) => <option key={category}>{category}</option>)}</select>
            <button type="submit" className="rounded-xl bg-kq-primary px-3 text-xs font-bold text-white">Add</button>
          </form>
          <form onSubmit={handleAddEdge} className="grid gap-2 sm:grid-cols-2">
            <select aria-label="Ontology relationship source" value={edgeSource} onChange={(event) => setEdgeSource(event.target.value)} required className="rounded-xl border border-kq-border bg-kq-bg2 px-2 py-2 text-xs text-kq-text"><option value="">From entity</option>{ontologyNodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}</select>
            <select aria-label="Ontology relationship target" value={edgeTarget} onChange={(event) => setEdgeTarget(event.target.value)} required className="rounded-xl border border-kq-border bg-kq-bg2 px-2 py-2 text-xs text-kq-text"><option value="">To entity</option>{ontologyNodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}</select>
            <input aria-label="Ontology relationship label" value={edgeLabel} onChange={(event) => setEdgeLabel(event.target.value)} required maxLength={40} className="rounded-xl border border-kq-border bg-kq-bg2 px-3 py-2 text-xs text-kq-text" />
            <button type="submit" className="rounded-xl border border-kq-secondary/40 bg-kq-secondary/10 px-3 py-2 text-xs font-bold text-kq-secondary">Connect</button>
          </form>
        </div>
      </section>

      {/* Graph + Inspector Panel */}
      <section className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          {viewMode === '3d' && webglReady ? (
            <WebGLFallbackBoundary
              fallback={
                <NodeGraph
                  rawNodes={ontologyNodes}
                  rawEdges={ontologyEdges}
                  activeFilter={activeFilter}
                  nodeSearch={nodeSearch}
                  edgeFilter={relationshipFilter}
                  selectedNodeId={selectedNodeId}
                  onSelectNode={handleSelectNode}
                  onResetAll={handleResetAll}
                  theme={theme}
                />
              }
            >
              <Suspense
                fallback={
                  <div className="kq-glass flex h-[560px] items-center justify-center rounded-2xl text-sm text-kq-muted">
                    Initializing 3D Knowledge Graph…
                  </div>
                }
              >
                <KnowledgeGraph3D
                  rawNodes={ontologyNodes}
                  rawEdges={ontologyEdges}
                  activeFilter={activeFilter}
                  nodeSearch={nodeSearch}
                  edgeFilter={relationshipFilter}
                  selectedNodeId={selectedNodeId}
                  onSelectNode={handleSelectNode}
                  onResetAll={handleResetAll}
                  reducedMotion={reducedMotion}
                />
              </Suspense>
            </WebGLFallbackBoundary>
          ) : (
            <NodeGraph
              rawNodes={ontologyNodes}
              rawEdges={ontologyEdges}
              activeFilter={activeFilter}
              nodeSearch={nodeSearch}
              edgeFilter={relationshipFilter}
              selectedNodeId={selectedNodeId}
              onSelectNode={handleSelectNode}
              onResetAll={handleResetAll}
              theme={theme}
            />
          )}
        </div>

        {/* Node Information Panel */}
        <aside className="kq-glass flex flex-col rounded-2xl p-5 xl:col-span-4">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-kq-text">
            <GitBranch className="h-4 w-4 text-kq-secondary" />
            Node Inspector
          </h2>

          {!selectedNode ? (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-kq-border bg-kq-bg2 text-kq-muted">
                <MousePointerClick className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-sm font-bold text-kq-text">
                Select a node to inspect
              </p>
              <p className="mt-1 max-w-xs text-xs text-kq-muted">
                Click any entity in the knowledge graph to view its class category, properties, and
                semantic relationships with neighboring nodes.
              </p>
            </div>
          ) : (
            <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
              {/* Entity Title */}
              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: `${ONTOLOGY_CATEGORY_META[selectedNode.category].color}14`,
                  borderColor: `${ONTOLOGY_CATEGORY_META[selectedNode.category].color}45`,
                }}
              >
                <span
                  className="text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: ONTOLOGY_CATEGORY_META[selectedNode.category].color }}
                >
                  {ONTOLOGY_CATEGORY_META[selectedNode.category].singular}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-kq-text">
                  {selectedNode.label}
                </h3>
                {selectedNode.subtitle && (
                  <p className="text-xs text-kq-muted">{selectedNode.subtitle}</p>
                )}
              </div>

              {/* Inherited Parent Class Chain (IS-A Ancestry) */}
              {ancestryChain.length > 0 && (
                <div>
                  <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    Inherited Parent Classes (IS-A Chain)
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-[11px]">
                    <span className="rounded-lg bg-kq-bg2 px-2 py-0.5 font-display font-bold text-kq-text">
                      {selectedNode.label}
                    </span>
                    {ancestryChain.map((parent) => (
                      <div key={parent.id} className="inline-flex items-center gap-1.5">
                        <span className="font-mono text-[10px] font-bold text-violet-600 dark:text-violet-400">
                          IS-A →
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectNode(parent.id)}
                          className="rounded-lg border border-violet-500/40 bg-violet-500/20 px-2 py-0.5 font-display font-bold text-violet-800 transition hover:bg-violet-500/35 dark:text-violet-200"
                        >
                          {parent.label}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Properties */}
              <div>
                <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-kq-muted">
                  Properties
                </h4>
                <div className="space-y-2 rounded-xl border border-kq-border bg-kq-bg2/60 p-3">
                  {Object.entries(selectedNode.properties || {}).map(([key, value]) => (
                    <div key={key} className="text-xs">
                      <span className="font-mono text-[11px] font-semibold text-kq-highlight">
                        {key}:{' '}
                      </span>
                      <span className="text-kq-text">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Connected Entities & Relationships */}
              <div>
                <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-kq-muted">
                  Connected Entities ({relatedEdges.length})
                </h4>
                <div className="space-y-2">
                  {relatedEdges.map((edge) => (
                    <button
                      key={edge.id}
                      type="button"
                      onClick={() => edge.otherNode && handleSelectNode(edge.otherNode.id)}
                      className="w-full rounded-xl border border-kq-border bg-kq-bg2/60 p-3 text-left transition hover:border-kq-secondary/60"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                        {edge.isOutgoing ? (
                          <>
                            <span className="font-semibold text-kq-text">
                              {selectedNode.label}
                            </span>
                            <span className="rounded bg-kq-primary/20 px-1.5 py-0.5 font-bold text-kq-secondary">
                              {edge.label} →
                            </span>
                            <span className="font-semibold text-kq-highlight">
                              {edge.otherNode?.label}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="font-semibold text-kq-highlight">
                              {edge.otherNode?.label}
                            </span>
                            <span className="rounded bg-kq-primary/20 px-1.5 py-0.5 font-bold text-kq-secondary">
                              {edge.label} →
                            </span>
                            <span className="font-semibold text-kq-text">
                              {selectedNode.label}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-kq-muted">{edge.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </section>

      {/* Quick Jump Entity Chips */}
      <section className="kq-glass rounded-2xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-kq-muted">
          Quick Inspect Entities
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {ontologyNodes.map((node) => {
            const meta = ONTOLOGY_CATEGORY_META[node.category];
            const isInspected = progress.inspectedNodeIds?.includes(node.id);
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  handleSelectNode(node.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  selectedNodeId === node.id
                    ? 'border-kq-secondary bg-kq-secondary/15 text-kq-text'
                    : 'border-kq-border bg-kq-bg2/60 text-kq-muted hover:text-kq-text'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                {node.label}
                {isInspected && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
