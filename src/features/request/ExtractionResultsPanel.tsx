import { FileCheck2, Info, Quote } from 'lucide-react';
import type { ExtractedCandidate } from '../../lib/schemas/analyze';
import { cn } from '../../lib/utils';

const TYPE_STYLES: Record<ExtractedCandidate['type'], string> = {
  deliverable: 'border-teal-700/25 bg-teal-50 text-teal-900',
  feature: 'border-sky-700/25 bg-sky-50 text-sky-900',
  constraint: 'border-amber-700/25 bg-amber-50 text-amber-900',
  date: 'border-violet-700/25 bg-violet-50 text-violet-900',
  responsibility: 'border-slate-700/25 bg-slate-100 text-slate-800',
};

interface ExtractionResultsPanelProps {
  projectType: string;
  candidates: ExtractedCandidate[];
}

export function ExtractionResultsPanel({
  projectType,
  candidates,
}: ExtractionResultsPanelProps) {
  return (
    <section
      aria-labelledby="extraction-results-heading"
      className="rounded-lg border border-border bg-surface-elevated p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
              Preliminary AI Extraction — Awaiting Verification
            </span>
          </div>
          <h2
            id="extraction-results-heading"
            className="mt-2 font-display text-2xl font-normal text-ink sm:text-3xl"
          >
            {projectType}
          </h2>
        </div>

        <span className="self-start rounded-full border border-border bg-surface-muted px-3 py-1 font-mono text-xs text-ink-muted sm:self-center">
          {candidates.length}{' '}
          {candidates.length === 1 ? 'candidate' : 'candidates'}
        </span>
      </div>

      {/* Verification reminder note */}
      <div className="mt-5 flex items-start gap-2.5 rounded-md border border-amber-300/70 bg-amber-50/70 px-4 py-3 text-sm text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          AI extraction is a starting point. Every requirement must be checked
          against the original request before it can be treated as confirmed.
        </p>
      </div>

      {candidates.length === 0 ? (
        <div className="mt-6 rounded-md border border-dashed border-border bg-surface px-6 py-10 text-center">
          <p className="text-sm font-medium text-ink">
            No explicit requirement candidates were found.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            The message did not contain clear deliverables, features,
            constraints, dates, or responsibilities.
          </p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {candidates.map((candidate, index) => (
            <li
              key={`${candidate.type}-${index}-${candidate.decision.slice(0, 20)}`}
              className="py-5"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={cn(
                    'rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider',
                    TYPE_STYLES[candidate.type],
                  )}
                >
                  {candidate.type}
                </span>
                <span className="font-mono text-[11px] text-ink-subtle">
                  Candidate #{index + 1} · Unverified
                </span>
              </div>

              <p className="mt-2.5 text-base font-medium text-ink">
                {candidate.decision}
              </p>

              <blockquote className="mt-2.5 flex items-start gap-2 rounded border-l-2 border-accent/40 bg-surface px-3 py-2 text-sm text-ink-muted">
                <Quote
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>&ldquo;{candidate.quote}&rdquo;</span>
              </blockquote>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
