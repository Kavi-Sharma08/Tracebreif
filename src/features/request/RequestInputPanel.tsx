import { AlertCircle, Eraser, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { MAX_REQUEST_LENGTH } from './validation';

const PLACEHOLDER_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

interface RequestInputPanelProps {
  value: string;
  onChange: (nextValue: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  onContinueManually?: () => void;
  isLoading: boolean;
  validationError: string | null;
  apiError: string | null;
  detectedContactsCount: number;
}

export function RequestInputPanel({
  value,
  onChange,
  onClear,
  onSubmit,
  onContinueManually,
  isLoading,
  validationError,
  apiError,
  detectedContactsCount,
}: RequestInputPanelProps) {
  const charCount = value.length;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;
  const activeError = validationError ?? apiError;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading) {
      onSubmit();
    }
  };

  return (
    <section
      aria-labelledby="request-input-heading"
      className="rounded-lg border border-border bg-surface-elevated p-6 shadow-xs sm:p-8"
    >
      <div>
        <h1
          id="request-input-heading"
          className="font-display text-3xl font-normal tracking-tight text-ink sm:text-4xl"
        >
          Start with the client&apos;s words.
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-ink-muted">
          Paste the original request. TraceBrief will identify what the client has
          explicitly mentioned.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-4">
            <label
              htmlFor="client-request-textarea"
              className="text-sm font-medium text-ink"
            >
              Client&apos;s original message
            </label>
            <span
              aria-live="polite"
              className={cn(
                'font-mono text-xs',
                isOverLimit ? 'font-medium text-rose-700' : 'text-ink-subtle',
              )}
            >
              {charCount.toLocaleString()} / {MAX_REQUEST_LENGTH.toLocaleString()}
            </span>
          </div>

          <textarea
            id="client-request-textarea"
            name="clientRequest"
            rows={8}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={PLACEHOLDER_REQUEST}
            disabled={isLoading}
            aria-invalid={Boolean(activeError)}
            aria-describedby="request-privacy-notice request-error-message"
            className={cn(
              'w-full resize-y rounded-md border bg-surface px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink-subtle/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-65',
              isOverLimit || validationError
                ? 'border-rose-500'
                : 'border-border',
            )}
          />
        </div>

        {/* Privacy notice */}
        <div
          id="request-privacy-notice"
          className="flex items-start gap-2.5 rounded-md border border-border bg-surface-muted/70 px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted"
        >
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-accent"
            aria-hidden="true"
          />
          <div>
            <p>
              Contact details are masked in your browser before the request is
              sent for AI analysis. Avoid including passwords, payment details,
              or other sensitive information.
            </p>
            {detectedContactsCount > 0 && (
              <p className="mt-1 font-mono text-[11px] text-accent">
                {detectedContactsCount}{' '}
                {detectedContactsCount === 1
                  ? 'email/phone contact'
                  : 'email/phone contacts'}{' '}
                detected and will be masked before sending.
              </p>
            )}
          </div>
        </div>

        {/* Error banner */}
        {activeError && (
          <div
            id="request-error-message"
            role="alert"
            className="flex items-start justify-between gap-3 rounded-md border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-700"
                aria-hidden="true"
              />
              <span>{activeError}</span>
            </div>
            {apiError && !isLoading && (
              <div className="flex shrink-0 items-center gap-3">
                {onContinueManually && value.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={onContinueManually}
                    className="font-mono text-xs font-medium text-rose-900 underline underline-offset-4 hover:text-rose-950"
                  >
                    Continue manually
                  </button>
                )}
                <button
                  type="button"
                  onClick={onSubmit}
                  className="font-mono text-xs font-medium text-rose-800 underline underline-offset-4 hover:text-rose-950"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onClear}
            disabled={isLoading || value.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
            Clear
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Analysing request…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Analyse Request
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
