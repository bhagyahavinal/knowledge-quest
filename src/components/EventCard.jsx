import { GripVertical, ArrowUp, ArrowDown, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export default function EventCard({
  event,
  index,
  total,
  feedback,
  showTime = false,
  isDragging = false,
  isDragOver = false,
  draggableProps = {},
  onMoveUp,
  onMoveDown,
}) {
  const isChecked = Boolean(feedback);
  const isCorrect = feedback?.isCorrect;

  let statusClass = 'border-kq-border';
  if (isChecked) {
    statusClass = isCorrect
      ? 'border-emerald-500/50 bg-emerald-500/8'
      : 'border-amber-500/50 bg-amber-500/8';
  } else if (isDragOver) {
    statusClass = 'border-kq-secondary ring-2 ring-kq-secondary/40 bg-kq-secondary/10';
  }

  return (
    <div
      {...draggableProps}
      className={`kq-glass select-none rounded-2xl border p-4 transition-all duration-150 ${statusClass} ${
        isDragging ? 'scale-[0.99] opacity-50 ring-2 ring-kq-primary' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Drag handle & sequence slot number */}
        <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5">
          <div
            className="cursor-grab rounded-lg p-1 text-kq-muted hover:bg-white/10 hover:text-kq-text active:cursor-grabbing"
            title="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </div>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-kq-primary/20 font-mono text-xs font-bold text-kq-highlight">
            {index + 1}
          </span>
        </div>

        {/* Main event content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-kq-bg2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-kq-secondary">
              {event.scene}
            </span>
            {showTime && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-kq-muted">
                <Clock className="h-3 w-3" />
                {event.time}
              </span>
            )}
            <span className="text-[11px] text-kq-muted">{event.entity}</span>
          </div>

          <h4 className="mt-1.5 font-display text-sm font-bold text-kq-text sm:text-[15px]">
            {event.title}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-kq-muted">
            {event.detail}
          </p>

          {/* Inline validation explanation */}
          {isChecked && (
            <div
              className={`mt-2.5 flex items-start gap-2 rounded-xl px-3 py-2 text-xs ${
                isCorrect
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                  : 'bg-amber-500/12 text-amber-800 dark:text-amber-300'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{feedback.explanation}</span>
            </div>
          )}
        </div>

        {/* Accessible Up / Down move buttons (great for mobile & projectors) */}
        <div className="flex shrink-0 flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onMoveUp(index)}
            disabled={index === 0}
            aria-label={`Move event ${index + 1} up`}
            title="Move up"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-kq-border bg-kq-bg2 text-kq-muted transition hover:border-kq-primary/60 hover:text-kq-text disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onMoveDown(index)}
            disabled={index === total - 1}
            aria-label={`Move event ${index + 1} down`}
            title="Move down"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-kq-border bg-kq-bg2 text-kq-muted transition hover:border-kq-primary/60 hover:text-kq-text disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
