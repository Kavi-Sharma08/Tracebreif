import { cn } from '../../../lib/utils';
import type { PriorityScores } from '../types';

interface PriorityScoreProps {
  scores: PriorityScores;
  totalScore: number;
}

export function PriorityScore({ scores, totalScore }: PriorityScoreProps) {
  const tone =
    totalScore >= 9
      ? 'border-rose-300 bg-rose-50 text-rose-900'
      : totalScore >= 6
        ? 'border-amber-700/25 bg-amber-50 text-amber-900'
        : 'border-border bg-surface-muted text-ink-muted';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={cn(
          'rounded border px-2 py-0.5 font-mono text-xs font-medium',
          tone,
        )}
      >
        Score {totalScore} / 12
      </span>

      <span className="font-mono text-[11px] text-ink-subtle">
        E:{scores.effort} · T:{scores.timeline} · C:{scores.cost} · D:
        {scores.dependency}
      </span>
    </div>
  );
}
