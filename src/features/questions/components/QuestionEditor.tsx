import { useState } from 'react';
import { calculateTotalScore, clampScoreFactor } from '../lib/scoreQuestions';
import type { PrioritizedQuestion, PriorityScores, ScoreFactor } from '../types';

interface QuestionEditorProps {
  question: PrioritizedQuestion;
  onSave: (updates: {
    text: string;
    options: string[];
    why: string;
    scores: PriorityScores;
    totalScore: number;
  }) => void;
  onCancel: () => void;
}

const SCORE_LEVELS: ReadonlyArray<ScoreFactor> = [0, 1, 2, 3];

export function QuestionEditor({
  question,
  onSave,
  onCancel,
}: QuestionEditorProps) {
  const [text, setText] = useState(question.text);
  const [optionsText, setOptionsText] = useState(question.options.join('\n'));
  const [why, setWhy] = useState(question.why);
  const [scores, setScores] = useState<PriorityScores>(question.scores);

  const totalScore = calculateTotalScore(scores);

  const updateFactor = (key: keyof PriorityScores, value: number) => {
    setScores((prev) => ({
      ...prev,
      [key]: clampScoreFactor(value),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const options = optionsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    onSave({
      text: text.trim(),
      options,
      why: why.trim() || question.why,
      scores,
      totalScore,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-3 border-t border-border pt-3">
      <div>
        <label
          htmlFor={`q-text-${question.id}`}
          className="block font-mono text-[11px] text-ink-muted"
        >
          Question wording
        </label>
        <input
          id={`q-text-${question.id}`}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
        />
      </div>

      <div>
        <label
          htmlFor={`q-why-${question.id}`}
          className="block font-mono text-[11px] text-ink-muted"
        >
          Why this matters
        </label>
        <input
          id={`q-why-${question.id}`}
          type="text"
          value={why}
          onChange={(e) => setWhy(e.target.value)}
          className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
        />
      </div>

      <div>
        <label
          htmlFor={`q-options-${question.id}`}
          className="block font-mono text-[11px] text-ink-muted"
        >
          Client answer options (one per line)
        </label>
        <textarea
          id={`q-options-${question.id}`}
          rows={3}
          value={optionsText}
          onChange={(e) => setOptionsText(e.target.value)}
          className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-mono text-[11px] text-ink-muted">
            Priority factors (0–3 each)
          </span>
          <span className="font-mono text-xs font-medium text-accent">
            Total: {totalScore} / 12
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              ['effort', 'Effort (E)'],
              ['timeline', 'Timeline (T)'],
              ['cost', 'Cost (C)'],
              ['dependency', 'Dependency (D)'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block text-xs text-ink-muted">
              <span className="block font-mono text-[10px]">{label}</span>
              <select
                aria-label={label}
                value={scores[key]}
                onChange={(e) => updateFactor(key, Number(e.target.value))}
                className="mt-1 w-full rounded border border-border bg-surface px-2 py-1 font-mono text-xs text-ink"
              >
                {SCORE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent/90"
        >
          Save question
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-border px-3 py-1.5 text-xs text-ink-muted hover:bg-surface-muted"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
