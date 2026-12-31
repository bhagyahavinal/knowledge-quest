import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, ZoomIn, ZoomOut, Pause, Play } from 'lucide-react';
import { ONTOLOGY_CATEGORY_META } from '../../data/ontologyData';

function compute3DLayout(nodes) {
  const byCategory = { class: [], person: [], object: [], location: [] };
  nodes.forEach((node) => {
    const bucket = byCategory[node.category] || byCategory.object;
    bucket.push(node);
  });

  const positions = new Map();

  // Classes on upper tier
  byCategory.class.forEach((node, idx) => {
    const count = byCategory.class.length;
    const spread = (idx - (count - 1) / 2) * 3.1;
    positions.set(node.id, [spread, 2.35, (idx % 2 === 0 ? -0.5 : 0.5)]);
  });

  // People arranged in front-left arc
  byCategory.person.forEach((node, idx) => {
    const count = byCategory.person.length;
    const angle = count === 1 ? 0 : -0.9 + (idx / Math.max(1, count - 1)) * 1.8;
    positions.set(node.id, [Math.sin(angle) * 3.2 - 0.8, 0.25 + (idx % 2) * 0.45, Math.cos(angle) * 2.4]);
  });

  // Objects in central-right cluster
  byCategory.object.forEach((node, idx) => {
    const count = byCategory.object.length;
    const angle = (idx / Math.max(1, count)) * Math.PI * 1.4;
    positions.set(node.id, [1.8 + Math.cos(angle) * 1.4, -0.35 + (idx % 2) * 0.55, Math.sin(angle) * 1.8]);
  });

  // Locations on lower-back tier
  byCategory.location.forEach((node, idx) => {
    const count = byCategory.location.length;
    const spread = (idx - (count - 1) / 2) * 3.0;
    positions.set(node.id, [spread, -2.1, -1.2 + (idx % 2) * 0.9]);
  });

  return positions;
}

function EdgeParticles({ edges, positions, highlightedEdgeIds, selectedNodeId, paused }) {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const activeEdges = useMemo(() => {
    return edges.filter((e) => positions.has(e.source) && positions.has(e.target));
  }, [edges, positions]);

  useFrame(({ clock }) => {
    if (!meshRef.current || activeEdges.length === 0) return;
    const t = paused ? 0.35 : clock.getElapsedTime();
    for (let i = 0; i < activeEdges.length; i += 1) {
      const edge = activeEdges[i];
      const a = positions.get(edge.source);
      const b = positions.get(edge.target);
      const isHighlighted = !selectedNodeId || highlightedEdgeIds.has(edge.id);
      const progress = (t * 0.38 + i * 0.23) % 1;
      dummy.position.set(
        THREE.MathUtils.lerp(a[0], b[0], progress),
        THREE.MathUtils.lerp(a[1], b[1], progress),
        THREE.MathUtils.lerp(a[2], b[2], progress)
      );
      dummy.scale.setScalar(isHighlighted ? 0.085 : 0.035);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (activeEdges.length === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, activeEdges.length]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial color="#38bdf8" transparent opacity={0.95} />
    </instancedMesh>
  );
}

function GraphNodeMesh({ node, position, isSelected, isConnected, isDimmed, onSelect }) {
  const meshRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const meta = ONTOLOGY_CATEGORY_META[node.category] || ONTOLOGY_CATEGORY_META.object;
  const color = meta.color;

  useFrame((_, delta) => {
    if (meshRef.current) {
      const targetScale = isSelected ? 1.28 : hovered ? 1.15 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
      if (node.category === 'class') {
        meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.45;
      }
    }
  });

  const opacity = isDimmed ? 0.22 : 0.95;

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node.id === isSelected ? null : node.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {node.category === 'class' && <octahedronGeometry args={[0.38, 0]} />}
        {node.category === 'person' && <sphereGeometry args={[0.34, 24, 24]} />}
        {node.category === 'object' && <dodecahedronGeometry args={[0.33, 0]} />}
        {node.category === 'location' && <cylinderGeometry args={[0.28, 0.36, 0.52, 8]} />}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 1.35 : isConnected ? 0.85 : hovered ? 0.9 : 0.45}
          roughness={0.25}
          metalness={0.55}
          transparent
          opacity={opacity}
        />
      </mesh>

      {(isSelected || isConnected || hovered) && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.51, 32]} />
          <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={isSelected ? 0.9 : 0.5} />
        </mesh>
      )}

      <Html position={[0, 0.56, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
        <div
          className="whitespace-nowrap rounded-lg border px-2 py-0.5 text-center backdrop-blur-md transition-opacity"
          style={{
            backgroundColor: 'rgba(5, 10, 24, 0.88)',
            borderColor: isSelected ? color : `${color}66`,
            opacity: isDimmed ? 0.3 : 1,
            boxShadow: isSelected ? `0 0 14px ${color}99` : 'none',
          }}
        >
          <span className="block font-mono text-[8px] font-bold uppercase tracking-wider" style={{ color }}>
            {meta.label}
          </span>
          <span className="block text-[11px] font-semibold text-slate-100">
            {node.label}
          </span>
        </div>
      </Html>
    </group>
  );
}

