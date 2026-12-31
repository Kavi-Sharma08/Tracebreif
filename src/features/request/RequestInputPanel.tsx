import {
  AlertCircle,
  ArrowRight,
  Eraser,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { RequestIntakeVisual } from './RequestIntakeVisual';
import { MAX_REQUEST_LENGTH } from './validation';

const PLACEHOLDER_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

const PROCESS_STEPS = [
  'RAW REQUEST',
  'VERIFIED EVIDENCE',
  'CLEAR SCOPE',
] as const;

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
  const isFilled = value.trim().length > 0;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;
  const activeError = validationError ?? apiError;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading) {
      onSubmit();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        aria-labelledby="request-input-heading"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-8"
      >
        {/* Editorial introduction */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              01 / NEW REQUEST
            </span>

            {/* Transformation pipeline indicator */}
            <ol
              aria-label="Scope transformation stages"
              className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle sm:flex"
            >
              {PROCESS_STEPS.map((step, index) => (
                <li key={step} className="flex items-center gap-2">
                  <span
                    className={cn(
                      index === 0
                        ? 'font-medium text-accent'
                        : 'text-ink-subtle',
                    )}
                  >
                    {step}
                  </span>
                  {index < PROCESS_STEPS.length - 1 && (
                    <span aria-hidden="true" className="text-border">
                      →
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <h1
            id="request-input-heading"
            className="font-display text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-5xl"
          >
            Let&apos;s make the scope clear.
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            Start with the client&apos;s original request. TraceBrief will
            identify what is confirmed, what needs clarification, and what
            hasn&apos;t been specified.
          </p>

          <RequestIntakeVisual
            charCount={charCount}
            detectedContactsCount={detectedContactsCount}
            isLoading={isLoading}
          />
        </div>

        {/* Request composer surface */}
        <form
          onSubmit={handleFormSubmit}
          noValidate
          className="overflow-hidden rounded-lg border border-border bg-surface-elevated shadow-xs transition-colors focus-within:border-accent/60"
        >
          {/* Composer top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-midnight px-5 py-3 text-surface">
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="client-request-textarea"
                className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent-mint"
              >
                CLIENT REQUEST
              </label>
              <span
                className={cn(
                  'rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider',
                  isFilled
                    ? 'border-accent-mint/40 bg-accent-mint/10 text-accent-mint'
                    : 'border-white/15 bg-white/5 text-surface/65',
                )}
              >
                {isFilled ? 'Ready for analysis' : 'Empty'}
              </span>
            </div>

            <span
              aria-live="polite"
              className={cn(
                'font-mono text-xs',
                isOverLimit
                  ? 'font-medium text-coral'
                  : 'text-surface/75',
              )}
            >
              {charCount.toLocaleString()} /{' '}
              {MAX_REQUEST_LENGTH.toLocaleString()}
            </span>
          </div>

          {/* Multiline text-entry area */}
          <div className="p-5 sm:p-6">
            <textarea
              id="client-request-textarea"
              name="clientRequest"
              aria-label="Client's original message"
              rows={9}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={PLACEHOLDER_REQUEST}
              disabled={isLoading}
              aria-invalid={Boolean(activeError)}
              aria-describedby="request-privacy-notice request-error-message"
              className={cn(
                'w-full resize-y rounded-md border bg-surface px-4 py-3.5 text-base leading-relaxed text-ink placeholder:text-ink-subtle/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-65',
                isOverLimit || validationError
                  ? 'border-rose-500'
                  : 'border-border',
              )}
            />

            {/* Privacy explanation & masking indicator */}
            <div
              id="request-privacy-notice"
              className="mt-4 flex items-start gap-2.5 rounded-md border border-border bg-surface-muted/60 px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted"
            >
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <div>
                <p>
                  Email addresses and phone numbers are masked in your browser
                  before analysis. Avoid including passwords, payment details, or
                  other sensitive information.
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
                className="mt-4 flex flex-wrap items-start justify-between gap-3 rounded-md border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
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
                    {onContinueManually && isFilled && (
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

            {/* Composer action bar */}
            <div className="mt-5 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={onClear}
                disabled={isLoading || value.length === 0}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-midnight px-6 py-3 text-sm font-medium text-surface transition-colors hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isLoading ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin text-accent-mint"
                      aria-hidden="true"
                    />
                    Analysing request…
                  </>
                ) : (
                  <>
                    Analyse Request
                    <ArrowRight
                      className="h-4 w-4 text-accent-mint transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </motion.section>
    </MotionConfig>
  );
}
