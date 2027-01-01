import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Plus,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { createId } from '../../../lib/utils';
import { ContextualHelpButton } from '../../guide/ContextualHelpButton';
import type { GuideStepId } from '../../guide/guideSteps';
import type { Project } from '../../../types';
import {
  formatQuestionsForClient,
  sortQuestions,
  splitTopFiveQuestions,
} from '../lib/prioritizeQuestions';
import { calculateTotalScore, clampScoreFactor } from '../lib/scoreQuestions';
import type {
  PrioritizedQuestion,
  PriorityScores,
  QuestionsWorkspaceData,
  ScoreFactor,
} from '../types';
import { OtherQuestions } from './OtherQuestions';
import { PrioritySpectrumVisual } from './PrioritySpectrumVisual';
import { QuestionCard } from './QuestionCard';
import { deduplicateOptions } from '../lib/optionUtils';

interface FiveQuestionsProps {
  project: Project;
  data: QuestionsWorkspaceData;
  isOutdated: boolean;
  onUpdateData: (nextData: QuestionsWorkspaceData) => void;
  onRefreshQuestions: () => void;
  onResetAutomaticRanking: () => void;
  onInspectInReview: (pointId: string) => void;
  onOpenGuideStep?: (stepId: GuideStepId) => void;
}

export function FiveQuestions({
  project,
  data,
  isOutdated,
  onUpdateData,
  onRefreshQuestions,
  onResetAutomaticRanking,
  onInspectInReview,
  onOpenGuideStep,
}: FiveQuestionsProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>(
    'idle',
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newText, setNewText] = useState('');
  const [newWhy, setNewWhy] = useState('');
  const [newOptions, setNewOptions] = useState<string[]>(['']);
  const [newScores, setNewScores] = useState<PriorityScores>({
    effort: 2,
    timeline: 2,
    cost: 1,
    dependency: 1,
  });

  const sorted = sortQuestions(data.questions, data.hasManualOrder);
  const { topFive, otherQuestions } = splitTopFiveQuestions(
    sorted,
    data.hasManualOrder,
  );

  const commitQuestions = (
    nextQuestions: PrioritizedQuestion[],
    hasManualOrder = data.hasManualOrder,
  ) => {
    onUpdateData({
      ...data,
      questions: sortQuestions(nextQuestions, hasManualOrder),
      hasManualOrder,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSaveEdit = (
    id: string,
    updates: {
      text: string;
      options: string[];
      why: string;
      scores: PriorityScores;
      totalScore: number;
    },
  ) => {
    const updated = data.questions.map((q) =>
      q.id === id
        ? {
            ...q,
            text: updates.text,
            options: updates.options,
            why: updates.why,
            scores: updates.scores,
            totalScore: updates.totalScore,
            isEdited: true,
          }
        : q,
    );
    commitQuestions(updated, data.hasManualOrder);
  };

  const handleMove = (id: string, direction: 'up' | 'down') => {
    const idx = sorted.findIndex((q) => q.id === id);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;

    const reordered = [...sorted];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);

    const withOrder = reordered.map((q, i) => ({ ...q, manualOrder: i }));
    commitQuestions(withOrder, true);
  };

  const handleRemove = (id: string) => {
    commitQuestions(
      data.questions.filter((q) => q.id !== id),
      data.hasManualOrder,
    );
  };

  const handleAddCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;

    const options = deduplicateOptions(newOptions);
    const totalScore = calculateTotalScore(newScores);

    const custom: PrioritizedQuestion = {
      id: createId('q_custom'),
      decision: 'Developer custom question',
      text: newText.trim(),
      options: options.length > 0 ? options : ['Yes', 'No', 'Not sure yet'],
      why: newWhy.trim() || 'Added manually by developer for client clarification.',
      status: 'Custom',
      category: 'Custom',
      scores: newScores,
      totalScore,
      rationale: 'Manually scored by developer.',
      isEdited: false,
      origin: 'custom',
      manualOrder: data.hasManualOrder ? sorted.length : undefined,
    };

    commitQuestions([...data.questions, custom], data.hasManualOrder);
    setNewText('');
    setNewWhy('');
    setNewOptions(['']);
    setShowAddForm(false);
  };

  const handleCopyQuestions = async () => {
    const markdown = formatQuestionsForClient(
      topFive,
      otherQuestions,
      project.projectType,
    );
    try {
      if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== 'function'
      ) {
        setCopyStatus('error');
        return;
      }
      await navigator.clipboard.writeText(markdown);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2500);
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#D8D2C8] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0f766e]">
            Decision Queue
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-normal text-[#172338] sm:text-4xl">
            Five Questions
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#647080]">
            Ranked by Effort, Timeline, Cost, and Dependency impact (E+T+C+D,
            max 12) so you ask the five most important questions first.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenGuideStep && (
            <ContextualHelpButton
              stepId="five-questions"
              onOpenGuideStep={onOpenGuideStep}
            />
          )}
          {data.hasManualOrder && (
            <button
              type="button"
              onClick={onResetAutomaticRanking}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset auto rank
            </button>
          )}

          <button
            type="button"
            onClick={onRefreshQuestions}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh questions
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md border border-accent bg-surface-elevated px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add question
          </button>

          <button
            type="button"
            onClick={handleCopyQuestions}
            className="inline-flex items-center gap-1.5 rounded-md bg-midnight px-3.5 py-1.5 text-xs font-medium text-surface hover:bg-navy"
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent-mint" aria-hidden="true" />
                Copied questions
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy questions
              </>
            )}
          </button>
        </div>
      </div>

      {copyStatus === 'error' && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <span>Unable to copy questions to clipboard. Please copy manually.</span>
        </div>
      )}

      {isOutdated && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              Review decisions changed. Refresh questions to sync unresolved
              items while keeping your manual edits.
            </span>
          </div>
          <button
            type="button"
            onClick={onRefreshQuestions}
            className="font-mono text-xs font-medium text-amber-900 underline underline-offset-4"
          >
            Sync now
          </button>
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddCustomQuestion}
          className="space-y-3 rounded-lg border border-accent/40 bg-surface-elevated p-5"
        >
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Add Custom Question
          </p>
          <div>
            <label
              htmlFor="custom-q-text"
              className="block font-mono text-[11px] text-ink-muted"
            >
              Question text
            </label>
            <input
              id="custom-q-text"
              type="text"
              required
              placeholder="e.g. Do you already own a domain name?"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink"
            />
          </div>
          <div>
            <label
              htmlFor="custom-q-why"
              className="block font-mono text-[11px] text-ink-muted"
            >
              Why it matters
            </label>
            <input
              id="custom-q-why"
              type="text"
              placeholder="Short explanation for why this decision affects scope"
              value={newWhy}
              onChange={(e) => setNewWhy(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-ink-muted">
                Answer options
              </span>
              <button
                type="button"
                onClick={() => setNewOptions((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 font-mono text-[11px] text-accent hover:border-accent"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Add option
              </button>
            </div>
            {newOptions.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-16 shrink-0 font-mono text-[11px] text-ink-muted">
                  Option {idx + 1}
                </span>
                <input
                  type="text"
                  aria-label={`Custom option ${idx + 1}`}
                  placeholder={`Option ${idx + 1}`}
                  value={opt}
                  onChange={(e) =>
                    setNewOptions((prev) =>
                      prev.map((v, i) => (i === idx ? e.target.value : v)),
                    )
                  }
                  className="min-w-0 flex-1 rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink"
                />
                <button
                  type="button"
                  aria-label={`Remove custom option ${idx + 1}`}
                  onClick={() =>
                    setNewOptions((prev) => {
                      const next = prev.filter((_, i) => i !== idx);
                      return next.length > 0 ? next : [''];
                    })
                  }
                  className="grid h-8 w-8 shrink-0 place-items-center rounded border border-border text-ink-muted hover:border-rose-300 hover:text-rose-900"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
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
                  value={newScores[key]}
                  onChange={(e) =>
                    setNewScores((prev) => ({
                      ...prev,
                      [key]: clampScoreFactor(Number(e.target.value)) as ScoreFactor,
                    }))
                  }
                  className="mt-1 w-full rounded border border-border bg-surface px-2 py-1 font-mono text-xs text-ink"
                >
                  {[0, 1, 2, 3].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded border border-border px-3 py-1.5 text-xs text-ink-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-accent px-4 py-1.5 text-xs font-medium text-white"
            >
              Save question
            </button>
          </div>
        </form>
      )}

      {/* Top 5 */}
      <PrioritySpectrumVisual
        topFive={topFive}
        otherCount={otherQuestions.length}
      />

      <section aria-label="Top five prioritized questions" className="space-y-3">
        {topFive.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface-elevated p-8 text-center text-sm text-ink-muted">
            No unresolved decisions remain. All requirements are confirmed or
            excluded.
          </div>
        ) : (
          topFive.map((q, index) => (
            <QuestionCard
              key={q.id}
              question={q}
              rank={index + 1}
              isFirst={index === 0}
              isLast={index === topFive.length - 1 && otherQuestions.length === 0}
              onSaveEdit={handleSaveEdit}
              onMove={handleMove}
              onRemove={handleRemove}
              onInspectInReview={onInspectInReview}
            />
          ))
        )}
      </section>

      <OtherQuestions
        questions={otherQuestions}
        startRank={topFive.length + 1}
        onSaveEdit={handleSaveEdit}
        onMove={handleMove}
        onRemove={handleRemove}
        onInspectInReview={onInspectInReview}
      />
    </div>
  );
}
