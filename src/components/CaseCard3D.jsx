import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Laptop,
  ServerCrash,
  FileWarning,
  FlaskConical,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  RotateCw,
} from 'lucide-react';

const CASE_VISUALS = {
  'CASE-001': {
    icon: Laptop,
    accent: '#06B6D4',
    glow: 'rgba(6, 182, 212, 0.35)',
    level: 2,
    tag: 'Campus Hardware',
  },
  'CASE-002': {
    icon: ServerCrash,
    accent: '#6366F1',
    glow: 'rgba(99, 102, 241, 0.35)',
    level: 3,
    tag: 'Network Intrusion',
  },
  'CASE-003': {
    icon: FileWarning,
    accent: '#A78BFA',
    glow: 'rgba(167, 139, 250, 0.35)',
    level: 2,
    tag: 'Academic Security',
  },
  'CASE-004': {
    icon: FlaskConical,
    accent: '#22C55E',
    glow: 'rgba(34, 197, 94, 0.35)',
    level: 3,
    tag: 'Biotech Lab',
  },
  'CASE-005': {
    icon: ShieldAlert,
    accent: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.35)',
    level: 3,
    tag: 'Data Exfiltration',
  },
};

export default function CaseCard3D({
  item,
  isSelected,
  onOpenCase,
  index = 0,
  completionPct = 0,
  statusLabel,
}) {
  const cardRef = useRef(null);
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  const visual = CASE_VISUALS[item.id] || CASE_VISUALS['CASE-001'];
  const Icon = visual.icon;

  const computedStatus =
    statusLabel ||
    (completionPct >= 100 ? 'Completed' : completionPct > 0 || isSelected ? 'Active' : 'Ready');

  const handlePointerMove = (e) => {
    if (flipped || !cardRef.current || e.pointerType === 'touch') return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - py) * 12,
      rotateY: (px - 0.5) * 14,
      glowX: px * 100,
      glowY: py * 100,
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      className="kq-perspective min-h-[245px]"
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onClick={() => onOpenCase(item.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenCase(item.id);
          }
        }}
        style={{
          transform: flipped
            ? 'rotateY(180deg)'
            : `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transformStyle: 'preserve-3d',
          boxShadow: isSelected
            ? `0 20px 44px -14px ${visual.glow}, 0 0 0 1.5px ${visual.accent}`
            : undefined,
        }}
        className={`relative h-full min-h-[245px] w-full cursor-pointer rounded-2xl transition-transform duration-500 ease-out ${
          isSelected ? 'ring-2 ring-kq-secondary/70' : ''
        }`}
      >
        {/* FRONT FACE */}
        <div className="kq-glass kq-backface-hidden group absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl p-5 hover:border-cyan-400/50">
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, ${visual.glow}, transparent 62%)`,
            }}
          />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider"
                  style={{
                    borderColor: `${visual.accent}55`,
                    backgroundColor: `${visual.accent}18`,
                    color: visual.accent,
                  }}
                >
                  {item.code} · {visual.tag}
                </span>
                <span className="rounded-full border border-kq-border bg-kq-bg2/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-kq-muted">
                  {computedStatus}
                </span>
              </div>
              <h3 className="mt-2.5 font-display text-base font-bold text-kq-text transition-colors group-hover:text-cyan-300">
                {item.title}
              </h3>
            </div>

            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
              style={{
                borderColor: `${visual.accent}55`,
                backgroundColor: `${visual.accent}18`,
                color: visual.accent,
                boxShadow: `0 8px 20px -6px ${visual.glow}`,
              }}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>

          <p className="relative mt-1.5 line-clamp-2 text-xs leading-relaxed text-kq-muted">
            {item.subtitle}
          </p>

          {/* Progress bar */}
          <div className="relative mt-2">
            <div className="flex items-center justify-between font-mono text-[10px] text-kq-muted">
              <span>Progress</span>
              <span>{completionPct}%</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-700/40">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${completionPct}%`, backgroundColor: visual.accent }}
              />
            </div>
          </div>

          <div className="relative mt-3 flex items-center justify-between gap-2 border-t border-kq-border pt-2.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-kq-muted">
                {item.difficulty}
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {[1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className="h-1.5 w-3 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: bar <= visual.level ? visual.accent : 'rgba(148,163,184,0.22)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(true);
                }}
                aria-label={`Flip ${item.title} preview`}
                className="rounded-lg border border-kq-border bg-kq-bg2/80 p-1 text-kq-muted transition hover:border-cyan-400/50 hover:text-cyan-300"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <span className="inline-flex items-center gap-1 text-xs font-bold" style={{ color: visual.accent }}>
                {isSelected ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Open
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" /> Enter <ArrowRight className="h-3 w-3" />
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* BACK FACE */}
        <div className="kq-glass kq-backface-hidden kq-rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border-cyan-500/35 p-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-kq-border pb-2">
              <span className="font-mono text-[10px] font-bold uppercase text-kq-secondary">
                {item.code} · DOSSIER INTEL
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-kq-border bg-kq-bg2 px-2 py-0.5 font-mono text-[10px] text-kq-highlight"
              >
                <RotateCw className="h-3 w-3" /> Front
              </button>
            </div>
            <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-kq-muted">
              {item.summary}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-[10px]">
              <div className="rounded-lg border border-kq-border bg-kq-bg2/70 p-1.5">
                <span className="block text-sm font-bold text-kq-text">{item.suspects.length}</span>
                <span className="text-kq-muted">Suspects</span>
              </div>
              <div className="rounded-lg border border-kq-border bg-kq-bg2/70 p-1.5">
                <span className="block text-sm font-bold text-kq-text">{item.evidence.length}</span>
                <span className="text-kq-muted">Records</span>
              </div>
              <div className="rounded-lg border border-kq-border bg-kq-bg2/70 p-1.5">
                <span className="block text-sm font-bold text-kq-text">{item.events.length}</span>
                <span className="text-kq-muted">Events</span>
              </div>
            </div>
          </div>

          <span className="inline-flex items-center justify-end gap-1.5 text-xs font-bold" style={{ color: visual.accent }}>
            Click card to launch investigation <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </motion.div>
  );
}
