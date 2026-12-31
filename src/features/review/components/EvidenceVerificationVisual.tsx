import { cn } from '../../../lib/utils';
import type { RequirementPoint } from '../../../types';

interface EvidenceVerificationVisualProps {
  points: ReadonlyArray<RequirementPoint>;
  selectedPoint: RequirementPoint | null;
  onSelectPoint: (id: string) => void;
}

export function EvidenceVerificationVisual({
  points,
  selectedPoint,
  onSelectPoint,
}: EvidenceVerificationVisualProps) {
  const quotePoints = points.filter((p) => p.status !== 'Missing');
  const verifiedCount = quotePoints.filter(
    (p) => p.evidenceValid !== false && p.start >= 0,
  ).length;
  const unverifiedCount = quotePoints.length - verifiedCount;

  return (
    <section
      aria-label="Evidence verification strip"
      className="rounded-lg border border-border bg-midnight p-4 text-surface sm:px-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-mint">
          Evidence Verification Map
        </span>
        <span className="font-mono text-[11px] text-surface/70">
          {verifiedCount} verified quote{verifiedCount === 1 ? '' : 's'}
          {unverifiedCount > 0 ? ` · ${unverifiedCount} unverified` : ''}
        </span>
      </div>

      {quotePoints.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {quotePoints.map((pt) => {
            const isSelected = selectedPoint?.id === pt.id;
            const dotColor =
              pt.tags.includes('Excluded')
                ? 'bg-ink-subtle'
                : pt.status === 'Confirmed'
                  ? 'bg-accent-mint'
                  : 'bg-amber-400';

            return (
              <button
                key={pt.id}
                type="button"
                onClick={() => onSelectPoint(pt.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[10px] transition-colors',
                  isSelected
                    ? 'border-accent-mint bg-white/15 text-surface'
                    : 'border-white/10 bg-navy/70 text-surface/75 hover:border-white/30',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn('h-1.5 w-1.5 rounded-full', dotColor)}
                />
                <span className="max-w-36 truncate">{pt.decision}</span>
                {pt.start >= 0 && (
                  <span className="text-accent-mint/80">
                    [{pt.start}–{pt.end}]
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
