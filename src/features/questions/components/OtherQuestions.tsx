import type { PrioritizedQuestion, PriorityScores } from '../types';
import { QuestionCard } from './QuestionCard';

interface OtherQuestionsProps {
  questions: PrioritizedQuestion[];
  startRank: number;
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
  onInspectInReview: (pointId: string) => void;
}

export function OtherQuestions({
  questions,
  startRank,
  onSaveEdit,
  onMove,
  onRemove,
  onInspectInReview,
}: OtherQuestionsProps) {
  if (questions.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="other-questions-heading"
      className="space-y-3 rounded-lg border border-dashed border-border bg-surface-muted/40 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="other-questions-heading"
            className="font-display text-2xl font-normal text-ink"
          >
            Other questions to consider
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Lower-priority unresolved decisions kept accessible so nothing is
            silently dropped.
          </p>
        </div>
        <span className="rounded-full border border-border bg-surface-elevated px-3 py-1 font-mono text-xs text-ink-muted">
          {questions.length} remaining
        </span>
      </div>

      <div className="space-y-3 pt-2">
        {questions.map((q, index) => (
          <QuestionCard
            key={q.id}
            question={q}
            rank={startRank + index}
            isFirst={false}
            isLast={index === questions.length - 1}
            onSaveEdit={onSaveEdit}
            onMove={onMove}
            onRemove={onRemove}
            onInspectInReview={onInspectInReview}
          />
        ))}
      </div>
    </section>
  );
}
