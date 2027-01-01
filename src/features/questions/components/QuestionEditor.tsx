import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { deduplicateOptions } from '../lib/optionUtils';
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
  const [options, setOptions] = useState<string[]>(() =>
    question.options.length > 0 ? [...question.options] : [''],
  );
  const [why, setWhy] = useState(question.why);
  const [scores, setScores] = useState<PriorityScores>(question.scores);

  const totalScore = calculateTotalScore(scores);

  const updateFactor = (key: keyof PriorityScores, value: number) => {
    setScores((prev) => ({
      ...prev,
      [key]: clampScoreFactor(value),
    }));
  };

  const handleOptionChange = (index: number, nextValue: string) => {
    setOptions((prev) =>
      prev.map((opt, idx) => (idx === index ? nextValue : opt)),
    );
  };

  const handleAddOption = () => {
    setOptions((prev) => [...prev, '']);
  };

  const handleRemoveOption = (index: number) => {
    setOptions((prev) => {
      const next = prev.filter((_, idx) => idx !== index);
      return next.length > 0 ? next : [''];
    });
  };

  const handleMoveOption = (index: number, direction: 'up' | 'down') => {
    setOptions((prev) => {
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    onSave({
      text: text.trim(),
      options: deduplicateOptions(options),
      why: why.trim() || question.why,
      scores,
      totalScore,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 space-y-4 border-t border-[#D8D2C8] pt-4"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left column: Question & Why */}
        <div className="space-y-3 lg:col-span-6">
          <div>
            <label
              htmlFor={`q-text-${question.id}`}
              className="block font-mono text-[11px] text-[#647080]"
            >
              Question wording
            </label>
            <input
              id={`q-text-${question.id}`}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1 w-full border border-[#D8D2C8] bg-[#FFFDF8] px-3 py-2 text-sm text-[#24334A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
            />
          </div>

          <div>
            <label
              htmlFor={`q-why-${question.id}`}
              className="block font-mono text-[11px] text-[#647080]"
            >
              Why this matters
            </label>
            <input
              id={`q-why-${question.id}`}
              type="text"
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              className="mt-1 w-full border border-[#D8D2C8] bg-[#FFFDF8] px-3 py-2 text-sm text-[#24334A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
            />
          </div>
        </div>

        {/* Right column: Individual Answer Options */}
        <div className="space-y-2 lg:col-span-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-[#647080]">
              Answer Options
            </span>
            <button
              type="button"
              onClick={handleAddOption}
              className="inline-flex min-h-[32px] items-center gap-1 border border-[#D8D2C8] bg-[#F8F6F0] px-2.5 py-1 font-mono text-[11px] font-medium text-[#087A68] transition-colors hover:border-[#087A68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add option</span>
            </button>
          </div>

          <div className="space-y-2">
            {options.map((opt, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5"
              >
                <label
                  htmlFor={`q-opt-${question.id}-${idx}`}
                  className="w-16 shrink-0 font-mono text-[11px] text-[#647080]"
                >
                  Option {idx + 1}
                </label>
                <input
                  id={`q-opt-${question.id}-${idx}`}
                  type="text"
                  aria-label={`Option ${idx + 1}`}
                  placeholder={`Option ${idx + 1}`}
                  value={opt}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                  className="min-w-0 flex-1 border border-[#D8D2C8] bg-[#FFFDF8] px-3 py-1.5 text-sm text-[#24334A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
                />
                <button
                  type="button"
                  aria-label={`Move option ${idx + 1} up`}
                  disabled={idx === 0}
                  onClick={() => handleMoveOption(idx, 'up')}
                  className="grid h-8 w-8 shrink-0 place-items-center border border-[#D8D2C8] bg-[#F8F6F0] text-[#647080] hover:text-[#24334A] disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Move option ${idx + 1} down`}
                  disabled={idx === options.length - 1}
                  onClick={() => handleMoveOption(idx, 'down')}
                  className="grid h-8 w-8 shrink-0 place-items-center border border-[#D8D2C8] bg-[#F8F6F0] text-[#647080] hover:text-[#24334A] disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Remove option ${idx + 1}`}
                  onClick={() => handleRemoveOption(idx)}
                  className="grid h-8 w-8 shrink-0 place-items-center border border-[#D8D2C8] bg-[#F8F6F0] text-[#647080] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-mono text-[11px] text-[#647080]">
            Priority factors (0–3 each)
          </span>
          <span className="font-mono text-xs font-medium text-[#087A68]">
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
            <label key={key} className="block text-xs text-[#647080]">
              <span className="block font-mono text-[10px]">{label}</span>
              <select
                aria-label={label}
                value={scores[key]}
                onChange={(e) => updateFactor(key, Number(e.target.value))}
                className="mt-1 w-full border border-[#D8D2C8] bg-[#FFFDF8] px-2 py-1.5 font-mono text-xs text-[#24334A]"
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
          className="bg-[#087A68] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#066354]"
        >
          Save question
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="border border-[#D8D2C8] bg-[#F8F6F0] px-4 py-2 text-xs text-[#647080] hover:text-[#24334A]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