export default function KnowledgeGraph3D({
  rawNodes,
  rawEdges,
  activeFilter,
  nodeSearch = '',
  edgeFilter = 'all',
  selectedNodeId,
  onSelectNode,
  onResetAll,
  reducedMotion = false,
}) {
  const controlsRef = useRef(null);
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);

  const visibleNodes = useMemo(() => {
    const query = nodeSearch.trim().toLowerCase();
    return rawNodes.filter((n) => {
      const catOk = activeFilter === 'all' || n.category === activeFilter;
      const queryOk = !query || `${n.label} ${n.subtitle || ''}`.toLowerCase().includes(query);
      return catOk && queryOk;
    });
  }, [rawNodes, activeFilter, nodeSearch]);

  const visibleNodeIds = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);

  const visibleEdges = useMemo(
    () =>
      rawEdges.filter(
        (e) =>
          visibleNodeIds.has(e.source) &&
          visibleNodeIds.has(e.target) &&
          (edgeFilter === 'all' || e.label.startsWith(edgeFilter))
      ),
    [rawEdges, visibleNodeIds, edgeFilter]
  );

  const positions = useMemo(() => compute3DLayout(visibleNodes), [visibleNodes]);

  const { connectedNodeIds, highlightedEdgeIds } = useMemo(() => {
    const nodesSet = new Set();
    const edgesSet = new Set();
    if (selectedNodeId) {
      nodesSet.add(selectedNodeId);
      visibleEdges.forEach((e) => {
        if (e.source === selectedNodeId || e.target === selectedNodeId) {
          nodesSet.add(e.source);
          nodesSet.add(e.target);
          edgesSet.add(e.id);
        }
      });
    }
    return { connectedNodeIds: nodesSet, highlightedEdgeIds: edgesSet };
  }, [selectedNodeId, visibleEdges]);

  const handleZoom = (factor) => {
    if (!controlsRef.current) return;
    const camera = controlsRef.current.object;
    const target = controlsRef.current.target;
    const dir = new THREE.Vector3().subVectors(camera.position, target);
    dir.multiplyScalar(factor);
    if (dir.length() >= 3.5 && dir.length() <= 18) {
      camera.position.copy(target).add(dir);
      controlsRef.current.update();
    }
  };

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.object.position.set(0, 1.5, 9.5);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
    if (onResetAll) onResetAll();
  };

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#040815] shadow-[inset_0_0_50px_rgba(6,182,212,0.1)] sm:h-[640px]">
      <Canvas
        camera={{ position: [0, 1.5, 9.5], fov: 46 }}
        dpr={[1, 1.75]}
        onPointerMissed={() => onSelectNode(null)}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#040815']} />
        <ambientLight intensity={0.55} />
        <pointLight position={[6, 6, 6]} intensity={1.7} color="#38bdf8" />
        <pointLight position={[-6, -4, 4]} intensity={1.4} color="#a78bfa" />

        {!reducedMotion && <Sparkles count={55} scale={12} size={1.6} speed={0.25} color="#06b6d4" opacity={0.4} />}

        {/* Edges */}
        {visibleEdges.map((edge) => {
          const a = positions.get(edge.source);
          const b = positions.get(edge.target);
          if (!a || !b) return null;
          const isHighlighted = !selectedNodeId || highlightedEdgeIds.has(edge.id);
          const color = edge.label === 'IS-A' ? '#A78BFA' : '#06B6D4';
          const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

          return (
            <group key={edge.id}>
              <Line
                points={[a, b]}
                color={isHighlighted ? color : '#334155'}
                lineWidth={selectedNodeId && isHighlighted ? 2.4 : 1.1}
                transparent
                opacity={isHighlighted ? 0.85 : 0.16}
              />
              {selectedNodeId && isHighlighted && (
                <Html position={mid} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
                  <span className="whitespace-nowrap rounded border border-cyan-400/40 bg-slate-950/90 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-300">
                    {edge.label}
                  </span>
                </Html>
              )}
            </group>
          );
        })}

        <EdgeParticles
          edges={visibleEdges}
          positions={positions}
          highlightedEdgeIds={highlightedEdgeIds}
          selectedNodeId={selectedNodeId}
          paused={reducedMotion}
        />

        {/* Nodes */}
        {visibleNodes.map((node) => {
          const pos = positions.get(node.id);
          if (!pos) return null;
          const isSelected = selectedNodeId === node.id;
          const isConnected = connectedNodeIds.has(node.id);
          const isDimmed = Boolean(selectedNodeId) && !isConnected;
          return (
            <GraphNodeMesh
              key={node.id}
              node={node}
              position={pos}
              isSelected={isSelected}
              isConnected={isConnected}
              isDimmed={isDimmed}
              onSelect={onSelectNode}
            />
          );
        })}

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.07}
          minDistance={3.5}
          maxDistance={18}
          autoRotate={autoRotate && !selectedNodeId}
          autoRotateSpeed={0.55}
        />
      </Canvas>

      {/* Top-Left Legend */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
        {Object.entries(ONTOLOGY_CATEGORY_META).map(([key, meta]) => (
          <span
            key={key}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-950/80 px-2 py-1 font-mono text-[10px] font-semibold text-slate-200 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
            {meta.label}
          </span>
        ))}
      </div>

      {/* Top-Right 3D Controls */}
      <div className="absolute right-3 top-3 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleZoom(0.82)}
          aria-label="Zoom in 3D graph"
          title="Zoom in"
          className="rounded-xl border border-cyan-500/30 bg-slate-950/85 p-2 text-slate-200 backdrop-blur-md transition hover:border-cyan-400 hover:text-cyan-300"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(1.22)}
          aria-label="Zoom out 3D graph"
          title="Zoom out"
          className="rounded-xl border border-cyan-500/30 bg-slate-950/85 p-2 text-slate-200 backdrop-blur-md transition hover:border-cyan-400 hover:text-cyan-300"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setAutoRotate((r) => !r)}
          aria-label={autoRotate ? 'Pause 3D rotation' : 'Resume 3D rotation'}
          title={autoRotate ? 'Pause rotation' : 'Resume rotation'}
          className="rounded-xl border border-cyan-500/30 bg-slate-950/85 p-2 text-slate-200 backdrop-blur-md transition hover:border-cyan-400 hover:text-cyan-300"
        >
          {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={handleResetCamera}
          aria-label="Reset 3D graph view"
          title="Reset view"
          className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/30 bg-slate-950/85 px-2.5 py-2 font-mono text-[10px] font-semibold text-slate-200 backdrop-blur-md transition hover:border-cyan-400 hover:text-cyan-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Bottom Hint */}
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-cyan-500/20 bg-slate-950/75 px-2.5 py-1 font-mono text-[10px] text-cyan-300 backdrop-blur-md">
        Drag to orbit · Scroll to zoom · Click any 3D node to inspect relationships
      </div>
    </div>
  );
}
