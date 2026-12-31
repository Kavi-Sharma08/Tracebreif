import { cn } from '../../../lib/utils';
import type { ClientAnswerEntry, ShareableQuestion } from '../types';

interface ClientProgressVisualProps {
  questions: ReadonlyArray<ShareableQuestion>;
  answers: Record<string, ClientAnswerEntry>;
}

export function ClientProgressVisual({
  questions,
  answers,
}: ClientProgressVisualProps) {
  return (
    <div
      aria-label="Question completion sequence"
      className="mt-4 flex flex-wrap items-center gap-2"
    >
      {questions.map((q, index) => {
        const entry = answers[q.id];
        const isNotSure = entry?.kind === 'not_sure';
        const isAnswered =
          entry && entry.kind !== 'empty' && entry.value.trim().length > 0;

        return (
          <span
            key={q.id}
            className={cn(
              'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px]',
              isNotSure
                ? 'border-amber-600/40 bg-amber-50 text-amber-900'
                : isAnswered
                  ? 'border-teal-700/35 bg-teal-50 text-teal-900'
                  : 'border-border bg-surface text-ink-subtle',
            )}
          >
            <span>Q{index + 1}</span>
            <span>
              {isNotSure ? 'Not sure' : isAnswered ? 'Answered' : 'Open'}
            </span>
          </span>
        );
      })}
    </div>
  );
}
