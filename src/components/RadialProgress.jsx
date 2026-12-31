/**
 * Reusable animated SVG radial progress gauge for Dashboard & Results.
 */
export default function RadialProgress({
  value = 0,
  max = 100,
  size = 128,
  strokeWidth = 10,
  label = '',
  sublabel = '',
  colorStart = '#6366F1',
  colorEnd = '#06B6D4',
  id = 'kq-ring',
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;
  const gradId = `${id}-grad`;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 drop-shadow-sm">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colorStart} />
            <stop offset="100%" stopColor={colorEnd} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-300/60 dark:text-slate-700/50"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-2xl font-bold leading-none text-kq-text">
          {label || `${pct}%`}
        </span>
        {sublabel && (
          <span className="mt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-kq-muted">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
