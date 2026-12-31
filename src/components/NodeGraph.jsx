import { useMemo, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import { User, Box, MapPin, Layers, RotateCcw, Maximize2, Sparkles } from 'lucide-react';
import { ONTOLOGY_CATEGORY_META } from '../data/ontologyData';

const CATEGORY_ICONS = {
  class: Layers,
  person: User,
  object: Box,
  location: MapPin,
};

const EDGE_COLORS = {
  taxonomy: '#A78BFA',
  spatial: '#06B6D4',
  role: '#6366F1',
  object: '#F59E0B',
  evidence: '#EF4444',
};

/**
 * Recursively collect ancestor class node IDs & edge IDs via IS-A links.
 */
function getAncestryChain(startId, rawEdges) {
  const ancestorNodeIds = new Set();
  const ancestorEdgeIds = new Set();
  if (!startId) return { ancestorNodeIds, ancestorEdgeIds };

  const visited = new Set([startId]);
  const queue = [startId];

  while (queue.length > 0) {
    const current = queue.shift();
    rawEdges.forEach((edge) => {
      if (edge.source === current && edge.label === 'IS-A') {
        ancestorEdgeIds.add(edge.id);
        if (!visited.has(edge.target)) {
          visited.add(edge.target);
          ancestorNodeIds.add(edge.target);
          queue.push(edge.target);
        }
      }
    });
  }

  return { ancestorNodeIds, ancestorEdgeIds };
}

function KnowledgeNode({ data }) {
  const meta = ONTOLOGY_CATEGORY_META[data.category] || ONTOLOGY_CATEGORY_META.class;
  const Icon = CATEGORY_ICONS[data.category] || Layers;

  const isActiveHighlight = data.isSelected || data.isParentClass || data.isDirectNeighbor;

  let badgeLabel = null;
  let badgeColor = meta.color;
  if (data.isSelected) {
    badgeLabel = 'Selected';
    badgeColor = '#06B6D4';
  } else if (data.isParentClass) {
    badgeLabel = 'Parent Class';
    badgeColor = '#A78BFA';
  } else if (data.isDirectNeighbor) {
    badgeLabel = 'Related';
    badgeColor = '#22C55E';
  }

  return (
    <div
      className={`relative min-w-[162px] rounded-2xl border px-3.5 py-2.5 shadow-lg backdrop-blur-md transition-all duration-300 ${
        data.isSelected
          ? 'scale-[1.07] ring-2 ring-cyan-400/90'
          : data.isParentClass
          ? 'scale-[1.04] ring-2 ring-violet-400/75'
          : data.isDirectNeighbor
          ? 'scale-[1.03] ring-1 ring-emerald-400/65'
          : data.isDimmed
          ? 'opacity-30 grayscale-[20%]'
          : 'opacity-100 hover:scale-[1.03]'
      }`}
      style={{
        background: data.theme === 'dark' ? 'rgba(16, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
        borderColor: isActiveHighlight ? badgeColor : `${meta.color}85`,
        boxShadow: data.isSelected
          ? `0 0 32px rgba(6, 182, 212, 0.55)`
          : data.isParentClass
          ? `0 0 24px rgba(167, 139, 250, 0.45)`
          : data.isDirectNeighbor
          ? `0 0 20px ${meta.color}40`
          : '0 8px 22px -10px rgba(0, 0, 0, 0.45)',
      }}
    >
      {/* Subtle animated status pill on active highlight */}
      {badgeLabel && (
        <span
          className="absolute -top-2.5 right-2.5 rounded-full px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-wider text-slate-950 shadow-sm"
          style={{ backgroundColor: badgeColor }}
        >
          {badgeLabel}
        </span>
      )}

      {/* Subtle pulsing aura ring on selected node */}
      {data.isSelected && (
        <span
          className="pointer-events-none absolute -inset-1 -z-10 animate-pulse rounded-2xl opacity-45"
          style={{
            border: '1.5px solid #06B6D4',
            boxShadow: '0 0 22px rgba(6, 182, 212, 0.45)',
          }}
        />
      )}

      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-kq-bg2"
        style={{ background: meta.color }}
      />
      <div className="flex items-center gap-2.5">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform"
          style={{ backgroundColor: `${meta.color}26`, color: meta.color }}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div
            className="text-[9px] font-bold uppercase tracking-wider"
            style={{ color: meta.color }}
          >
            {meta.singular}
          </div>
          <div className="truncate font-display text-[12.5px] font-bold leading-tight text-kq-text">
            {data.label}
          </div>
          {data.subtitle && (
            <div className="truncate text-[10px] text-kq-muted">{data.subtitle}</div>
          )}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-kq-bg2"
        style={{ background: meta.color }}
      />
    </div>
  );
}

const NODE_TYPES = { knowledge: KnowledgeNode };

function GraphInner({
  rawNodes,
  rawEdges,
  activeFilter,
  nodeSearch,
  edgeFilter,
  selectedNodeId,
  onSelectNode,
  onResetAll,
  theme,
}) {
  const { fitView } = useReactFlow();

  const graphHighlight = useMemo(() => {
    const directNeighborIds = new Set();
    const directEdgeIds = new Set();

    if (!selectedNodeId) {
      return {
        directNeighborIds,
        directEdgeIds,
        ancestorNodeIds: new Set(),
        ancestorEdgeIds: new Set(),
      };
    }

    const { ancestorNodeIds, ancestorEdgeIds } = getAncestryChain(selectedNodeId, rawEdges);

    rawEdges.forEach((edge) => {
      if (edge.source === selectedNodeId || edge.target === selectedNodeId) {
        directEdgeIds.add(edge.id);
        const otherId = edge.source === selectedNodeId ? edge.target : edge.source;
        if (!ancestorNodeIds.has(otherId)) {
          directNeighborIds.add(otherId);
        }
      }
    });

    return { directNeighborIds, directEdgeIds, ancestorNodeIds, ancestorEdgeIds };
  }, [rawEdges, selectedNodeId]);

  const nodes = useMemo(() => {
    return rawNodes
      .filter((n) => (activeFilter === 'all' || n.category === activeFilter) &&
        (!nodeSearch || `${n.id} ${n.label} ${n.subtitle || ''}`.toLowerCase().includes(nodeSearch.toLowerCase())))
      .map((n) => {
        const isSelected = n.id === selectedNodeId;
        const isParentClass = graphHighlight.ancestorNodeIds.has(n.id);
        const isDirectNeighbor = graphHighlight.directNeighborIds.has(n.id);
        const isDimmed = Boolean(
          selectedNodeId && !isSelected && !isParentClass && !isDirectNeighbor
        );

        return {
          id: n.id,
          type: 'knowledge',
          position: n.position,
          data: {
            ...n,
            isSelected,
            isParentClass,
            isDirectNeighbor,
            isDimmed,
            theme,
          },
        };
      });
  }, [rawNodes, activeFilter, nodeSearch, selectedNodeId, graphHighlight, theme]);

  const visibleNodeIds = useMemo(() => new Set(nodes.map((n) => n.id)), [nodes]);

  const edges = useMemo(() => {
    return rawEdges
      .filter((e) => edgeFilter === 'all' || e.label.split(' ')[0] === edgeFilter)
      .filter((e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target))
      .map((e) => {
        const isDirect = graphHighlight.directEdgeIds.has(e.id);
        const isAncestry = graphHighlight.ancestorEdgeIds.has(e.id);
        const isHighlighted = isDirect || isAncestry;
        const isDimmed = Boolean(selectedNodeId && !isHighlighted);
        const strokeColor = isAncestry ? '#A78BFA' : EDGE_COLORS[e.kind] || '#6366F1';

        const conciseLabel =
          isHighlighted || activeFilter !== 'all' || e.kind === 'evidence'
            ? e.label
            : e.label.replace(/\s*\([^)]*\)/g, '');

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: conciseLabel,
          animated: Boolean(isHighlighted || e.kind === 'evidence'),
          type: 'smoothstep',
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: strokeColor,
            width: isHighlighted ? 17 : 14,
            height: isHighlighted ? 17 : 14,
          },
          style: {
            stroke: strokeColor,
            strokeWidth: isHighlighted ? 3 : 1.65,
            opacity: isDimmed ? 0.14 : isHighlighted ? 1 : 0.78,
          },
          labelStyle: {
            fill: theme === 'dark' ? '#F8FAFC' : '#0F172A',
            fontSize: isHighlighted ? 10.5 : 9,
            fontWeight: isHighlighted ? 700 : 600,
            opacity: isDimmed ? 0.1 : 1,
          },
          labelBgStyle: {
            fill: theme === 'dark' ? '#0F172A' : '#FFFFFF',
            stroke: isHighlighted ? strokeColor : 'transparent',
            strokeWidth: isHighlighted ? 1.2 : 0,
            fillOpacity: isDimmed ? 0.08 : 0.96,
          },
          labelBgPadding: [5, 3],
          labelBgBorderRadius: 6,
        };
      });
  }, [rawEdges, visibleNodeIds, selectedNodeId, graphHighlight, activeFilter, edgeFilter, theme]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: 0.14, duration: 350 });
    }, 60);
    return () => clearTimeout(timer);
  }, [activeFilter, rawNodes.length, fitView]);

  const handleNodeClick = useCallback(
    (_, node) => {
      onSelectNode(node.id);
    },
    [onSelectNode]
  );

  const handleReset = useCallback(() => {
    onResetAll();
    setTimeout(() => fitView({ padding: 0.14, duration: 400 }), 80);
  }, [onResetAll, fitView]);

  return (
    <div
      className="relative h-[500px] w-full overflow-hidden rounded-2xl border border-kq-border shadow-inner sm:h-[570px] lg:h-[630px]"
      style={{ background: 'var(--kq-canvas-bg)' }}
    >
      {/* Top-left live highlight telemetry chip when a node is active */}
      {selectedNodeId && (
        <div className="kq-glass absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-kq-text shadow-md">
          <Sparkles className="h-3.5 w-3.5 text-kq-secondary" />
          <span className="text-violet-600 dark:text-violet-400">
            {graphHighlight.ancestorNodeIds.size} Parent Class
            {graphHighlight.ancestorNodeIds.size === 1 ? '' : 'es'}
          </span>
          <span className="text-kq-muted">•</span>
          <span className="text-emerald-600 dark:text-emerald-400">
            {graphHighlight.directNeighborIds.size} Related Entit
            {graphHighlight.directNeighborIds.size === 1 ? 'y' : 'ies'}
          </span>
          <span className="text-kq-muted">•</span>
          <span className="text-cyan-700 dark:text-cyan-400">
            {graphHighlight.directEdgeIds.size} Direct Link
            {graphHighlight.directEdgeIds.size === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {/* Top-right quick actions inside graph viewport */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => fitView({ padding: 0.14, duration: 350 })}
          className="kq-glass flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-kq-text transition hover:border-kq-secondary"
        >
          <Maximize2 className="h-3.5 w-3.5 text-kq-secondary" />
          Fit View
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="kq-glass flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-kq-text transition hover:border-rose-400 hover:text-rose-500 dark:hover:text-rose-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Graph
        </button>
      </div>

      {/* Edge color legend */}
      <div className="kq-glass pointer-events-none absolute bottom-3 left-14 z-10 hidden flex-wrap items-center gap-3 rounded-xl px-3 py-2 text-[10px] font-semibold text-kq-text sm:flex">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#A78BFA]" /> IS-A / Parent Class
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#06B6D4]" /> Spatial / Presence
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /> Object Link
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" /> Key Evidence
        </span>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodeClick={handleNodeClick}
        onPaneClick={() => onSelectNode(null)}
        fitView
        fitViewOptions={{ padding: 0.14 }}
        minZoom={0.32}
        maxZoom={1.75}
        proOptions={{ hideAttribution: false }}
      >
        <Background
          color={theme === 'dark' ? '#334155' : '#cbd5e1'}
          gap={24}
          size={1.25}
        />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}

export default function NodeGraph(props) {
  return (
    <ReactFlowProvider>
      <GraphInner {...props} />
    </ReactFlowProvider>
  );
}
