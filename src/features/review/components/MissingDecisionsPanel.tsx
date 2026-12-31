import { AlertCircle, X } from 'lucide-react';
import type { RequirementPoint } from '../../../types';

interface MissingDecisionsPanelProps {
  missingPoints: RequirementPoint[];
  onRemove: (id: string) => void;
}

export function MissingDecisionsPanel({
  missingPoints,
  onRemove,
}: MissingDecisionsPanelProps) {
  return (
    <section
      aria-labelledby="missing-decisions-heading"
      className="rounded-lg border border-dashed border-rose-300 bg-rose-50/40 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-700" aria-hidden="true" />
          <h3
            id="missing-decisions-heading"
            className="font-display text-xl font-normal text-ink"
          >
            Missing Decisions
          </h3>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-rose-800">
          App-generated clarifications · Not client statements
        </span>
      </div>

      {missingPoints.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">
          No missing decisions flagged for this request.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {missingPoints.map((item) => (
            <li
              key={item.id}
              className="rounded-md border border-rose-200 bg-surface-elevated p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-rose-700">
                    Missing · {item.type}
                  </span>
                  <h4 className="mt-1 text-sm font-semibold text-ink">
                    {item.decision}
                  </h4>
                </div>
                <button
                  type="button"
                  aria-label={`Dismiss missing decision ${item.decision}`}
                  onClick={() => onRemove(item.id)}
                  className="rounded p-1 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1.5 text-sm text-ink-muted">{item.reason}</p>
              {item.whyItMatters && (
                <p className="mt-1.5 font-mono text-[11px] text-ink-subtle">
                  Why it matters: {item.whyItMatters}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
