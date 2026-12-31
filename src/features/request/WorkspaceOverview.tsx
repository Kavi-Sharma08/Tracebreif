import { useMemo } from 'react';
import {
  ArrowRight,
  FileCheck2,
  FileText,
  HelpCircle,
  Link2,
  Shield,
} from 'lucide-react';
import type { Project } from '../../types';
import { ScopeEngine } from '../scope-engine/ScopeEngine';
import type { ScopeNodeItem } from '../scope-engine/types';

type TargetView = 'review' | 'brief' | 'ledger' | 'questions' | 'answer-link';

interface WorkspaceOverviewProps {
  project: Project;
  onNavigate: (view: TargetView) => void;
  onInspectInReview: (pointId: string) => void;
}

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

  const scopeNodes: ScopeNodeItem[] = useMemo(() => {
    return project.points.map((point, index) => {
      const angle = (index / Math.max(1, project.points.length)) * Math.PI * 2;
      return {
        id: point.id,
        label: point.decision,
        status: point.status,
        excluded: point.tags.includes('Excluded'),
        source: point.source,
        meaning: point.reason,
        evidence: point.quote ? `"${point.quote}"` : 'App clarification',
        position: [
          Math.cos(angle) * 1.35,
          Math.sin(angle) * 0.82,
          (index % 2 === 0 ? 1 : -1) * 0.35,
        ],
        targetView: point.status === 'Missing' ? 'questions' : 'review',
      };
    });
  }, [project.points]);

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
        {/* Compact Scope Engine */}
        <div className="space-y-3 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-normal text-ink">
              Scope Engine
            </h2>
            <span className="font-mono text-[11px] text-ink-subtle">
              Click a node to inspect
            </span>
          </div>
          <ScopeEngine
            compact
            chapter="decisions"
            nodes={scopeNodes}
            onSelectNode={(node) => {
              if (project.points.some((p) => p.id === node.id)) {
                onInspectInReview(node.id);
              } else if (node.targetView) {
                onNavigate(node.targetView);
              }
            }}
          />
        </div>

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
