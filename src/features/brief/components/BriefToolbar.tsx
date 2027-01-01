import { AlertCircle, ArrowLeft, Check, Copy, Download, Loader2 } from 'lucide-react';

interface BriefToolbarProps {
  copyStatus: 'idle' | 'copied' | 'error';
  pdfStatus: 'idle' | 'preparing' | 'error';
  onCopyBrief: () => void;
  onDownloadPdf: () => void;
  onBackToReview: () => void;
}

export function BriefToolbar({
  copyStatus,
  pdfStatus,
  onCopyBrief,
  onDownloadPdf,
  onBackToReview,
}: BriefToolbarProps) {
  const isPreparingPdf = pdfStatus === 'preparing';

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
            onClick={onDownloadPdf}
            disabled={isPreparingPdf}
            aria-busy={isPreparingPdf}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#0f766e] bg-[#0f766e] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0d655e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isPreparingPdf ? (
              <>
                <Loader2
                  className="h-3.5 w-3.5 animate-spin text-[#5eead4]"
                  aria-hidden="true"
                />
                Preparing PDF…
              </>
            ) : (
              <>
                <Download
                  className="h-3.5 w-3.5 text-[#5eead4]"
                  aria-hidden="true"
                />
                Download PDF
              </>
            )}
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

      {pdfStatus === 'error' && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <span>
            Unable to open the PDF print export in this browser. Please try
            using your browser&apos;s Print menu and choose Save as PDF.
          </span>
        </div>
      )}
    </div>
  );
}
