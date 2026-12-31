import { cn } from '../../../lib/utils';
import type { PrioritizedQuestion } from '../types';

export function PrioritySpectrumVisual({
  topFive,
  otherCount,
}: {
  topFive: ReadonlyArray<PrioritizedQuestion>;
  otherCount: number;
}) {
  if (topFive.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Five Questions priority spectrum"
      className="rounded-lg border border-border bg-midnight p-4 text-surface sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-mint">
          Decision Priority Spectrum (E + T + C + D)
        </span>
        <span className="font-mono text-[11px] text-surface/65">
          Top {topFive.length} selected{otherCount > 0 ? ` · ${otherCount} queued` : ''}
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
        {topFive.map((q, idx) => {
          const pct = Math.round((q.totalScore / 12) * 100);
          const barColor =
            q.totalScore >= 9
              ? 'bg-coral'
              : q.totalScore >= 6
                ? 'bg-amber-400'
                : 'bg-accent-mint';

          return (
            <div
              key={q.id}
              className="rounded border border-white/12 bg-navy/80 p-3"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-accent-mint">0{idx + 1}</span>
                <span className="text-surface/80">{q.totalScore}/12</span>
              </div>
              <p className="mt-1.5 truncate text-xs font-medium text-surface">
                {q.category}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={cn('h-full transition-all', barColor)}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
