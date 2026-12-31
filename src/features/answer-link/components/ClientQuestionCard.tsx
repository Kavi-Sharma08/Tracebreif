import { cn } from '../../../lib/utils';
import type { ClientAnswerEntry, ShareableQuestion } from '../types';

interface ClientQuestionCardProps {
  index: number;
  question: ShareableQuestion;
  answer: ClientAnswerEntry;
  onChange: (next: ClientAnswerEntry) => void;
}

export function ClientQuestionCard({
  index,
  question,
  answer,
  onChange,
}: ClientQuestionCardProps) {
  const groupName = `client-question-${question.id}`;

  return (
    <fieldset className="rounded-lg border border-border bg-surface-elevated p-5 sm:p-6">
      <legend className="sr-only">{question.text}</legend>

      <div className="flex items-center gap-2.5">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-midnight font-mono text-xs font-medium text-surface">
          {index + 1}
        </span>
        {question.category && (
          <span className="rounded border border-border bg-surface-muted px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            {question.category}
          </span>
        )}
      </div>

      <h2 className="mt-3 font-display text-xl font-normal text-ink sm:text-2xl">
        {question.text}
      </h2>

      <div className="mt-4 space-y-2">
        {question.options.map((option) => {
          const isChecked =
            answer.kind === 'option' && answer.value === option;
          return (
            <label
              key={option}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-sm transition-colors',
                isChecked
                  ? 'border-accent bg-teal-50/60 text-ink'
                  : 'border-border bg-surface text-ink hover:border-ink-subtle/40',
              )}
            >
              <input
                type="radio"
                name={groupName}
                checked={isChecked}
                onChange={() => onChange({ kind: 'option', value: option })}
                className="h-4 w-4 accent-teal-700"
              />
              <span>{option}</span>
            </label>
          );
        })}

        {/* Custom answer choice */}
        <div
          className={cn(
            'rounded-md border px-3.5 py-2.5 transition-colors',
            answer.kind === 'custom'
              ? 'border-accent bg-teal-50/60'
              : 'border-border bg-surface',
          )}
        >
          <label className="flex cursor-pointer items-center gap-3 text-sm text-ink">
            <input
              type="radio"
              name={groupName}
              checked={answer.kind === 'custom'}
              onChange={() =>
                onChange({
                  kind: 'custom',
                  value: answer.kind === 'custom' ? answer.value : '',
                })
              }
              className="h-4 w-4 accent-teal-700"
            />
            <span>Other / custom answer</span>
          </label>
          {answer.kind === 'custom' && (
            <input
              type="text"
              aria-label={`Custom answer for ${question.text}`}
              placeholder="Write your answer here..."
              value={answer.value}
              onChange={(e) =>
                onChange({ kind: 'custom', value: e.target.value })
              }
              className="mt-2.5 w-full rounded border border-border bg-surface-elevated px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
            />
          )}
        </div>

        {/* Not sure yet choice */}
        <label
          className={cn(
            'flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-sm transition-colors',
            answer.kind === 'not_sure'
              ? 'border-amber-600/50 bg-amber-50/60 text-ink'
              : 'border-border bg-surface text-ink-muted hover:border-ink-subtle/40',
          )}
        >
          <input
            type="radio"
            name={groupName}
            checked={answer.kind === 'not_sure'}
            onChange={() =>
              onChange({ kind: 'not_sure', value: 'Not sure yet' })
            }
            className="h-4 w-4 accent-amber-700"
          />
          <span>Not sure yet</span>
        </label>
      </div>
    </fieldset>
  );
}
