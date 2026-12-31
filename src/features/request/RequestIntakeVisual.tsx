import { cn } from '../../lib/utils';
import { MAX_REQUEST_LENGTH } from './validation';

interface RequestIntakeVisualProps {
  charCount: number;
  detectedContactsCount: number;
  isLoading: boolean;
}

export function RequestIntakeVisual({
  charCount,
  detectedContactsCount,
  isLoading,
}: RequestIntakeVisualProps) {
  const hasText = charCount > 0;
  const fillPct = Math.min(100, Math.round((charCount / MAX_REQUEST_LENGTH) * 100));

  return (
    <div
      aria-hidden="true"
      className="rounded-lg border border-border bg-midnight p-4 text-surface sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-mint">
          Intake Pipeline · {isLoading ? 'Extracting candidates…' : hasText ? 'Request staged' : 'Awaiting input'}
        </span>
        <span className="font-mono text-[10px] text-surface/65">
          {fillPct}% of 5,000-char limit
          {detectedContactsCount > 0
            ? ` · ${detectedContactsCount} contact${detectedContactsCount === 1 ? '' : 's'} masked`
            : ''}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
        {/* Raw request sheet */}
        <div className="rounded border border-white/15 bg-navy/80 p-3 sm:col-span-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-surface/60">
            <span>01 · RAW REQUEST</span>
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                hasText ? 'bg-accent-mint' : 'bg-white/25',
              )}
            />
          </div>
          <div className="mt-2 space-y-1.5">
            <div
              className={cn(
                'h-1.5 rounded-full transition-all',
                hasText ? 'w-5/6 bg-surface/65' : 'w-3/4 bg-white/15',
              )}
            />
            <div
              className={cn(
                'h-1.5 rounded-full transition-all',
                hasText ? 'w-full bg-surface/45' : 'w-1/2 bg-white/10',
              )}
            />
            <div
              className={cn(
                'h-1.5 rounded-full transition-all',
                hasText ? 'w-2/3 bg-accent-mint/60' : 'w-1/3 bg-white/10',
              )}
            />
          </div>
        </div>

        {/* Connector */}
        <div className="hidden items-center justify-center font-mono text-xs text-accent-mint/70 sm:col-span-1 sm:flex">
          →
        </div>

        {/* Incoming fragments */}
        <div className="rounded border border-white/15 bg-navy/80 p-3 sm:col-span-3">
          <span className="block font-mono text-[10px] text-surface/60">
            02 · FRAGMENTS
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded border border-accent-mint/35 bg-accent-mint/10 px-1.5 py-0.5 font-mono text-[9px] text-accent-mint">
              Deliverable
            </span>
            <span className="rounded border border-amber-400/35 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[9px] text-amber-300">
              Constraint
            </span>
            <span className="rounded border border-coral/35 bg-coral/10 px-1.5 py-0.5 font-mono text-[9px] text-coral">
              Gap
            </span>
          </div>
        </div>

        {/* Connector */}
        <div className="hidden items-center justify-center font-mono text-xs text-accent-mint/70 sm:col-span-1 sm:flex">
          →
        </div>

        {/* Structured output */}
        <div className="rounded border border-accent-mint/30 bg-navy/80 p-3 sm:col-span-3">
          <span className="block font-mono text-[10px] text-accent-mint">
            03 · CLEAR SCOPE
          </span>
          <p className="mt-1.5 font-mono text-[10px] text-surface/75">
            Verified quotes &amp; open decisions
          </p>
        </div>
      </div>
    </div>
  );
}
