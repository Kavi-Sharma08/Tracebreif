import { useState } from 'react';
import { CheckSquare, Edit3, Plus, Square, Trash2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { ChecklistItem } from '../types';

interface ProjectChecklistProps {
  heading: string;
  items: ChecklistItem[];
  onUpdateHeading: (nextHeading: string) => void;
  onToggleTask: (id: string) => void;
  onEditTask: (id: string, nextText: string) => void;
  onAddTask: (text: string) => void;
  onRemoveTask: (id: string) => void;
}

export function ProjectChecklist({
  heading,
  items,
  onUpdateHeading,
  onToggleTask,
  onEditTask,
  onAddTask,
  onRemoveTask,
}: ProjectChecklistProps) {
  const [editingHeading, setEditingHeading] = useState(false);
  const [headingDraft, setHeadingDraft] = useState(heading);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [taskDraft, setTaskDraft] = useState('');
  const [newTaskText, setNewTaskText] = useState('');

  const completedCount = items.filter((t) => t.completed).length;

  const handleSaveHeading = (e: React.FormEvent) => {
    e.preventDefault();
    if (headingDraft.trim()) {
      onUpdateHeading(headingDraft.trim());
    }
    setEditingHeading(false);
  };

  const handleSaveTask = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (taskDraft.trim()) {
      onEditTask(id, taskDraft.trim());
    }
    setEditingId(null);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    onAddTask(newTaskText.trim());
    setNewTaskText('');
  };

  return (
    <section
      aria-labelledby="project-checklist-heading"
      className="rounded-lg border border-border bg-surface-elevated p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
        {editingHeading ? (
          <form onSubmit={handleSaveHeading} className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Checklist heading"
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
            <h2
              id="project-checklist-heading"
              className="font-display text-2xl font-normal text-ink"
            >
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

        <span className="rounded-full border border-border bg-surface-muted px-3 py-1 font-mono text-xs text-ink-muted">
          {completedCount} / {items.length} completed
        </span>
      </div>

      {/* Add custom task */}
      <form onSubmit={handleAddTask} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          aria-label="New checklist task"
          placeholder="Add a custom checklist task..."
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          className="flex-1 rounded border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle/70 focus-visible:outline-2 focus-visible:outline-accent"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent/90"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add task
        </button>
      </form>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          No checklist tasks yet. Add a custom task above.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border border-t border-border">
          {items.map((task) => {
            const isEditing = editingId === task.id;
            return (
              <li
                key={task.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => handleSaveTask(e, task.id)}
                    className="flex w-full flex-col gap-2 sm:flex-row"
                  >
                    <input
                      type="text"
                      aria-label="Edit checklist task"
                      value={taskDraft}
                      onChange={(e) => setTaskDraft(e.target.value)}
                      className="flex-1 rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink"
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
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={task.completed}
                      onClick={() => onToggleTask(task.id)}
                      className="flex flex-1 items-start gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {task.completed ? (
                        <CheckSquare
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={cn(
                          'text-sm leading-relaxed',
                          task.completed
                            ? 'text-ink-subtle line-through'
                            : 'text-ink',
                        )}
                      >
                        {task.text}
                      </span>
                      {task.origin === 'custom' && (
                        <span className="ml-1 rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                          Custom
                        </span>
                      )}
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5 pl-6 sm:pl-0">
                      <button
                        type="button"
                        aria-label={`Edit task ${task.text}`}
                        onClick={() => {
                          setEditingId(task.id);
                          setTaskDraft(task.text);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink"
                      >
                        <Edit3 className="h-3 w-3" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove task ${task.text}`}
                        onClick={() => onRemoveTask(task.id)}
                        className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs text-ink-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-900"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
