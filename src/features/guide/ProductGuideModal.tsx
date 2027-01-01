import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { GuideVisualDemo } from './GuideVisualDemo';
import { GUIDE_STEPS, type GuideStepId } from './guideSteps';

interface ProductGuideModalProps {
  isOpen: boolean;
  activeStepId: GuideStepId;
  onSelectStep: (stepId: GuideStepId) => void;
  onFinish: () => void;
  onSkip: () => void;
  onClose: () => void;
}

export function ProductGuideModal({
  isOpen,
  activeStepId,
  onSelectStep,
  onFinish,
  onSkip,
  onClose,
}: ProductGuideModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const currentIndex = Math.max(
    0,
    GUIDE_STEPS.findIndex((s) => s.id === activeStepId),
  );
  const step = GUIDE_STEPS[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === GUIDE_STEPS.length - 1;

  useEffect(() => {
    if (!isOpen) return;
    const previousActive = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousActive?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10192B]/70 p-3 sm:p-6"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-guide-title"
        className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden border border-[#D8D2C8] bg-[#F7F4EC] text-[#24334A] shadow-xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#D8D2C8] bg-[#10192B] px-4 py-3.5 text-[#F8F6F0] sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#70D9BA]">
              TraceBrief Product Guide
            </span>
            <span className="font-mono text-[11px] text-[#9AA8BC]">
              Step {currentIndex + 1} of {GUIDE_STEPS.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSkip}
              className="min-h-[36px] px-2.5 font-mono text-xs text-[#9AA8BC] transition-colors hover:text-[#F8F6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70D9BA]"
            >
              Skip tour
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Exit product guide"
              onClick={onClose}
              className="grid min-h-[36px] min-w-[36px] place-items-center border border-white/15 text-[#F8F6F0] transition-colors hover:border-[#70D9BA] hover:text-[#70D9BA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70D9BA]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Screen-reader step announcement */}
        <div className="sr-only" aria-live="polite">
          Step {step.number} of {GUIDE_STEPS.length}: {step.title}
        </div>

        {/* Body: 3-column desktop / stacked mobile */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left: Step Navigation */}
          <nav
            aria-label="Guide steps"
            className="border-b border-[#D8D2C8] bg-[#EEEBE2]/70 p-3 lg:col-span-3 lg:border-b-0 lg:border-r lg:p-4"
          >
            <ol className="flex gap-1.5 overflow-x-auto lg:flex-col lg:gap-1">
              {GUIDE_STEPS.map((item) => {
                const isActive = item.id === step.id;
                return (
                  <li key={item.id} className="shrink-0">
                    <button
                      type="button"
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() => onSelectStep(item.id)}
                      className={cn(
                        'flex w-full items-center gap-2.5 border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]',
                        isActive
                          ? 'border-[#10192B] bg-[#10192B] text-[#F8F6F0]'
                          : 'border-transparent bg-transparent text-[#647080] hover:bg-[#F7F4EC] hover:text-[#24334A]',
                      )}
                    >
                      <span
                        className={cn(
                          'font-mono text-[11px]',
                          isActive ? 'text-[#70D9BA]' : 'text-[#087A68]',
                        )}
                      >
                        {item.number}
                      </span>
                      <span className="whitespace-nowrap font-medium lg:whitespace-normal">
                        {item.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Center: Main Explanation & Visual Example */}
          <div className="space-y-5 p-5 sm:p-6 lg:col-span-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#087A68]">
                {step.number} · {step.subtitle}
              </p>
              <h2
                id="product-guide-title"
                className="mt-1.5 font-display text-2xl font-normal text-[#10192B] sm:text-3xl"
              >
                {step.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#24334A]">
                {step.summary}
              </p>
            </div>

            <ul className="space-y-2 border-t border-[#D8D2C8] pt-4 text-sm leading-relaxed text-[#647080]">
              {step.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#087A68]"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <GuideVisualDemo stepId={step.id} />
          </div>

          {/* Right: Progress & Key Takeaway */}
          <aside className="flex flex-col justify-between gap-4 border-t border-[#D8D2C8] bg-[#F8F6F0] p-5 lg:col-span-3 lg:border-l lg:border-t-0">
            <div className="space-y-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#647080]">
                  Tour Progress
                </p>
                <div className="mt-2 h-1.5 w-full bg-[#D8D2C8]">
                  <div
                    className="h-full bg-[#087A68] transition-all duration-200 motion-reduce:transition-none"
                    style={{
                      width: `${Math.round(((currentIndex + 1) / GUIDE_STEPS.length) * 100)}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-[#24334A]">
                  {currentIndex + 1} / {GUIDE_STEPS.length} completed
                </p>
              </div>

              <div className="border-t border-[#D8D2C8] pt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#087A68]">
                  Core Principle
                </p>
                <p className="mt-1.5 font-display text-lg italic leading-snug text-[#10192B]">
                  &ldquo;{step.keyTakeaway}&rdquo;
                </p>
              </div>

              <div className="border-t border-[#D8D2C8] pt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#647080]">
                  Where in TraceBrief
                </p>
                <p className="mt-1 font-mono text-xs font-medium text-[#24334A]">
                  {step.relatedTabLabel}
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer: Previous / Next / Start using TraceBrief */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D8D2C8] bg-[#F8F6F0] px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onSelectStep(GUIDE_STEPS[currentIndex - 1].id)}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#D8D2C8] bg-[#F7F4EC] px-4 py-2 text-xs font-medium text-[#24334A] transition-colors hover:border-[#24334A] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={onFinish}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#087A68] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#066354] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10192B]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Start using TraceBrief</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectStep(GUIDE_STEPS[currentIndex + 1].id)}
              className="inline-flex min-h-[44px] items-center gap-1.5 bg-[#10192B] px-5 py-2 text-xs font-medium text-[#F8F6F0] transition-colors hover:bg-[#17243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#70D9BA]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
