import { ArrowRight, BookOpen, X } from 'lucide-react';

const WORKFLOW_PREVIEW = [
  '01 Paste Request',
  '02 Verify Evidence',
  '03 Living Brief',
  '04 Traceability',
  '05 Five Questions',
  '06 Client Link',
] as const;

interface WelcomeBannerProps {
  onStartTour: () => void;
  onSkip: () => void;
}

export function WelcomeBanner({ onStartTour, onSkip }: WelcomeBannerProps) {
  return (
    <section
      aria-labelledby="welcome-guide-heading"
      className="tb-no-print mb-6 border border-[#D8D2C8] bg-[#F8F6F0] p-5 text-[#24334A] sm:p-6"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-2">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#087A68]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Welcome to TraceBrief</span>
          </div>
          <h2
            id="welcome-guide-heading"
            className="font-display text-2xl font-normal text-[#10192B] sm:text-3xl"
          >
            Turn vague client requests into clear, evidence-backed project
            scopes.
          </h2>
          <p className="text-sm leading-relaxed text-[#647080]">
            Before you begin, take a quick tour to understand how TraceBrief
            works, what each feature does, and how everything connects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onStartTour}
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#10192B] px-4 py-2 text-xs font-medium text-[#F8F6F0] transition-colors hover:bg-[#17243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
          >
            <span>Take the guided tour</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#70D9BA]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#D8D2C8] bg-[#F1EEE6] px-4 py-2 text-xs font-medium text-[#647080] transition-colors hover:border-[#24334A] hover:text-[#24334A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Skip for now</span>
          </button>
        </div>
      </div>

      <ol
        aria-label="TraceBrief workflow overview"
        className="mt-4 grid grid-cols-2 gap-2 border-t border-[#D8D2C8] pt-3.5 font-mono text-[10px] uppercase tracking-wider text-[#647080] sm:grid-cols-3 lg:grid-cols-6"
      >
        {WORKFLOW_PREVIEW.map((item) => (
          <li key={item} className="truncate">
            {item}
          </li>
        ))}
      </ol>
    </section>
  );
}
