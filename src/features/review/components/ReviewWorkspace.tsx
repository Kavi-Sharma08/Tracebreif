import { useState } from 'react';
import { Plus } from 'lucide-react';
import { cn, createId } from '../../../lib/utils';
import { ContextualHelpButton } from '../../guide/ContextualHelpButton';
import type { GuideStepId } from '../../guide/guideSteps';
import type {
  Project,
  RequirementPoint,
  RequirementStatus,
  RequirementTag,
  RequirementType,
} from '../../../types';
import { verifyEvidence } from '../lib/verifyEvidence';
import { MissingDecisionsPanel } from './MissingDecisionsPanel';
import { OriginalRequestPanel } from './OriginalRequestPanel';
import { RequirementCard } from './RequirementCard';

type FilterTab = 'All' | RequirementStatus;

interface ReviewWorkspaceProps {
  project: Project;
  focusedPointId?: string | null;
  initialFilter?: FilterTab | null;
  onUpdateProject: (nextProject: Project) => void;
  onStartNewRequest: () => void;
  onOpenGuideStep?: (stepId: GuideStepId) => void;
}

const FILTER_TABS: ReadonlyArray<FilterTab> = [
  'All',
  'Confirmed',
  'Unclear',
  'Missing',
];

const REQUIREMENT_TYPES: ReadonlyArray<RequirementType> = [
  'deliverable',
  'feature',
  'constraint',
  'date',
  'responsibility',
];

