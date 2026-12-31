import { ArrowUpRight, EyeOff } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { UnusedEvidenceItem, UnusedEvidenceStatus } from '../types';

interface UnusedEvidencePanelProps {
  items: UnusedEvidenceItem[];
  onInspectInReview: (pointId: string) => void;
}

const STATUS_META: Record<
  UnusedEvidenceStatus,
  { label: string; className: string }
> = {
  'reviewed-unresolved': {
    label: 'Reviewed · Unresolved',
    className: 'border-amber-700/25 bg-amber-50 text-amber-900',
  },
  excluded: {
    label: 'Excluded by developer',
    className: 'border-rose-300 bg-rose-50 text-rose-900',
  },
  'invalid-evidence': {
    label: 'Invalid / Unverified',
    className: 'border-rose-300 bg-rose-50 text-rose-900',
  },
  'not-represented': {
    label: 'Unclassified · Not in brief',
    className: 'border-border bg-surface-muted text-ink-muted',
  },
};

export function UnusedEvidencePanel({
  items,
  onInspectInReview,
}: UnusedEvidencePanelProps) {
  return (
    <section
      aria-labelledby="unused-evidence-heading"
      className="rounded-lg border border-border bg-surface-elevated p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
        <div className="flex items-center gap-2">
          <EyeOff className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <h2
            id="unused-evidence-heading"
            className="font-display text-2xl font-normal text-ink"
          >
            Unused &amp; Unresolved Request Evidence
          </h2>
        </div>
        <span className="font-mono text-xs text-ink-subtle">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          All meaningful request segments are represented in the current brief.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {items.map((item) => {
            const meta = STATUS_META[item.status];
            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1">
                  <span
                    className={cn(
                      'inline-block rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider',
                      meta.className,
                    )}
                  >
                    {meta.label}
                  </span>
                  <p className="text-sm text-ink">&ldquo;{item.text}&rdquo;</p>
                  <p className="text-xs text-ink-subtle">{item.reason}</p>
                </div>

                {item.sourcePointId && (
                  <button
                    type="button"
                    onClick={() => onInspectInReview(item.sourcePointId!)}
                    className="inline-flex shrink-0 items-center gap-1 self-start font-mono text-xs text-accent hover:underline"
                  >
                    Inspect
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
