import {
  ArrowRight,
  FileCheck2,
  FileText,
  HelpCircle,
  Link2,
  Shield,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import type { Project, RequirementPoint } from '../../types';

type TargetView = 'review' | 'brief' | 'ledger' | 'questions' | 'answer-link';

interface WorkspaceOverviewProps {
  project: Project;
  onNavigate: (view: TargetView) => void;
  onInspectInReview: (pointId: string) => void;
}

const NODE_STYLE: Record<RequirementPoint['status'], string> = {
  Confirmed: 'border-accent-mint/50 bg-accent-mint/10 text-accent-mint',
  Unclear: 'border-amber-400/50 bg-amber-400/10 text-amber-300',
  Missing: 'border-coral/50 bg-coral/10 text-coral',
};

export function WorkspaceOverview({
  project,
  onNavigate,
  onInspectInReview,
}: WorkspaceOverviewProps) {
  const confirmedCount = project.points.filter(
    (p) => p.status === 'Confirmed' && !p.tags.includes('Excluded'),
  ).length;
  const unclearCount = project.points.filter(
    (p) => p.status === 'Unclear' && !p.tags.includes('Excluded'),
  ).length;
  const missingCount = project.points.filter(
    (p) => p.status === 'Missing',
  ).length;
  const excludedCount = project.points.filter((p) =>
    p.tags.includes('Excluded'),
  ).length;

  const totalActionable = project.points.length;
  const resolvedCount = confirmedCount + excludedCount;
  const progressPct =
    totalActionable > 0
      ? Math.round((resolvedCount / totalActionable) * 100)
      : 0;

  const unresolvedDecisions = project.points
    .filter(
      (p) =>
        !p.tags.includes('Excluded') &&
        (p.status === 'Unclear' || p.status === 'Missing'),
    )
    .slice(0, 5);

  const quickActions = [
    {
      view: 'review' as const,
      label: 'Evidence Review',
      desc: 'Verify quotes & classify requirements',
      Icon: FileText,
    },
    {
      view: 'brief' as const,
      label: 'Project Brief',
      desc: 'Edit scope & checklist deliverable',
      Icon: FileCheck2,
    },
    {
      view: 'ledger' as const,
      label: 'Evidence Ledger',
      desc: 'Inspect provenance & unused text',
      Icon: Shield,
    },
    {
      view: 'questions' as const,
      label: 'Five Questions',
      desc: 'Prioritize client clarifications',
      Icon: HelpCircle,
    },
    {
      view: 'answer-link' as const,
      label: 'Client Link',
      desc: 'Share link & import reply code',
      Icon: Link2,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            Workspace Overview
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-normal text-ink sm:text-4xl">
            {project.projectType || 'Project Scope'}
          </h1>
          {project.edits.updatedAt && (
            <p className="mt-1.5 font-mono text-xs text-ink-subtle">
              Last updated:{' '}
              {new Date(project.edits.updatedAt).toLocaleString()}
            </p>
          )}
        </div>

        <div className="w-full max-w-xs">
          <div className="flex items-center justify-between font-mono text-xs text-ink-muted">
            <span>Scope resolution</span>
            <span>
              {resolvedCount} / {totalActionable} ({progressPct}%)
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Real-data metrics */}
      <dl className="grid grid-cols-2 divide-y divide-border rounded-lg border border-border bg-surface-elevated sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-4 py-4">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
            Confirmed
          </dt>
          <dd className="mt-1 font-display text-3xl text-accent">
            {confirmedCount}
          </dd>
        </div>
        <div className="px-4 py-4">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
            Unclear
          </dt>
          <dd className="mt-1 font-display text-3xl text-amber-700">
            {unclearCount}
          </dd>
        </div>
        <div className="px-4 py-4">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
            Missing
          </dt>
          <dd className="mt-1 font-display text-3xl text-rose-700">
            {missingCount}
          </dd>
        </div>
        <div className="px-4 py-4">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
            Excluded
          </dt>
          <dd className="mt-1 font-display text-3xl text-ink-muted">
            {excludedCount}
          </dd>
        </div>
      </dl>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Data-driven Scope Matrix (replaces repeated 3D canvas) */}
        <section
          aria-label="Scope decision matrix"
          className="rounded-lg border border-border bg-midnight p-5 text-surface lg:col-span-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-accent-mint">
              Scope Decision Matrix
            </h2>
            <span className="font-mono text-[11px] text-surface/60">
              {project.points.length} tracked points
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {project.points.map((point) => {
              const isExcluded = point.tags.includes('Excluded');
              return (
                <button
                  key={point.id}
                  type="button"
                  onClick={() => onInspectInReview(point.id)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded border px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors hover:bg-white/10',
                    isExcluded
                      ? 'border-white/20 bg-white/5 text-surface/65 line-through'
                      : NODE_STYLE[point.status],
                  )}
                >
                  <span>{point.decision}</span>
                  <span className="opacity-70">[{point.source}]</span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 border-t border-white/10 pt-3 font-mono text-[11px] text-surface/60">
            Click any requirement node to inspect its evidence in Evidence Review.
          </p>
        </section>

        {/* Unresolved decisions & quick links */}
        <div className="space-y-6 lg:col-span-6">
          <section className="rounded-lg border border-border bg-surface-elevated p-5">
            <h2 className="font-display text-xl font-normal text-ink">
              Unresolved decisions ({unresolvedDecisions.length})
            </h2>
            {unresolvedDecisions.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">
                All extracted decisions are resolved.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {unresolvedDecisions.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                        {item.status} · {item.type}
                      </span>
                      <p className="text-sm text-ink">{item.decision}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectInReview(item.id)}
                      className="shrink-0 font-mono text-xs text-accent hover:underline"
                    >
                      Inspect
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <nav
            aria-label="Workspace quick navigation"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
          >
            {quickActions.map(({ view, label, desc, Icon }) => (
              <button
                key={view}
                type="button"
                onClick={() => onNavigate(view)}
                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface-elevated p-3.5 text-left transition-colors hover:border-accent"
              >
                <div className="flex items-start gap-2.5">
                  <Icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-sm font-medium text-ink">
                      {label}
                    </span>
                    <span className="block text-xs text-ink-muted">{desc}</span>
                  </div>
                </div>
                <ArrowRight
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle"
                  aria-hidden="true"
                />
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
