import { useState } from 'react';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  HelpCircle,
  Import,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { Project } from '../../../types';
import {
  applyApprovedProposals,
  buildAnswerProposals,
} from '../lib/applyClientAnswers';
import { decodeReplyCode } from '../lib/replyCodeCodec';
import type {
  AnswerReviewProposal,
  ImportedReplyRecord,
  ProposalResolution,
  StoredQuestionSetRecord,
} from '../types';

interface ImportClientAnswersProps {
  project: Project;
  questionSets: StoredQuestionSetRecord[];
  importedReplies: ImportedReplyRecord[];
  onApplyApproved: (
    nextProject: Project,
    record: ImportedReplyRecord,
  ) => void;
}

export function ImportClientAnswers({
  project,
  questionSets,
  importedReplies,
  onApplyApproved,
}: ImportClientAnswersProps) {
  const [selectedSetId, setSelectedSetId] = useState<string>(
    () => questionSets[0]?.setId ?? '',
  );
  const [rawCode, setRawCode] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [proposals, setProposals] = useState<AnswerReviewProposal[] | null>(
    null,
  );
  const [appliedMessage, setAppliedMessage] = useState<string | null>(null);

  const activeSet =
    questionSets.find((s) => s.setId === selectedSetId) ?? questionSets[0];

  const handleDecode = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedMessage(null);

    if (!activeSet) {
      setImportError(
        'Generate a shareable question set first before importing a reply code.',
      );
      return;
    }

    const decoded = decodeReplyCode(rawCode, {
      setId: activeSet.setId,
      questions: activeSet.questions,
    });

    if (!decoded.ok) {
      setImportError(decoded.error);
      setProposals(null);
      setDuplicateWarning(null);
      return;
    }

    const trimmedCode = rawCode.trim();
    const prior = importedReplies.find((r) => r.code === trimmedCode);
    if (prior) {
      setDuplicateWarning(
        `This reply code was already imported on ${new Date(prior.importedAt).toLocaleString()} (${prior.appliedCount} change(s) applied).`,
      );
    } else {
      setDuplicateWarning(null);
    }

    setImportError(null);
    setProposals(buildAnswerProposals(activeSet, decoded.payload, project));
  };

  const setProposalResolution = (
    questionId: string,
    resolution: ProposalResolution,
  ) => {
    setProposals((prev) =>
      prev
        ? prev.map((p) =>
            p.questionId === questionId ? { ...p, resolution } : p,
          )
        : null,
    );
  };

  const handleApply = () => {
    if (!proposals || !activeSet) return;
    const { nextProject, appliedCount } = applyApprovedProposals(
      project,
      proposals,
    );

    onApplyApproved(nextProject, {
      code: rawCode.trim(),
      setId: activeSet.setId,
      importedAt: new Date().toISOString(),
      appliedCount,
    });

    setAppliedMessage(
      appliedCount > 0
        ? `Applied ${appliedCount} approved client ${appliedCount === 1 ? 'answer' : 'answers'} to the project.`
        : 'No answers were approved; project requirements remain unchanged.',
    );
    setProposals(null);
    setRawCode('');
  };

  const approvedCount =
    proposals?.filter((p) => p.resolution === 'approved' && p.canApply).length ??
    0;

  return (
    <section
      aria-labelledby="import-answers-heading"
      className="rounded-lg border border-border bg-surface-elevated p-5 sm:p-6"
    >
      <div className="border-b border-border pb-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
          Step 2 · Import Reply Code
        </p>
        <h2
          id="import-answers-heading"
          className="mt-1 font-display text-2xl font-normal text-ink"
        >
          Review &amp; approve client answers
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Paste the reply code returned by your client. Importing previews
          proposed updates without changing scope until you approve them.
        </p>
      </div>

      {questionSets.length > 0 && (
        <div className="mt-4">
          <label
            htmlFor="expected-question-set"
            className="block font-mono text-[11px] text-ink-muted"
          >
            Expected Question Set
          </label>
          <select
            id="expected-question-set"
            value={activeSet?.setId ?? ''}
            onChange={(e) => setSelectedSetId(e.target.value)}
            className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 font-mono text-xs text-ink"
          >
            {questionSets.map((set) => (
              <option key={set.setId} value={set.setId}>
                {set.setId} — {set.projectTitle} ({set.questions.length} questions)
              </option>
            ))}
          </select>
        </div>
      )}

      <form onSubmit={handleDecode} className="mt-4 space-y-3">
        <div>
          <label
            htmlFor="client-reply-code-input"
            className="block font-mono text-[11px] text-ink-muted"
          >
            Client reply code
          </label>
          <textarea
            id="client-reply-code-input"
            rows={3}
            placeholder="Paste TB1:... reply code here"
            value={rawCode}
            onChange={(e) => {
              setRawCode(e.target.value);
              if (importError) setImportError(null);
            }}
            className="mt-1 w-full rounded-md border border-border bg-surface p-3 font-mono text-xs text-ink"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-md bg-midnight px-4 py-2 text-xs font-medium text-surface hover:bg-navy"
        >
          <Import className="h-3.5 w-3.5" aria-hidden="true" />
          Preview client answers
        </button>
      </form>

      {importError && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <span>{importError}</span>
        </div>
      )}

      {duplicateWarning && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded border border-amber-300 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{duplicateWarning}</span>
        </div>
      )}

      {appliedMessage && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded border border-teal-700/30 bg-teal-50 px-3.5 py-2.5 text-xs text-teal-950"
        >
          <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{appliedMessage}</span>
        </div>
      )}

      {proposals && (
        <div className="mt-6 space-y-4 border-t border-border pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-normal text-ink">
              Proposed Updates ({proposals.length})
            </h3>
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent/90"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Apply approved changes ({approvedCount})
            </button>
          </div>

          <ul className="space-y-3">
            {proposals.map((p) => (
              <li
                key={p.questionId}
                className="rounded-md border border-border bg-surface p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-ink-subtle">
                    Decision: {p.decision}
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <span className="rounded border border-border bg-surface-elevated px-2 py-0.5 text-ink-muted">
                      Current: {p.currentStatus ?? 'Unlinked'}
                    </span>
                    <span className="text-ink-subtle">→</span>
                    <span
                      className={cn(
                        'rounded border px-2 py-0.5',
                        p.proposedStatus === 'Confirmed'
                          ? 'border-teal-700/25 bg-teal-50 text-teal-900'
                          : 'border-amber-700/25 bg-amber-50 text-amber-900',
                      )}
                    >
                      Proposed: {p.proposedStatus}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-sm font-medium text-ink">
                  {p.questionText}
                </p>

                <p className="mt-1.5 text-sm text-ink">
                  <span className="font-mono text-xs text-accent">
                    Client answer:
                  </span>{' '}
                  {p.answer.kind === 'empty'
                    ? 'No answer provided'
                    : p.answer.value}
                </p>

                <p className="mt-1 text-xs text-ink-muted">{p.actionSummary}</p>

                {p.canApply && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setProposalResolution(p.questionId, 'approved')
                      }
                      className={cn(
                        'inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium',
                        p.resolution === 'approved'
                          ? 'border-teal-700 bg-teal-700 text-white'
                          : 'border-border bg-surface-elevated text-ink hover:border-teal-700/50',
                      )}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Approve
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setProposalResolution(p.questionId, 'rejected')
                      }
                      className={cn(
                        'inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium',
                        p.resolution === 'rejected'
                          ? 'border-rose-700 bg-rose-700 text-white'
                          : 'border-border bg-surface-elevated text-ink hover:border-rose-700/50',
                      )}
                    >
                      <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                      Reject
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setProposalResolution(p.questionId, 'keep_unresolved')
                      }
                      className={cn(
                        'inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium',
                        p.resolution === 'keep_unresolved'
                          ? 'border-amber-700 bg-amber-700 text-white'
                          : 'border-border bg-surface-elevated text-ink hover:border-amber-700/50',
                      )}
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Keep unresolved
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
