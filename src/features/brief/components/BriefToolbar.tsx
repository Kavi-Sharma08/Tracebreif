import { AlertCircle, ArrowLeft, Check, Copy, RefreshCw } from 'lucide-react';

interface BriefToolbarProps {
  isOutdated: boolean;
  copyStatus: 'idle' | 'copied' | 'error';
  onCopyBrief: () => void;
  onRegenerateBrief: () => void;
  onBackToReview: () => void;
}

export function BriefToolbar({
  isOutdated,
  copyStatus,
  onCopyBrief,
  onRegenerateBrief,
  onBackToReview,
}: BriefToolbarProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-elevated px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={onBackToReview}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to review
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRegenerateBrief}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Regenerate brief
          </button>

          <button
            type="button"
            onClick={onCopyBrief}
            className="inline-flex items-center gap-1.5 rounded-md bg-midnight px-3.5 py-1.5 text-xs font-medium text-surface transition-colors hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent-mint" aria-hidden="true" />
                Copied brief
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy brief
              </>
            )}
          </button>
        </div>
      </div>

      {copyStatus === 'error' && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <span>
            Unable to access clipboard. Please select and copy the brief text
            manually.
          </span>
        </div>
      )}

      {isOutdated && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              Review decisions changed since this brief was generated.
              Regenerate to sync confirmed scope while keeping your edits.
            </span>
          </div>
          <button
            type="button"
            onClick={onRegenerateBrief}
            className="font-mono text-xs font-medium text-amber-900 underline underline-offset-4 hover:text-amber-950"
          >
            Sync now
          </button>
        </div>
      )}
    </div>
  );
}
