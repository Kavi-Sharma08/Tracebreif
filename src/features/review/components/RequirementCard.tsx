import { useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Edit3,
  HelpCircle,
  Quote,
  Trash2,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { RequirementPoint, RequirementTag } from '../../../types';

interface RequirementCardProps {
  point: RequirementPoint;
  isSelected: boolean;
  onSelect: () => void;
  onConfirm: () => void;
  onMarkUnclear: () => void;
  onToggleTag: (tag: RequirementTag) => void;
  onEdit: (nextDecision: string, nextQuote: string) => void;
  onRemove: () => void;
}

const STATUS_BADGE: Record<'Confirmed' | 'Unclear', string> = {
  Confirmed: 'border-teal-700/25 bg-teal-50 text-teal-900',
  Unclear: 'border-amber-700/25 bg-amber-50 text-amber-900',
};

export function RequirementCard({
  point,
  isSelected,
  onSelect,
  onConfirm,
  onMarkUnclear,
  onToggleTag,
  onEdit,
  onRemove,
}: RequirementCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftDecision, setDraftDecision] = useState(point.decision);
  const [draftQuote, setDraftQuote] = useState(point.quote);

  const hasValidEvidence =
    point.source === 'developer' ||
    (point.evidenceValid !== false && point.start >= 0 && point.end > point.start);
  const canConfirm = point.source === 'developer' || hasValidEvidence;

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDecision.trim()) {
      return;
    }
    onEdit(draftDecision.trim(), draftQuote.trim());
    setIsEditing(false);
  };

  return (
    <article
      tabIndex={0}
      aria-current={isSelected ? 'true' : undefined}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        'cursor-pointer rounded-lg border bg-surface-elevated p-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5',
        isSelected
          ? 'border-accent ring-1 ring-accent/40'
          : 'border-border hover:border-ink-subtle/40',
      )}
    >
      {/* Badges row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded border border-border bg-surface-muted px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            {point.type}
          </span>

          {point.status !== 'Missing' && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-medium',
                STATUS_BADGE[point.status],
              )}
            >
              {point.status === 'Confirmed' ? (
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              ) : (
                <HelpCircle className="h-3 w-3" aria-hidden="true" />
              )}
              {point.status}
            </span>
          )}

          {point.tags.map((tag) => (
            <span
              key={tag}
              className={cn(
                'rounded border px-2 py-0.5 font-mono text-[11px]',
                tag === 'Excluded'
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-violet-300 bg-violet-50 text-violet-900',
              )}
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[11px] text-ink-subtle">
          <span>
            {point.source === 'developer'
              ? 'Developer'
              : point.source === 'client'
                ? 'Client'
                : 'From Request'}
          </span>
          {point.isOverride && (
            <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] text-ink-muted">
              Override
            </span>
          )}
        </div>
      </div>

      {/* Decision / Edit form */}
      {isEditing ? (
        <form
          onSubmit={handleSaveEdit}
          onClick={(e) => e.stopPropagation()}
          className="mt-3 space-y-2.5"
        >
          <div>
            <label
              htmlFor={`edit-decision-${point.id}`}
              className="block font-mono text-[11px] text-ink-muted"
            >
              Decision
            </label>
            <input
              id={`edit-decision-${point.id}`}
              type="text"
              value={draftDecision}
              onChange={(e) => setDraftDecision(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>
          <div>
            <label
              htmlFor={`edit-quote-${point.id}`}
              className="block font-mono text-[11px] text-ink-muted"
            >
              Supporting quote (from original request)
            </label>
            <input
              id={`edit-quote-${point.id}`}
              type="text"
              value={draftQuote}
              onChange={(e) => setDraftQuote(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded bg-accent px-3 py-1 text-xs font-medium text-white hover:bg-accent/90"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftDecision(point.decision);
                setDraftQuote(point.quote);
                setIsEditing(false);
              }}
              className="rounded border border-border px-3 py-1 text-xs text-ink-muted hover:bg-surface-muted"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="mt-3 text-base font-medium text-ink">{point.decision}</p>

          {point.quote ? (
            <blockquote
              className={cn(
                'mt-2.5 flex items-start gap-2 rounded border-l-2 px-3 py-2 text-xs leading-relaxed',
                hasValidEvidence
                  ? 'border-accent/50 bg-surface text-ink-muted'
                  : 'border-rose-400 bg-rose-50/70 text-rose-900',
              )}
            >
              <Quote
                className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75"
                aria-hidden="true"
              />
              <span>&ldquo;{point.quote}&rdquo;</span>
            </blockquote>
          ) : null}

          {!hasValidEvidence && point.source === 'request' && (
            <div className="mt-2.5 flex items-start gap-2 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900">
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-700"
                aria-hidden="true"
              />
              <span>
                Invalid evidence: {point.reason} Edit the quote or remove this
                candidate.
              </span>
            </div>
          )}

          {hasValidEvidence && (
            <p className="mt-2 text-xs text-ink-subtle">{point.reason}</p>
          )}
        </>
      )}

      {/* Developer action bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3"
      >
        <button
          type="button"
          onClick={onConfirm}
          disabled={!canConfirm}
          title={
            canConfirm
              ? 'Mark as Confirmed'
              : 'Requires verified supporting evidence before confirming'
          }
          className={cn(
            'inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45',
            point.status === 'Confirmed'
              ? 'border-teal-700 bg-teal-700 text-white'
              : 'border-border bg-surface text-ink hover:border-teal-700/50 hover:text-teal-900',
          )}
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Confirm
        </button>

        <button
          type="button"
          onClick={onMarkUnclear}
          className={cn(
            'inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium transition-colors',
            point.status === 'Unclear' && !point.tags.includes('Excluded')
              ? 'border-amber-700 bg-amber-700 text-white'
              : 'border-border bg-surface text-ink hover:border-amber-700/50 hover:text-amber-900',
          )}
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Unclear
        </button>

        <button
          type="button"
          onClick={() => onToggleTag('Tentative')}
          className={cn(
            'rounded border px-2.5 py-1 text-xs transition-colors',
            point.tags.includes('Tentative')
              ? 'border-violet-700 bg-violet-700 text-white'
              : 'border-border bg-surface text-ink-muted hover:text-ink',
          )}
        >
          Tentative
        </button>

        <button
          type="button"
          onClick={() => onToggleTag('Excluded')}
          className={cn(
            'inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs transition-colors',
            point.tags.includes('Excluded')
              ? 'border-rose-700 bg-rose-700 text-white'
              : 'border-border bg-surface text-ink-muted hover:text-rose-900',
          )}
        >
          <Ban className="h-3 w-3" aria-hidden="true" />
          Exclude
        </button>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`Edit ${point.decision}`}
            onClick={() => {
              setDraftDecision(point.decision);
              setDraftQuote(point.quote);
              setIsEditing((prev) => !prev);
            }}
            className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <Edit3 className="h-3 w-3" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            aria-label={`Remove ${point.decision}`}
            onClick={onRemove}
            className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-900"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}
