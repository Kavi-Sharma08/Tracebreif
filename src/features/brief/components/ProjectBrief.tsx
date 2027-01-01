import { useEffect, useState } from 'react';
import { Edit3 } from 'lucide-react';
import { createId } from '../../../lib/utils';
import { ContextualHelpButton } from '../../guide/ContextualHelpButton';
import type { GuideStepId } from '../../guide/guideSteps';
import type { Project } from '../../../types';
import { formatBriefAsMarkdown } from '../lib/formatBriefMarkdown';
import type { BriefItem, ProjectBriefData } from '../types';
import { BriefSection } from './BriefSection';
import { BriefToolbar } from './BriefToolbar';
import { ProjectBriefPrintView } from './ProjectBriefPrintView';
import { ProjectChecklist } from './ProjectChecklist';

function buildPdfTitle(projectTitle: string): string {
  const sanitized = projectTitle
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return sanitized ? `TraceBrief-${sanitized}` : 'TraceBrief-Project-Brief';
}

interface ProjectBriefProps {
  project: Project;
  brief: ProjectBriefData;
  onUpdateBrief: (nextBrief: ProjectBriefData) => void;
  onBackToReview: () => void;
  onOpenGuideStep?: (stepId: GuideStepId) => void;
}

export function ProjectBrief({
  project,
  brief,
  onUpdateBrief,
  onBackToReview,
  onOpenGuideStep,
}: ProjectBriefProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'preparing' | 'error'>('idle');
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    const onBeforePrint = () => setIsPrinting(true);
    const onAfterPrint = () => setIsPrinting(false);
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, []);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(brief.title);
  const [editingSummary, setEditingSummary] = useState(false);
  const [summaryDraft, setSummaryDraft] = useState(brief.summary);

  const commitBrief = (partial: Partial<ProjectBriefData>) => {
    onUpdateBrief({
      ...brief,
      ...partial,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCopyBrief = async () => {
    const markdown = formatBriefAsMarkdown(brief, project.request);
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

  const handleDownloadPdf = () => {
    if (typeof window === 'undefined' || typeof window.print !== 'function') {
      setPdfStatus('error');
      return;
    }

    setPdfStatus('preparing');
    setIsPrinting(true);
    const previousTitle = document.title;
    document.title = buildPdfTitle(brief.title);

    const restore = () => {
      document.title = previousTitle;
      setPdfStatus('idle');
      setIsPrinting(false);
      window.removeEventListener('afterprint', restore);
    };

    window.addEventListener('afterprint', restore);
    window.setTimeout(() => {
      try {
        window.print();
      } catch {
        window.removeEventListener('afterprint', restore);
        document.title = previousTitle;
        setPdfStatus('error');
        setIsPrinting(false);
        return;
      }
      // Fallback restore in case the environment does not fire afterprint
      window.setTimeout(() => {
        restore();
      }, 300);
    }, 40);
  };

  const handleSaveTitle = (e: React.FormEvent) => {
    e.preventDefault();
    if (titleDraft.trim()) {
      commitBrief({ title: titleDraft.trim(), titleEdited: true });
    }
    setEditingTitle(false);
  };

  const handleSaveSummary = (e: React.FormEvent) => {
    e.preventDefault();
    if (summaryDraft.trim()) {
      commitBrief({ summary: summaryDraft.trim(), summaryEdited: true });
    }
    setEditingSummary(false);
  };

  const updateSectionList = (
    key: 'confirmedItems' | 'toBeConfirmedItems' | 'exclusionItems',
    updater: (items: BriefItem[]) => BriefItem[],
  ) => {
    commitBrief({ [key]: updater(brief[key]) });
  };

  return (
    <>
      <div className="tb-no-print space-y-6">
        <BriefToolbar
          copyStatus={copyStatus}
          pdfStatus={pdfStatus}
          onCopyBrief={handleCopyBrief}
          onDownloadPdf={handleDownloadPdf}
          onBackToReview={onBackToReview}
        />

        {/* Living Scope Document */}
        <section className="border border-[#D8D2C8] bg-[#F8F6F0] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0f766e]">
              01 · {brief.sectionHeadings.overview}
            </p>
            {onOpenGuideStep && (
              <ContextualHelpButton
                stepId="project-brief"
                onOpenGuideStep={onOpenGuideStep}
              />
            )}
          </div>

        {editingTitle ? (
          <form onSubmit={handleSaveTitle} className="mt-2 flex flex-wrap gap-2">
            <input
              type="text"
              aria-label="Project title"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              className="flex-1 rounded border border-border bg-surface px-3 py-1.5 font-display text-2xl text-ink sm:text-3xl"
            />
            <button
              type="submit"
              className="rounded bg-accent px-3 py-1.5 text-xs font-medium text-white"
            >
              Save
            </button>
          </form>
        ) : (
          <div className="mt-2 flex items-center gap-2">
            <h1 className="font-display text-3xl font-normal text-ink sm:text-4xl">
              {brief.title}
            </h1>
            <button
              type="button"
              aria-label="Edit project title"
              onClick={() => {
                setTitleDraft(brief.title);
                setEditingTitle(true);
              }}
              className="rounded p-1 text-ink-subtle hover:bg-surface-muted hover:text-ink"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {editingSummary ? (
          <form onSubmit={handleSaveSummary} className="mt-4 space-y-2">
            <textarea
              rows={3}
              aria-label="Project summary"
              value={summaryDraft}
              onChange={(e) => setSummaryDraft(e.target.value)}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-sm leading-relaxed text-ink"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded bg-accent px-3 py-1.5 text-xs font-medium text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingSummary(false)}
                className="rounded border border-border px-3 py-1.5 text-xs text-ink-muted"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-3 flex items-start justify-between gap-4">
            <p className="text-base leading-relaxed text-ink-muted">
              {brief.summary}
            </p>
            <button
              type="button"
              aria-label="Edit project summary"
              onClick={() => {
                setSummaryDraft(brief.summary);
                setEditingSummary(true);
              }}
              className="shrink-0 rounded p-1 text-ink-subtle hover:bg-surface-muted hover:text-ink"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {project.request && (
          <blockquote className="mt-5 rounded-md border-l-2 border-accent/40 bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
              Original Client Request
            </span>
            <span className="mt-1 block">&ldquo;{project.request}&rdquo;</span>
          </blockquote>
        )}
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <BriefSection
            heading={brief.sectionHeadings.confirmed}
            items={brief.confirmedItems}
            emptyMessage="No requirements are confirmed yet. Confirm verified items in Evidence Review or add custom scope."
            badgeLabel="Verified Scope"
            badgeTone="confirmed"
            groupByCategory
            onUpdateHeading={(next) =>
              commitBrief({
                sectionHeadings: { ...brief.sectionHeadings, confirmed: next },
              })
            }
            onUpdateItem={(id, nextText) =>
              updateSectionList('confirmedItems', (items) =>
                items.map((item) =>
                  item.id === id
                    ? { ...item, text: nextText, isEdited: true }
                    : item,
                ),
              )
            }
            onAddItem={(text) =>
              updateSectionList('confirmedItems', (items) => [
                ...items,
                {
                  id: createId('brf_c'),
                  text,
                  origin: 'custom',
                  sourceType: 'developer',
                },
              ])
            }
            onRemoveItem={(id) =>
              updateSectionList('confirmedItems', (items) =>
                items.filter((item) => item.id !== id),
              )
            }
          />

          <BriefSection
            heading={brief.sectionHeadings.toBeConfirmed}
            items={brief.toBeConfirmedItems}
            emptyMessage="No unresolved items remain."
            badgeLabel="To be confirmed"
            badgeTone="unclear"
            onUpdateHeading={(next) =>
              commitBrief({
                sectionHeadings: {
                  ...brief.sectionHeadings,
                  toBeConfirmed: next,
                },
              })
            }
            onUpdateItem={(id, nextText) =>
              updateSectionList('toBeConfirmedItems', (items) =>
                items.map((item) =>
                  item.id === id
                    ? { ...item, text: nextText, isEdited: true }
                    : item,
                ),
              )
            }
            onAddItem={(text) =>
              updateSectionList('toBeConfirmedItems', (items) => [
                ...items,
                { id: createId('brf_u'), text, origin: 'custom' },
              ])
            }
            onRemoveItem={(id) =>
              updateSectionList('toBeConfirmedItems', (items) =>
                items.filter((item) => item.id !== id),
              )
            }
          />

          <BriefSection
            heading={brief.sectionHeadings.exclusions}
            items={brief.exclusionItems}
            emptyMessage="No explicit exclusions recorded."
            badgeLabel="Excluded"
            badgeTone="excluded"
            onUpdateHeading={(next) =>
              commitBrief({
                sectionHeadings: { ...brief.sectionHeadings, exclusions: next },
              })
            }
            onUpdateItem={(id, nextText) =>
              updateSectionList('exclusionItems', (items) =>
                items.map((item) =>
                  item.id === id
                    ? { ...item, text: nextText, isEdited: true }
                    : item,
                ),
              )
            }
            onAddItem={(text) =>
              updateSectionList('exclusionItems', (items) => [
                ...items,
                { id: createId('brf_x'), text, origin: 'custom' },
              ])
            }
            onRemoveItem={(id) =>
              updateSectionList('exclusionItems', (items) =>
                items.filter((item) => item.id !== id),
              )
            }
          />
        </div>

        <div className="lg:col-span-5">
          <ProjectChecklist
            heading={brief.sectionHeadings.checklist}
            items={brief.checklist}
            onUpdateHeading={(next) =>
              commitBrief({
                sectionHeadings: { ...brief.sectionHeadings, checklist: next },
              })
            }
            onToggleTask={(id) =>
              commitBrief({
                checklist: brief.checklist.map((task) =>
                  task.id === id
                    ? { ...task, completed: !task.completed }
                    : task,
                ),
              })
            }
            onEditTask={(id, nextText) =>
              commitBrief({
                checklist: brief.checklist.map((task) =>
                  task.id === id
                    ? { ...task, text: nextText, isEdited: true }
                    : task,
                ),
              })
            }
            onAddTask={(text) =>
              commitBrief({
                checklist: [
                  ...brief.checklist,
                  {
                    id: createId('chk'),
                    text,
                    completed: false,
                    origin: 'custom',
                  },
                ],
              })
            }
            onRemoveTask={(id) =>
              commitBrief({
                checklist: brief.checklist.filter((task) => task.id !== id),
              })
            }
          />
        </div>
      </div>
      </div>

      {isPrinting && <ProjectBriefPrintView project={project} brief={brief} />}
    </>
  );
}
