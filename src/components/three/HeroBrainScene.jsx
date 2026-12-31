import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, Line, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function InstancedParticles({ count = 90, paused }) {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const theta = (i / count) * Math.PI * 2 * 3.7;
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
        const radius = 2.2 + (i % 5) * 0.38;
        return {
          baseX: radius * Math.sin(phi) * Math.cos(theta),
          baseY: radius * Math.sin(phi) * Math.sin(theta) * 0.72,
          baseZ: radius * Math.cos(phi),
          speed: 0.35 + (i % 4) * 0.14,
          phase: i * 0.45,
          scale: 0.018 + (i % 3) * 0.012,
        };
      }),
    [count]
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = paused ? 0 : clock.getElapsedTime();
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      dummy.position.set(
        p.baseX + Math.sin(t * p.speed + p.phase) * 0.14,
        p.baseY + Math.cos(t * p.speed * 0.8 + p.phase) * 0.14,
        p.baseZ + Math.sin(t * p.speed * 0.6 + p.phase) * 0.14
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
    </instancedMesh>
  );
}

function HolographicBrainCore({ pointer, paused, caseCode, objectName, locationName, onSelectNode, activeNodeId }) {
  const rootRef = useRef(null);
  const outerShellRef = useRef(null);
  const innerCoreRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);

  const knowledgeNodes = useMemo(
    () => [
      {
        id: 'class',
        label: 'Ontology',
        sub: 'IS-A Classes',
        pos: [-2.05, 1.05, 0.45],
        color: '#A78BFA',
      },
      {
        id: 'script',
        label: 'Script Engine',
        sub: 'Timeline',
        pos: [2.05, 0.95, -0.35],
        color: '#06B6D4',
      },
      {
        id: 'location',
        label: locationName.slice(0, 16),
        sub: 'Location',
        pos: [-1.9, -1.05, -0.45],
        color: '#22C55E',
      },
      {
        id: 'object',
        label: objectName.slice(0, 16),
        sub: 'Case Asset',
        pos: [1.95, -0.95, 0.55],
        color: '#F59E0B',
      },
    ],
    [locationName, objectName]
  );

  useFrame((state, delta) => {
    const dt = paused ? 0 : Math.min(delta, 0.05);
    if (rootRef.current) {
      const targetRotY = pointer.current.x * 0.42;
      const targetRotX = -pointer.current.y * 0.28;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.06);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.06);
    }
    if (!paused) {
      if (outerShellRef.current) outerShellRef.current.rotation.y += dt * 0.22;
      if (innerCoreRef.current) {
        innerCoreRef.current.rotation.y -= dt * 0.35;
        innerCoreRef.current.rotation.z += dt * 0.15;
      }
      if (ringARef.current) ringARef.current.rotation.z += dt * 0.28;
      if (ringBRef.current) ringBRef.current.rotation.x -= dt * 0.24;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Central Holographic Brain Core */}
      <Float speed={paused ? 0 : 1.8} rotationIntensity={paused ? 0 : 0.15} floatIntensity={paused ? 0 : 0.35}>
        <group>
          {/* Left & Right cerebral-inspired neural hemispheres */}
          <mesh ref={outerShellRef} scale={[1.15, 0.92, 1.0]}>
            <icosahedronGeometry args={[1.05, 2]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#06b6d4"
              emissiveIntensity={0.65}
              wireframe
              transparent
              opacity={0.48}
            />
          </mesh>

          <mesh ref={innerCoreRef} scale={[0.76, 0.65, 0.7]}>
            <dodecahedronGeometry args={[0.92, 1]} />
            <meshStandardMaterial
              color="#6366f1"
              emissive="#818cf8"
              emissiveIntensity={0.95}
              roughness={0.2}
              metalness={0.65}
              transparent
              opacity={0.82}
            />
          </mesh>

          {/* Rotating Orbital Investigation Rings */}
          <mesh ref={ringARef} rotation={[Math.PI / 3, 0.2, 0]}>
            <torusGeometry args={[1.48, 0.018, 12, 72]} />
            <meshBasicMaterial color="#06B6D4" transparent opacity={0.65} />
          </mesh>
          <mesh ref={ringBRef} rotation={[-Math.PI / 3.2, 0.5, 0]}>
            <torusGeometry args={[1.72, 0.014, 12, 72]} />
            <meshBasicMaterial color="#A78BFA" transparent opacity={0.48} />
          </mesh>

          <Html center distanceFactor={8} style={{ pointerEvents: 'none' }}>
            <div className="rounded-full border border-cyan-400/50 bg-slate-950/85 px-2.5 py-0.5 text-center shadow-[0_0_16px_rgba(6,182,212,0.45)] backdrop-blur-md">
              <span className="block font-mono text-[9px] font-bold tracking-widest text-cyan-300">
                AI CORE · {caseCode}
              </span>
            </div>
          </Html>
        </group>
      </Float>

      {/* Connecting Synaptic Beams + Floating Knowledge Nodes */}
      {knowledgeNodes.map((node) => {
        const isSelected = activeNodeId === node.id;
        return (
          <group key={node.id}>
            <Line
              points={[
                [0, 0, 0],
                node.pos,
              ]}
              color={node.color}
              lineWidth={isSelected ? 2.4 : 1.3}
              transparent
              opacity={isSelected ? 0.95 : 0.45}
            />
            <Float speed={paused ? 0 : 2.1} floatIntensity={paused ? 0 : 0.3}>
              <group position={node.pos}>
                <mesh
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectNode(node.id === activeNodeId ? null : node.id);
                  }}
                  onPointerOver={() => {
                    document.body.style.cursor = 'pointer';
                  }}
                  onPointerOut={() => {
                    document.body.style.cursor = 'auto';
                  }}
                >
                  <octahedronGeometry args={[isSelected ? 0.25 : 0.2, 0]} />
                  <meshStandardMaterial
                    color={node.color}
                    emissive={node.color}
                    emissiveIntensity={isSelected ? 1.4 : 0.75}
                    roughness={0.2}
                    metalness={0.5}
                  />
                </mesh>
                <Html position={[0, 0.34, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
                  <div
                    className="whitespace-nowrap rounded-lg border px-2 py-0.5 text-center backdrop-blur-md transition-all"
                    style={{
                      backgroundColor: 'rgba(6, 12, 28, 0.86)',
                      borderColor: isSelected ? node.color : `${node.color}66`,
                      boxShadow: isSelected ? `0 0 14px ${node.color}88` : 'none',
                    }}
                  >
                    <span className="block font-mono text-[8px] font-bold uppercase tracking-wider" style={{ color: node.color }}>
                      {node.sub}
                    </span>
                    <span className="block text-[10px] font-semibold text-slate-100">
                      {node.label}
                    </span>
                  </div>
                </Html>
              </group>
            </Float>
          </group>
        );
      })}

      <InstancedParticles count={88} paused={paused} />
      {!paused && <Sparkles count={40} scale={5.5} size={1.8} speed={0.35} color="#38bdf8" opacity={0.55} />}
    </group>
  );
}

