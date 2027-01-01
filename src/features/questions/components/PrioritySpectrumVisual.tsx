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
      className="border border-[#D8D2C8] bg-[#F7F4EC] p-5 text-[#24334A] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D2C8] pb-3">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#087A68]">
          Decision Priority Spectrum (E + T + C + D)
        </span>
        <span className="font-mono text-[11px] text-[#647080]">
          Top {topFive.length} selected
          {otherCount > 0 ? ` · ${otherCount} queued` : ''}
        </span>
      </div>

      <ol className="mt-3 divide-y divide-[#D8D2C8]">
        {topFive.map((q, idx) => {
          const pct = Math.round((q.totalScore / 12) * 100);
          const barColor =
            q.totalScore >= 9
              ? 'bg-[#be123c]'
              : q.totalScore >= 6
                ? 'bg-[#b45309]'
                : 'bg-[#087A68]';

          return (
            <li
              key={q.id}
              className="grid grid-cols-1 items-center gap-2 py-2.5 sm:grid-cols-12 sm:gap-4"
            >
              <div className="flex items-center gap-2.5 sm:col-span-5">
                <span className="font-mono text-xs font-semibold text-[#087A68]">
                  0{idx + 1}
                </span>
                <span className="truncate text-sm font-medium text-[#24334A]">
                  {q.category}
                </span>
              </div>

              <div className="sm:col-span-5">
                <div className="h-1.5 w-full overflow-hidden bg-[#EEEBE2]">
                  <div
                    className={cn('h-full transition-all', barColor)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between font-mono text-[11px] text-[#647080] sm:col-span-2 sm:justify-end">
                <span className="sm:hidden">Priority</span>
                <span className="font-semibold text-[#24334A]">
                  {q.totalScore}/12
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
