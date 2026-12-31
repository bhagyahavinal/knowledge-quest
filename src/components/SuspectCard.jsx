import { useRef, useState } from 'react';
import { KeyRound, MapPin, ShieldAlert, CheckCircle2, RotateCw, Link2 } from 'lucide-react';

export default function SuspectCard({ suspect, statusTag = null, onSelect, selected = false }) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    if (flipped || !cardRef.current || e.pointerType === 'touch') return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 8,
      ry: (px - 0.5) * 10,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleCardActivate = () => {
    if (onSelect) {
      onSelect(suspect.id);
    } else {
      setFlipped((prev) => !prev);
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="kq-perspective min-h-[275px]"
    >
      <div
        onClick={handleCardActivate}
        role="button"
        tabIndex={0}
        aria-pressed={onSelect ? selected : flipped}
        aria-label={`${suspect.name}, ${suspect.role}. ${onSelect ? 'Select suspect' : 'Click to flip suspect dossier'}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCardActivate();
          }
        }}
        style={{
          transform: flipped
            ? 'rotateY(180deg)'
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
        className={`relative h-full min-h-[275px] w-full cursor-pointer transition-transform duration-500 ease-out ${
          selected ? 'rounded-2xl ring-2 ring-kq-secondary shadow-glow-cyan' : ''
        }`}
      >
        {/* FRONT FACE */}
        <div className="kq-glass kq-backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-gradient-to-br ${suspect.avatarGradient} font-display text-base font-bold text-kq-text shadow-inner`}
                >
                  {suspect.initials}
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-kq-text">
                    {suspect.name}
                  </h3>
                  <p className="text-xs font-medium" style={{ color: suspect.accent }}>
                    {suspect.role}
                  </p>
                  <p className="text-[11px] text-kq-muted">{suspect.designation}</p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5">
                {statusTag ? (
                  <span
                    className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                    style={{
                      backgroundColor: `${statusTag.color}20`,
                      color: statusTag.color,
                      border: `1px solid ${statusTag.color}45`,
                    }}
                  >
                    {statusTag.label}
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-cyan-400">
                    Under Review
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-kq-muted">
                <KeyRound className="h-3.5 w-3.5 shrink-0 text-kq-highlight" />
                <span className="truncate">{suspect.accessLevel}</span>
              </div>
              <div className="flex items-center gap-2 text-kq-muted">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-kq-secondary" />
                <span>{suspect.lastKnownLocation}</span>
              </div>
              <div className="flex items-center gap-2 text-kq-muted">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-kq-primary" />
                <span>
                  {suspect.relevantEvidence?.length || 0} linked evidence record(s)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-kq-border pt-2.5 text-[11px] text-kq-muted">
            <span className="truncate">{suspect.keyNote}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFlipped(true);
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-kq-border bg-kq-bg2/80 px-2 py-1 font-mono text-[10px] font-semibold text-kq-secondary transition hover:border-kq-secondary/60"
            >
              <RotateCw className="h-3 w-3" />
              Flip
            </button>
          </div>
        </div>

        {/* BACK FACE (3D Flipped Dossier Details) */}
        <div className="kq-glass kq-backface-hidden kq-rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-2xl border-cyan-500/35 p-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-kq-border pb-2.5">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-kq-secondary">
                  EXTENDED DOSSIER · {suspect.name}
                </p>
                <p className="text-[11px] text-kq-muted">{suspect.accessLevel}</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-kq-border bg-kq-bg2/80 px-2 py-1 font-mono text-[10px] font-semibold text-kq-highlight transition hover:border-kq-highlight/60"
              >
                <RotateCw className="h-3 w-3" />
                Front
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-kq-border bg-kq-bg2/70 p-2.5 text-xs leading-relaxed text-kq-muted">
              <span className="font-semibold text-kq-text">Stated Alibi: </span>
              {suspect.alibi}
            </div>

            <ul className="mt-3 space-y-1.5">
              {suspect.relevantEvidence.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-kq-muted">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-kq-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-kq-border pt-2 text-[11px] text-amber-400/90">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>{suspect.keyNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
