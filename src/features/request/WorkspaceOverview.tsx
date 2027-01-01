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

const LANE_CONFIG: ReadonlyArray<{
  key: 'Confirmed' | 'Unclear' | 'Missing' | 'Excluded';
  label: string;
  dotColor: string;
  nodeClass: string;
}> = [
  {
    key: 'Confirmed',
    label: 'Confirmed',
    dotColor: 'bg-[#70D9BA]',
    nodeClass:
      'border-[#70D9BA]/60 bg-[#F8F6F0] text-[#172338] hover:border-[#0f766e]',
  },
  {
    key: 'Unclear',
    label: 'Unclear',
    dotColor: 'bg-[#F4C16B]',
    nodeClass:
      'border-[#F4C16B]/70 bg-[#F8F6F0] text-[#172338] hover:border-[#b45309]',
  },
  {
    key: 'Missing',
    label: 'Missing',
    dotColor: 'bg-[#F18D83]',
    nodeClass:
      'border-dashed border-[#F18D83] bg-[#F8F6F0] text-[#172338] hover:border-[#be123c]',
  },
  {
    key: 'Excluded',
    label: 'Excluded',
    dotColor: 'bg-[#B7A6ED]',
    nodeClass:
      'border-[#B7A6ED]/70 bg-[#F8F6F0] text-[#647080] line-through hover:text-[#172338]',
  },
];

function getPointLane(
  point: RequirementPoint,
): 'Confirmed' | 'Unclear' | 'Missing' | 'Excluded' {
  if (point.tags.includes('Excluded')) return 'Excluded';
  return point.status;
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

  const quickActions = [
    {
      view: 'review' as const,
      label: 'Evidence Review',
      desc: 'Annotate original words & verify quotes',
      Icon: FileText,
    },
    {
      view: 'brief' as const,
      label: 'Project Brief',
      desc: 'Living scope document & checklist',
      Icon: FileCheck2,
    },
    {
      view: 'ledger' as const,
      label: 'Evidence Ledger',
      desc: 'Trace provenance & unused text',
      Icon: Shield,
    },
    {
      view: 'questions' as const,
      label: 'Five Questions',
      desc: 'Prioritized clarification queue',
      Icon: HelpCircle,
    },
    {
      view: 'answer-link' as const,
      label: 'Client Link',
      desc: 'Share questions & import replies',
      Icon: Link2,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Editorial Header */}
      <header className="flex flex-col justify-between gap-6 border-b border-[#D8D2C8] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0f766e]">
            Scope Map
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-normal text-[#172338] sm:text-4xl">
            {project.projectType || 'Project Scope'}
          </h1>
          {project.edits.updatedAt && (
            <p className="mt-1.5 font-mono text-[11px] text-[#647080]">
              Last updated {new Date(project.edits.updatedAt).toLocaleString()}
            </p>
          )}
        </div>

        <div className="w-full max-w-xs space-y-2">
          <div className="flex items-center justify-between font-mono text-xs text-[#647080]">
            <span>Scope resolution</span>
            <span className="font-medium text-[#172338]">
              {resolvedCount} / {totalActionable} ({progressPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D8D2C8]">
            <div
              className="h-full bg-[#0f766e] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="font-mono text-[11px] text-[#647080]">
            {confirmedCount} confirmed · {unclearCount} unclear · {missingCount}{' '}
            missing · {excludedCount} excluded
          </p>
        </div>
      </header>

      {/* Main two-column editorial landscape */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Left: Scope Decision Matrix (Lanes) */}
        <section
          aria-label="Scope decision matrix"
          className="space-y-6 lg:col-span-7"
        >
          <div className="flex items-baseline justify-between border-b border-[#D8D2C8] pb-2.5">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#172338]">
              Scope Decision Matrix
            </h2>
            <span className="font-mono text-[11px] text-[#647080]">
              {project.points.length} tracked points
            </span>
          </div>

          <div className="divide-y divide-[#D8D2C8]">
            {LANE_CONFIG.map((lane) => {
              const lanePoints = project.points.filter(
                (p) => getPointLane(p) === lane.key,
              );
              return (
                <div key={lane.key} className="py-4 first:pt-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#647080]">
                    <span
                      className={cn('h-2 w-2 rounded-full', lane.dotColor)}
                      aria-hidden="true"
                    />
                    <span>
                      {lane.label} ({lanePoints.length})
                    </span>
                  </div>

                  {lanePoints.length === 0 ? (
                    <p className="mt-2 text-xs italic text-[#647080]">
                      No items in this lane.
                    </p>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {lanePoints.map((point) => (
                        <button
                          key={point.id}
                          type="button"
                          onClick={() => onInspectInReview(point.id)}
                          className={cn(
                            'inline-flex items-center gap-2 rounded border px-3 py-1.5 text-left font-mono text-[11px] transition-colors',
                            lane.nodeClass,
                          )}
                        >
                          <span>{point.decision}</span>
                          <span className="text-[#647080]">[{point.source}]</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Unresolved Decisions & Workbench Navigation */}
        <div className="space-y-8 border-t border-[#D8D2C8] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <section aria-labelledby="overview-unresolved-heading">
            <h2
              id="overview-unresolved-heading"
              className="font-display text-xl font-normal text-[#172338]"
            >
              Unresolved decisions ({unresolvedDecisions.length})
            </h2>

            {unresolvedDecisions.length === 0 ? (
              <p className="mt-2 text-sm text-[#647080]">
                All extracted decisions are resolved.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#D8D2C8] border-t border-[#D8D2C8]">
                {unresolvedDecisions.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 py-3"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#647080]">
                        {item.status} · {item.type}
                      </span>
                      <p className="mt-0.5 text-sm text-[#172338]">
                        {item.decision}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectInReview(item.id)}
                      className="shrink-0 font-mono text-xs text-[#0f766e] hover:underline"
                    >
                      Inspect
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <nav aria-label="Workspace quick navigation" className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#647080]">
              Workbench Instruments
            </p>
            <ul className="divide-y divide-[#D8D2C8] border-y border-[#D8D2C8]">
              {quickActions.map(({ view, label, desc, Icon }) => (
                <li key={view}>
                  <button
                    type="button"
                    onClick={() => onNavigate(view)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-[#F8F6F0]"
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className="h-4 w-4 shrink-0 text-[#0f766e]"
                        aria-hidden="true"
                      />
                      <div>
                        <span className="block text-sm font-medium text-[#172338]">
                          {label}
                        </span>
                        <span className="block text-xs text-[#647080]">
                          {desc}
                        </span>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[#647080]"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