export function ReviewWorkspace({
  project,
  focusedPointId,
  initialFilter,
  onUpdateProject,
  onStartNewRequest,
  onOpenGuideStep,
}: ReviewWorkspaceProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    () =>
      focusedPointId ??
      project.points.find((p) => p.status !== 'Missing')?.id ??
      null,
  );
  const [activeTab, setActiveTab] = useState<FilterTab>(() => {
    if (initialFilter) return initialFilter;
    if (!focusedPointId) return 'All';
    const target = project.points.find((p) => p.id === focusedPointId);
    return target?.status === 'Missing' ? 'Missing' : 'All';
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newType, setNewType] = useState<RequirementType>('feature');
  const [newDecision, setNewDecision] = useState('');
  const [newQuote, setNewQuote] = useState('');

  const extractedPoints = project.points.filter((p) => p.status !== 'Missing');
  const missingPoints = project.points.filter((p) => p.status === 'Missing');

  const counts = {
    All: project.points.length,
    Confirmed: project.points.filter((p) => p.status === 'Confirmed').length,
    Unclear: project.points.filter((p) => p.status === 'Unclear').length,
    Missing: missingPoints.length,
  };

  const visibleExtracted =
    activeTab === 'Missing'
      ? []
      : activeTab === 'All'
        ? extractedPoints
        : extractedPoints.filter((p) => p.status === activeTab);

  const showMissingSection = activeTab === 'All' || activeTab === 'Missing';

  const selectedPoint =
    project.points.find((p) => p.id === selectedId) ?? null;

  const updatePoints = (updater: (prev: RequirementPoint[]) => RequirementPoint[]) => {
    onUpdateProject({
      ...project,
      points: updater(project.points),
      edits: {
        ...project.edits,
        updatedAt: new Date().toISOString(),
      },
    });
  };

  const handleConfirm = (id: string) => {
    updatePoints((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextTags = p.tags.filter((t) => t !== 'Excluded');
        return {
          ...p,
          status: 'Confirmed',
          tags: nextTags,
          isOverride: p.suggestedStatus !== 'Confirmed',
        };
      }),
    );
  };

  const handleMarkUnclear = (id: string) => {
    updatePoints((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status: 'Unclear',
              isOverride: p.suggestedStatus !== 'Unclear',
            }
          : p,
      ),
    );
  };

  const handleToggleTag = (id: string, tag: RequirementTag) => {
    updatePoints((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const hasTag = p.tags.includes(tag);
        const nextTags = hasTag
          ? p.tags.filter((t) => t !== tag)
          : [...p.tags, tag];
        const nextStatus =
          tag === 'Excluded' && !hasTag ? 'Unclear' : p.status;
        return {
          ...p,
          status: nextStatus,
          tags: nextTags,
          isOverride: true,
        };
      }),
    );
  };

  const handleEdit = (id: string, nextDecision: string, nextQuote: string) => {
    updatePoints((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const verification = verifyEvidence(project.request, {
          type: p.type,
          decision: nextDecision,
          quote: nextQuote,
        });
        return {
          ...p,
          decision: nextDecision,
          quote: nextQuote,
          start: verification.start,
          end: verification.end,
          evidenceValid:
            p.source === 'developer' && !nextQuote
              ? true
              : verification.evidenceValid,
          reason:
            p.source === 'developer' && !nextQuote
              ? 'Added by developer.'
              : verification.reason,
          isOverride: true,
        };
      }),
    );
  };

  const handleRemove = (id: string) => {
    updatePoints((prev) => prev.filter((p) => p.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  const handleAddDeveloperRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDecision.trim()) {
      return;
    }

    const trimmedQuote = newQuote.trim();
    const verification = trimmedQuote
      ? verifyEvidence(project.request, {
          type: newType,
          decision: newDecision.trim(),
          quote: trimmedQuote,
        })
      : null;

    const newPoint: RequirementPoint = {
      id: createId('dev'),
      type: newType,
      decision: newDecision.trim(),
      quote: trimmedQuote,
      start: verification ? verification.start : -1,
      end: verification ? verification.end : -1,
      status: 'Confirmed',
      tags: [],
      reason: verification
        ? verification.reason
        : 'Added manually by developer.',
      source: 'developer',
      evidenceValid: verification ? verification.evidenceValid : true,
      suggestedStatus: 'Confirmed',
      suggestedTags: [],
      isOverride: false,
    };

    updatePoints((prev) => [newPoint, ...prev]);
    setSelectedId(newPoint.id);
    setNewDecision('');
    setNewQuote('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 border-b border-[#D8D2C8] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0f766e]">
            Annotated Manuscript
          </p>
          <h1 className="mt-1 font-display text-2xl font-normal text-[#172338] sm:text-3xl">
            Verify evidence &amp; classify scope
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-[11px] text-[#647080]">
            Select any highlighted phrase to inspect its quote and status.
          </p>
          {onOpenGuideStep && (
            <ContextualHelpButton
              stepId="evidence-review"
              onOpenGuideStep={onOpenGuideStep}
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left panel: Annotated Manuscript */}
        <div className="lg:col-span-6">
          <OriginalRequestPanel
            request={project.request}
            projectType={project.projectType}
            selectedPoint={selectedPoint}
            allPoints={extractedPoints}
            onSelectPoint={setSelectedId}
            onStartNewRequest={onStartNewRequest}
          />
        </div>

        {/* Right panel: Contextual Decision List & Missing Gaps */}
        <div className="space-y-5 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter requirements by status"
            className="flex flex-wrap gap-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'border px-3 py-1.5 font-mono text-xs transition-colors',
                    isActive
                      ? 'border-[#10192B] bg-[#10192B] text-[#F8F6F0]'
                      : 'border-[#D8D2C8] bg-[#F8F6F0] text-[#647080] hover:text-[#172338]',
                  )}
                >
                  {tab} ({counts[tab]})
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md border border-accent bg-surface-elevated px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add requirement
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddDeveloperRequirement}
            className="space-y-3 rounded-lg border border-accent/40 bg-surface-elevated p-4"
          >
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              Add Developer Requirement
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="dev-req-type"
                  className="block font-mono text-[11px] text-ink-muted"
                >
                  Type
                </label>
                <select
                  id="dev-req-type"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as RequirementType)}
                  className="mt-1 w-full rounded border border-border bg-surface px-2.5 py-1.5 text-sm text-ink"
                >
                  {REQUIREMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="dev-req-decision"
                  className="block font-mono text-[11px] text-ink-muted"
                >
                  Decision
                </label>
                <input
                  id="dev-req-decision"
                  type="text"
                  required
                  placeholder="e.g. Responsive mobile layout"
                  value={newDecision}
                  onChange={(e) => setNewDecision(e.target.value)}
                  className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="dev-req-quote"
                className="block font-mono text-[11px] text-ink-muted"
              >
                Optional supporting quote from request
              </label>
              <input
                id="dev-req-quote"
                type="text"
                placeholder="Paste exact phrase if applicable"
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                className="mt-1 w-full rounded border border-border bg-surface px-3 py-1.5 text-sm text-ink"
              />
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
                className="rounded bg-accent px-4 py-1.5 text-xs font-medium text-white hover:bg-accent/90"
              >
                Save requirement
              </button>
            </div>
          </form>
        )}

        {activeTab !== 'Missing' && (
          <div className="space-y-3">
            {visibleExtracted.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-surface-elevated p-6 text-center text-sm text-ink-muted">
                No requirements match the &ldquo;{activeTab}&rdquo; filter.
              </div>
            ) : (
              visibleExtracted.map((point) => (
                <RequirementCard
                  key={point.id}
                  point={point}
                  isSelected={selectedId === point.id}
                  onSelect={() => setSelectedId(point.id)}
                  onConfirm={() => handleConfirm(point.id)}
                  onMarkUnclear={() => handleMarkUnclear(point.id)}
                  onToggleTag={(tag) => handleToggleTag(point.id, tag)}
                  onEdit={(dec, q) => handleEdit(point.id, dec, q)}
                  onRemove={() => handleRemove(point.id)}
                />
              ))
            )}
          </div>
        )}

        {showMissingSection && (
          <MissingDecisionsPanel
            missingPoints={missingPoints}
            onRemove={handleRemove}
          />
        )}
      </div>
    </div>
    </div>
  );
}
