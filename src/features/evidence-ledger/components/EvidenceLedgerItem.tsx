import { AlertTriangle, ArrowUpRight, Quote } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { EvidenceLedgerEntry } from '../types';
import { SourceBadge } from './SourceBadge';

interface EvidenceLedgerItemProps {
  entry: EvidenceLedgerEntry;
  isSelected: boolean;
  onSelect: () => void;
  onInspectInReview: (pointId: string) => void;
}

const SECTION_LABELS: Record<EvidenceLedgerEntry['briefSection'], string> = {
  confirmed: 'Confirmed Scope',
  toBeConfirmed: 'To Be Confirmed',
  exclusions: 'Exclusions',
};

export function EvidenceLedgerItem({
  entry,
  isSelected,
  onSelect,
  onInspectInReview,
}: EvidenceLedgerItemProps) {
  return (
    <article
      tabIndex={0}
      aria-current={isSelected ? 'true' : undefined}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        'cursor-pointer rounded-lg border bg-surface-elevated p-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5',
        isSelected
          ? 'border-accent ring-1 ring-accent/40'
          : 'border-border hover:border-ink-subtle/40',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <SourceBadge category={entry.sourceCategory} />

          <span className="rounded border border-border bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-ink-muted">
            {SECTION_LABELS[entry.briefSection]}
          </span>

          {entry.requirementStatus && (
            <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-ink">
              {entry.requirementStatus}
            </span>
          )}

          {entry.isEdited && (
            <span className="rounded border border-sky-300 bg-sky-50 px-2 py-0.5 font-mono text-[11px] text-sky-900">
              Edited in brief
            </span>
          )}
        </div>

        {entry.sourcePointId && (
          <span className="font-mono text-[11px] text-ink-subtle">
            ID: {entry.sourcePointId}
          </span>
        )}
      </div>

      <p className="mt-3 text-base font-medium text-ink">{entry.statement}</p>

      {entry.sourceCategory === 'client' && entry.quote && (
        <div className="mt-3">
          {entry.canNavigateToReview && entry.sourcePointId ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspectInReview(entry.sourcePointId!);
              }}
              className="flex w-full items-start justify-between gap-3 rounded border-l-2 border-accent/60 bg-surface px-3 py-2 text-left text-xs text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <span className="flex items-start gap-2">
                <Quote
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>
                  &ldquo;{entry.quote}&rdquo;
                  {entry.start >= 0 && (
                    <span className="ml-2 font-mono text-[10px] text-ink-subtle">
                      [{entry.start}–{entry.end}]
                    </span>
                  )}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[10px] text-accent">
                {entry.evidenceValid ? 'Verified' : 'Unverified'}
              </span>
            </button>
          ) : (
            <blockquote className="flex items-start gap-2 rounded border-l-2 border-accent/50 bg-surface px-3 py-2 text-xs text-ink-muted">
              <Quote
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span>&ldquo;{entry.quote}&rdquo;</span>
            </blockquote>
          )}
        </div>
      )}

      {entry.sourceCategory === 'unlinked' && (
        <div className="mt-3 flex items-start gap-2 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900">
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-700"
            aria-hidden="true"
          />
          <span>Source not linked — developer verification required</span>
        </div>
      )}

      {entry.sourceCategory !== 'unlinked' && (
        <p className="mt-2.5 text-xs text-ink-subtle">
          {entry.reason}
          {entry.whyItMatters ? ` Why it matters: ${entry.whyItMatters}` : ''}
        </p>
      )}

      {entry.canNavigateToReview && entry.sourcePointId && (
        <div className="mt-3 flex justify-end border-t border-border pt-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspectInReview(entry.sourcePointId!);
            }}
            className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
          >
            Inspect in Evidence Review
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </article>
  );
}
