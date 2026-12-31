import { useState } from 'react';
import { AlertTriangle, FileText, RotateCcw } from 'lucide-react';
import type { RequirementPoint } from '../../../types';
import { cn } from '../../../lib/utils';

interface OriginalRequestPanelProps {
  request: string;
  projectType?: string;
  selectedPoint: RequirementPoint | null;
  onStartNewRequest: () => void;
}

export function OriginalRequestPanel({
  request,
  projectType,
  selectedPoint,
  onStartNewRequest,
}: OriginalRequestPanelProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const hasValidSpan =
    selectedPoint !== null &&
    selectedPoint.start >= 0 &&
    selectedPoint.end > selectedPoint.start &&
    selectedPoint.end <= request.length;

  const before = hasValidSpan ? request.slice(0, selectedPoint.start) : '';
  const highlighted = hasValidSpan
    ? request.slice(selectedPoint.start, selectedPoint.end)
    : '';
  const after = hasValidSpan ? request.slice(selectedPoint.end) : '';

  return (
    <aside
      aria-labelledby="original-request-heading"
      className="rounded-lg border border-border bg-surface-elevated p-5 shadow-xs sm:p-6 lg:sticky lg:top-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Original Client Request
            </span>
          </div>
          {projectType && (
            <h2
              id="original-request-heading"
              className="mt-1.5 font-display text-2xl font-normal text-ink"
            >
              {projectType}
            </h2>
          )}
        </div>

        {confirmingReset ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmingReset(false);
                onStartNewRequest();
              }}
              className="rounded border border-rose-300 bg-rose-50 px-2.5 py-1 font-mono text-xs font-medium text-rose-900 hover:bg-rose-100"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="rounded border border-border px-2.5 py-1 font-mono text-xs text-ink-muted hover:bg-surface-muted"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-xs text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New request
          </button>
        )}
      </div>

      <div className="mt-4 rounded-md border border-border bg-surface p-4">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink sm:text-base">
          {hasValidSpan ? (
            <>
              <span>{before}</span>
              <mark
                data-testid="highlighted-evidence"
                className={cn(
                  'rounded px-1 py-0.5 font-medium',
                  selectedPoint.status === 'Confirmed'
                    ? 'bg-teal-200/75 text-teal-950 ring-1 ring-teal-600/30'
                    : 'bg-amber-200/80 text-amber-950 ring-1 ring-amber-600/30',
                )}
              >
                {highlighted}
              </mark>
              <span>{after}</span>
            </>
          ) : (
            request
          )}
        </p>
      </div>

      {selectedPoint && (
        <div className="mt-4 rounded-md border border-border bg-surface-muted/60 px-3.5 py-2.5 text-xs">
          {hasValidSpan ? (
            <p className="text-ink-muted">
              <span className="font-mono font-medium text-accent">
                Verified span [{selectedPoint.start}–{selectedPoint.end}]:
              </span>{' '}
              Highlighting evidence for{' '}
              <span className="font-medium text-ink">
                {selectedPoint.decision}
              </span>
              .
            </p>
          ) : (
            <p className="flex items-start gap-2 text-amber-900">
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <span>
                No verified text span in the original request for &ldquo;
                {selectedPoint.decision}&rdquo;.
              </span>
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
