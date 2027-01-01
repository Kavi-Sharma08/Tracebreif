import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Edit3,
  Eye,
  Link2,
  Plus,
  X,
} from 'lucide-react';
import { cn, createId } from '../../../lib/utils';
import { deduplicateOptions } from '../../questions/lib/optionUtils';
import type { PrioritizedQuestion } from '../../questions/types';
import { buildShareUrl, encodeQuestionSet } from '../lib/questionSetCodec';
import {
  QUESTION_SET_SCHEMA_VERSION,
  type StoredQuestionSetQuestion,
  type StoredQuestionSetRecord,
} from '../types';

interface ShareQuestionsProps {
  projectTitle: string;
  availableQuestions: PrioritizedQuestion[];
  latestQuestionSet: StoredQuestionSetRecord | null;
  onCreateQuestionSet: (record: StoredQuestionSetRecord) => void;
}

export function ShareQuestions({
  projectTitle,
  availableQuestions,
  latestQuestionSet,
  onCreateQuestionSet,
}: ShareQuestionsProps) {
  const defaultSelectedIds = availableQuestions.slice(0, 5).map((q) => q.id);

  const [selectedIds, setSelectedIds] = useState<string[]>(defaultSelectedIds);
  const [draftEdits, setDraftEdits] = useState<
    Record<string, { text: string; options: string[] }>
  >({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWording, setEditWording] = useState('');
  const [editOptions, setEditOptions] = useState<string[]>(['']);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>(
    'idle',
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    if (error) setError(null);
  };

  const getQuestionDraft = (q: PrioritizedQuestion) => {
    return draftEdits[q.id] ?? { text: q.text, options: q.options };
  };

  const handleSaveDraft = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editWording.trim()) return;
    setDraftEdits((prev) => ({
      ...prev,
      [id]: {
        text: editWording.trim(),
        options: deduplicateOptions(editOptions),
      },
    }));
    setEditingId(null);
  };

  const selectedQuestions = availableQuestions.filter((q) =>
    selectedIds.includes(q.id),
  );

  const handleGenerateLink = () => {
    if (selectedQuestions.length === 0) {
      setError('Select at least one question before generating a shareable link.');
      return;
    }

    const setId = createId('qset');
    const storedQuestions: StoredQuestionSetQuestion[] = selectedQuestions.map(
      (q) => {
        const draft = getQuestionDraft(q);
        return {
          id: q.id,
          text: draft.text,
          options: draft.options,
          category: q.category,
          sourcePointId: q.sourcePointId,
          decision: q.decision,
        };
      },
    );

    const encoded = encodeQuestionSet({
      v: QUESTION_SET_SCHEMA_VERSION,
      setId,
      projectTitle: projectTitle.trim() || 'Project Clarification',
      questions: storedQuestions.map(({ id, text, options, category }) => ({
        id,
        text,
        options,
        category,
      })),
    });

    if (!encoded.ok) {
      setError(encoded.error);
      return;
    }

    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'http://localhost:5173';
    const shareUrl = buildShareUrl(origin, encoded.encoded);

    setError(null);
    onCreateQuestionSet({
      setId,
      projectTitle: projectTitle.trim() || 'Project Clarification',
      questions: storedQuestions,
      shareUrl,
      createdAt: new Date().toISOString(),
    });
  };

  const handleCopyUrl = async () => {
    if (!latestQuestionSet) return;
    try {
      if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== 'function'
      ) {
        setCopyStatus('error');
        return;
      }
      await navigator.clipboard.writeText(latestQuestionSet.shareUrl);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2500);
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <section
      aria-labelledby="share-questions-heading"
      className="rounded-lg border border-border bg-surface-elevated p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            Step 1 · Share Questions
          </p>
          <h2
            id="share-questions-heading"
            className="mt-1 font-display text-2xl font-normal text-ink"
          >
            Select questions for the client
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Defaults to your top five questions. Internal scores, notes, and the
            full original request are never included in the link.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          {showPreview ? 'Hide preview' : 'Preview client view'}
        </button>
      </div>

      {availableQuestions.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          No unresolved questions available to share.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {availableQuestions.map((q) => {
            const isSelected = selectedIds.includes(q.id);
            const draft = getQuestionDraft(q);
            const isEditing = editingId === q.id;

            return (
              <li key={q.id} className="py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <label className="flex flex-1 cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(q.id)}
                      className="mt-1 h-4 w-4 accent-teal-700"
                    />
                    <div>
                      <span className="text-sm font-medium text-ink">
                        {draft.text}
                      </span>
                      <span className="mt-1 block font-mono text-[11px] text-ink-subtle">
                        {draft.options.length > 0
                          ? `Options: ${draft.options.join(' · ')}`
                          : 'Open text answer'}
                      </span>
                    </div>
                  </label>

                  <button
                    type="button"
                    aria-label={`Edit share wording for ${q.text}`}
                    onClick={() => {
                      setEditingId(isEditing ? null : q.id);
                      setEditWording(draft.text);
                      setEditOptions(
                        draft.options.length > 0 ? [...draft.options] : [''],
                      );
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink"
                  >
                    <Edit3 className="h-3 w-3" aria-hidden="true" />
                    Edit
                  </button>
                </div>

                {isEditing && (
                  <form
                    onSubmit={(e) => handleSaveDraft(e, q.id)}
                    className="mt-3 space-y-2 rounded border border-border bg-surface p-3"
                  >
                    <input
                      type="text"
                      aria-label="Share question wording"
                      value={editWording}
                      onChange={(e) => setEditWording(e.target.value)}
                      className="w-full rounded border border-border bg-surface-elevated px-3 py-1.5 text-sm text-ink"
                    />
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-ink-muted">
                          Answer Options
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditOptions((prev) => [...prev, ''])}
                          className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 font-mono text-[11px] text-accent hover:border-accent"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          Add option
                        </button>
                      </div>
                      {editOptions.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            aria-label={`Share option ${idx + 1}`}
                            placeholder={`Option ${idx + 1}`}
                            value={opt}
                            onChange={(e) =>
                              setEditOptions((prev) =>
                                prev.map((v, i) =>
                                  i === idx ? e.target.value : v,
                                ),
                              )
                            }
                            className="min-w-0 flex-1 rounded border border-border bg-surface-elevated px-3 py-1.5 text-xs text-ink"
                          />
                          <button
                            type="button"
                            aria-label={`Remove share option ${idx + 1}`}
                            onClick={() =>
                              setEditOptions((prev) => {
                                const next = prev.filter((_, i) => i !== idx);
                                return next.length > 0 ? next : [''];
                              })
                            }
                            className="grid h-7 w-7 shrink-0 place-items-center rounded border border-border text-ink-muted hover:border-rose-300 hover:text-rose-900"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="rounded bg-accent px-3 py-1 text-xs font-medium text-white"
                      >
                        Save wording
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded border border-border px-3 py-1 text-xs text-ink-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {showPreview && selectedQuestions.length > 0 && (
        <div className="mt-4 rounded-md border border-dashed border-border bg-surface p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Client-Facing Preview ({selectedQuestions.length} questions)
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-ink">
            {selectedQuestions.map((q) => (
              <li key={q.id}>{getQuestionDraft(q).text}</li>
            ))}
          </ol>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleGenerateLink}
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent/90"
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          Generate shareable link
        </button>
      </div>

      {latestQuestionSet && (
        <div className="mt-5 rounded-md border border-teal-700/30 bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-accent">
              Question Set ID: {latestQuestionSet.setId}
            </span>
            <span className="font-mono text-[11px] text-ink-subtle">
              {latestQuestionSet.questions.length} questions encoded
            </span>
          </div>

          <input
            type="text"
            readOnly
            aria-label="Shareable client link"
            value={latestQuestionSet.shareUrl}
            className="mt-2.5 w-full rounded border border-border bg-surface-elevated px-3 py-2 font-mono text-xs text-ink"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              className={cn(
                'inline-flex items-center gap-1.5 rounded bg-midnight px-3.5 py-1.5 text-xs font-medium text-surface hover:bg-navy',
              )}
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-accent-mint" aria-hidden="true" />
                  Copied link
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy link
                </>
              )}
            </button>
            {copyStatus === 'error' && (
              <span className="text-xs text-rose-800">
                Could not copy automatically — copy the URL above manually.
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
