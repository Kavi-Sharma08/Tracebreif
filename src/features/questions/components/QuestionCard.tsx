import { useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight, Edit3, Trash2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { PrioritizedQuestion, PriorityScores } from '../types';
import { PriorityScore } from './PriorityScore';
import { QuestionEditor } from './QuestionEditor';

interface QuestionCardProps {
  question: PrioritizedQuestion;
  rank: number;
  isFirst: boolean;
  isLast: boolean;
  onSaveEdit: (
    id: string,
    updates: {
      text: string;
      options: string[];
      why: string;
      scores: PriorityScores;
      totalScore: number;
    },
  ) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onRemove: (id: string) => void;
  onInspectInReview?: (pointId: string) => void;
}

export function QuestionCard({
  question,
  rank,
  isFirst,
  isLast,
  onSaveEdit,
  onMove,
  onRemove,
  onInspectInReview,
}: QuestionCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article className="rounded-lg border border-border bg-surface-elevated p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded bg-midnight font-mono text-xs font-medium text-surface">
            {rank}
          </span>

          <span className="rounded border border-border bg-surface-muted px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            {question.category}
          </span>

          <span
            className={cn(
              'rounded border px-2 py-0.5 font-mono text-[11px]',
              question.status === 'Unclear'
                ? 'border-amber-700/25 bg-amber-50 text-amber-900'
                : question.status === 'Missing'
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-sky-700/25 bg-sky-50 text-sky-900',
            )}
          >
            {question.status}
          </span>

          {question.isEdited && (
            <span className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
              Edited
            </span>
          )}
        </div>

        <PriorityScore
          scores={question.scores}
          totalScore={question.totalScore}
        />
      </div>

      <h3 className="mt-3 font-display text-xl font-normal text-ink sm:text-2xl">
        {question.text}
      </h3>

      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
        {question.why}
      </p>

      <p className="mt-1 font-mono text-[11px] text-ink-subtle">
        Source decision: {question.decision} · {question.rationale}
      </p>

      {question.options.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {question.options.map((opt) => (
            <span
              key={opt}
              className="rounded border border-border bg-surface px-2.5 py-1 text-xs text-ink-muted"
            >
              {opt}
            </span>
          ))}
        </div>
      )}

      {isEditing ? (
        <QuestionEditor
          question={question}
          onSave={(updates) => {
            onSaveEdit(question.id, updates);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-label={`Move up ${question.text}`}
              disabled={isFirst}
              onClick={() => onMove(question.id, 'up')}
              className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
              Up
            </button>
            <button
              type="button"
              aria-label={`Move down ${question.text}`}
              disabled={isLast}
              onClick={() => onMove(question.id, 'down')}
              className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
              Down
            </button>

            {question.sourcePointId && onInspectInReview && (
              <button
                type="button"
                onClick={() => onInspectInReview(question.sourcePointId!)}
                className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 font-mono text-xs text-accent hover:bg-surface-muted"
              >
                Inspect source
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={`Edit ${question.text}`}
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <Edit3 className="h-3 w-3" aria-hidden="true" />
              Edit
            </button>
            <button
              type="button"
              aria-label={`Remove ${question.text}`}
              onClick={() => onRemove(question.id)}
              className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs text-ink-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-900"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
