export default function ScoreCard({ label, value, subtitle, icon: Icon, accent = '#6366F1' }) {
  return (
    <div className="kq-glass kq-glass-hover relative flex h-full flex-col justify-center overflow-hidden rounded-2xl p-5">
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: accent }}
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-kq-muted">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-kq-text sm:text-3xl">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-kq-muted">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
            style={{
              backgroundColor: `${accent}1A`,
              borderColor: `${accent}44`,
              color: accent,
            }}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
