import { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { RequirementType } from '../../../types';
import type { BriefItem } from '../types';

const CATEGORY_LABELS: Record<RequirementType, string> = {
  deliverable: 'Deliverables',
  feature: 'Features',
  constraint: 'Constraints',
  date: 'Timeline',
  responsibility: 'Responsibilities',
};

interface BriefSectionProps {
  heading: string;
  items: BriefItem[];
  emptyMessage: string;
  badgeLabel?: string;
  badgeTone?: 'confirmed' | 'unclear' | 'excluded';
  groupByCategory?: boolean;
  onUpdateHeading: (nextHeading: string) => void;
  onUpdateItem: (id: string, nextText: string) => void;
  onAddItem: (text: string) => void;
  onRemoveItem: (id: string) => void;
}

const BADGE_STYLES = {
  confirmed: 'border-teal-700/25 bg-teal-50 text-teal-900',
  unclear: 'border-amber-700/25 bg-amber-50 text-amber-900',
  excluded: 'border-rose-300 bg-rose-50 text-rose-900',
} as const;

export function BriefSection({
  heading,
  items,
  emptyMessage,
  badgeLabel,
  badgeTone = 'confirmed',
  groupByCategory = false,
  onUpdateHeading,
  onUpdateItem,
  onAddItem,
  onRemoveItem,
}: BriefSectionProps) {
  const [editingHeading, setEditingHeading] = useState(false);
  const [headingDraft, setHeadingDraft] = useState(heading);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [itemDraft, setItemDraft] = useState('');
  const [addingNew, setAddingNew] = useState(false);
  const [newText, setNewText] = useState('');

  const handleSaveHeading = (e: React.FormEvent) => {
    e.preventDefault();
    if (headingDraft.trim()) {
      onUpdateHeading(headingDraft.trim());
    }
    setEditingHeading(false);
  };

  const handleSaveItem = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (itemDraft.trim()) {
      onUpdateItem(id, itemDraft.trim());
    }
    setEditingId(null);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    onAddItem(newText.trim());
    setNewText('');
    setAddingNew(false);
  };

  const renderItemRow = (item: BriefItem) => {
    const isEditing = editingId === item.id;
    return (
      <li
        key={item.id}
        className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between"
      >
        {isEditing ? (
          <form
            onSubmit={(e) => handleSaveItem(e, item.id)}
            className="flex w-full flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              aria-label="Edit brief item"
              value={itemDraft}
              onChange={(e) => setItemDraft(e.target.value)}
              className="flex-1 rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
            />
            <div className="flex gap-1.5">
              <button
                type="submit"
                className="rounded bg-accent px-3 py-1.5 text-xs font-medium text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded border border-border px-3 py-1.5 text-xs text-ink-muted"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="space-y-1">
              <p className="text-sm leading-relaxed text-ink">{item.text}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {item.category && !groupByCategory && (
                  <span className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] uppercase text-ink-muted">
                    {item.category}
                  </span>
                )}
                {item.sourceType === 'developer' && (
                  <span className="rounded border border-sky-700/25 bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] text-sky-900">
                    Developer-added
                  </span>
                )}
                {item.origin === 'custom' && (
                  <span className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                    Custom
                  </span>
                )}
                {item.isEdited && (
                  <span className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
                    Edited
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                aria-label={`Edit ${item.text}`}
                onClick={() => {
                  setEditingId(item.id);
                  setItemDraft(item.text);
                }}
                className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
              >
                <Edit3 className="h-3 w-3" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                aria-label={`Remove ${item.text}`}
                onClick={() => onRemoveItem(item.id)}
                className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-900"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                Remove
              </button>
            </div>
          </>
        )}
      </li>
    );
  };

  const renderGrouped = () => {
    const categories: RequirementType[] = [
      'deliverable',
      'feature',
      'constraint',
      'date',
      'responsibility',
    ];
    const uncategorized = items.filter(
      (i) => !i.category || !categories.includes(i.category),
    );

    return (
      <div className="mt-4 space-y-5">
        {categories.map((cat) => {
          const group = items.filter((i) => i.category === cat);
          if (group.length === 0) return null;
          return (
            <div key={cat}>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                {CATEGORY_LABELS[cat]}
              </h3>
              <ul className="mt-1 divide-y divide-border border-t border-border">
                {group.map(renderItemRow)}
              </ul>
            </div>
          );
        })}
        {uncategorized.length > 0 && (
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Additional Scope
            </h3>
            <ul className="mt-1 divide-y divide-border border-t border-border">
              {uncategorized.map(renderItemRow)}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="rounded-lg border border-border bg-surface-elevated p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          {editingHeading ? (
            <form onSubmit={handleSaveHeading} className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Section heading"
                value={headingDraft}
                onChange={(e) => setHeadingDraft(e.target.value)}
                className="rounded border border-border bg-surface px-2.5 py-1 font-display text-xl text-ink"
              />
              <button
                type="submit"
                className="rounded bg-accent px-2.5 py-1 text-xs font-medium text-white"
              >
                Save
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <h2 className="font-display text-2xl font-normal text-ink">
                {heading}
              </h2>
              <button
                type="button"
                aria-label={`Edit heading ${heading}`}
                onClick={() => {
                  setHeadingDraft(heading);
                  setEditingHeading(true);
                }}
                className="rounded p-1 text-ink-subtle hover:bg-surface-muted hover:text-ink"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {badgeLabel && (
            <span
              className={cn(
                'rounded border px-2 py-0.5 font-mono text-[11px]',
                BADGE_STYLES[badgeTone],
              )}
            >
              {badgeLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAddingNew((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add item
        </button>
      </div>

      {addingNew && (
        <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            aria-label={`New item for ${heading}`}
            placeholder="Add a brief item..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            className="flex-1 rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded bg-accent px-3 py-1.5 text-xs font-medium text-white"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setAddingNew(false);
                setNewText('');
              }}
              className="rounded border border-border px-3 py-1.5 text-xs text-ink-muted"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">{emptyMessage}</p>
      ) : groupByCategory ? (
        renderGrouped()
      ) : (
        <ul className="mt-2 divide-y divide-border">{items.map(renderItemRow)}</ul>
      )}
    </section>
  );
}