export default function HeroBrainScene({
  caseCode,
  objectName,
  locationName,
  reducedMotion = false,
}) {
  const pointer = useRef({ x: 0, y: 0 });
  const [paused, setPaused] = useState(reducedMotion);
  const [activeNodeId, setActiveNodeId] = useState(null);

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointer.current = { x, y };
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointer.current = { x: 0, y: 0 };
      }}
      className="relative h-72 w-full overflow-hidden rounded-2xl border border-cyan-500/20 bg-slate-950/55 shadow-[inset_0_0_40px_rgba(6,182,212,0.12)] sm:h-80 lg:h-[22rem]"
    >
      <Canvas
        camera={{ position: [0, 0.25, 5.1], fov: 44 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[4, 4, 4]} intensity={1.8} color="#38bdf8" />
        <pointLight position={[-4, -3, 3]} intensity={1.4} color="#a78bfa" />
        <HolographicBrainCore
          pointer={pointer}
          paused={paused}
          caseCode={caseCode}
          objectName={objectName}
          locationName={locationName}
          activeNodeId={activeNodeId}
          onSelectNode={setActiveNodeId}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          rotateSpeed={0.55}
          autoRotate={!paused}
          autoRotateSpeed={0.45}
        />
      </Canvas>

      {/* Subtle HUD Overlay + Motion Control */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
        <span className="rounded-lg border border-cyan-500/25 bg-slate-950/75 px-2.5 py-1 font-mono text-[10px] text-cyan-300 backdrop-blur-md">
          Drag to orbit · Click nodes
        </span>
        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          className="pointer-events-auto rounded-lg border border-cyan-500/30 bg-slate-950/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
        >
          {paused ? 'Resume 3D' : 'Pause 3D'}
        </button>
      </div>
    </div>
  );
}
