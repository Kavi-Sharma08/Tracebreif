import { useMemo, useState } from 'react';
import { cn } from '../../../lib/utils';
import { ContextualHelpButton } from '../../guide/ContextualHelpButton';
import type { GuideStepId } from '../../guide/guideSteps';
import type { Project, RequirementStatus } from '../../../types';
import type { ProjectBriefData } from '../../brief/types';
import { OriginalRequestPanel } from '../../review/components/OriginalRequestPanel';
import { buildEvidenceLedger } from '../lib/buildEvidenceLedger';
import type { ProvenanceSourceCategory } from '../types';
import { EvidenceLedgerItem } from './EvidenceLedgerItem';
import { EvidenceLedgerSummary } from './EvidenceLedgerSummary';
import { ProvenanceMap } from './ProvenanceMap';
import { UnusedEvidencePanel } from './UnusedEvidencePanel';

type SourceFilter = 'all' | ProvenanceSourceCategory;
type StatusFilter = 'all' | RequirementStatus | 'excluded';

interface EvidenceLedgerProps {
  project: Project;
  brief: ProjectBriefData | null;
  onInspectInReview: (pointId: string) => void;
  onStartNewRequest: () => void;
  onOpenGuideStep?: (stepId: GuideStepId) => void;
}

const SOURCE_FILTERS: ReadonlyArray<{ key: SourceFilter; label: string }> = [
  { key: 'all', label: 'All sources' },
  { key: 'client', label: 'Client evidence' },
  { key: 'developer', label: 'Developer-added' },
  { key: 'generated', label: 'App-generated' },
  { key: 'unlinked', label: 'Unlinked' },
];

const STATUS_FILTERS: ReadonlyArray<{ key: StatusFilter; label: string }> = [
  { key: 'all', label: 'All statuses' },
  { key: 'Confirmed', label: 'Confirmed' },
  { key: 'Unclear', label: 'Unclear' },
  { key: 'Missing', label: 'Missing' },
  { key: 'excluded', label: 'Excluded' },
];

export function EvidenceLedger({
  project,
  brief,
  onInspectInReview,
  onStartNewRequest,
  onOpenGuideStep,
}: EvidenceLedgerProps) {
  const ledger = useMemo(
    () => buildEvidenceLedger(project, brief),
    [project, brief],
  );

  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(
    () => ledger.entries[0]?.id ?? null,
  );

  const filteredEntries = useMemo(() => {
    return ledger.entries.filter((entry) => {
      if (sourceFilter !== 'all' && entry.sourceCategory !== sourceFilter) {
        return false;
      }
      if (statusFilter === 'excluded') {
        return entry.tags.includes('Excluded');
      }
      if (statusFilter !== 'all' && entry.requirementStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [ledger.entries, sourceFilter, statusFilter]);

  const selectedEntry =
    ledger.entries.find((e) => e.id === selectedEntryId) ?? null;

  const selectedPointForHighlight = selectedEntry?.sourcePointId
    ? project.points.find((p) => p.id === selectedEntry.sourcePointId) ?? null
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#D8D2C8] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0f766e]">
            Evidence Ledger
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-normal text-[#172338] sm:text-4xl">
            Provenance of every brief statement
          </h1>
          <p className="mt-2 text-sm text-[#647080]">
            Verify where each statement originated, inspect supporting client
            quotes in context, and review unused request content.
          </p>
        </div>
        {onOpenGuideStep && (
          <ContextualHelpButton
            stepId="evidence-ledger"
            onOpenGuideStep={onOpenGuideStep}
          />
        )}
      </div>

      <EvidenceLedgerSummary summary={ledger.summary} />

      <ProvenanceMap
        entries={ledger.entries}
        onSelectEntry={setSelectedEntryId}
        onInspectInReview={onInspectInReview}
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <OriginalRequestPanel
            request={project.request}
            projectType={project.projectType}
            selectedPoint={selectedPointForHighlight}
            onStartNewRequest={onStartNewRequest}
          />
        </div>

        <div className="space-y-6 lg:col-span-7">
          {/* Filters */}
          <div className="space-y-3 border border-[#D8D2C8] bg-[#F8F6F0] p-4">
            <div
              role="group"
              aria-label="Filter by source category"
              className="flex flex-wrap gap-1.5"
            >
              {SOURCE_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={sourceFilter === f.key}
                  onClick={() => setSourceFilter(f.key)}
                  className={cn(
                    'border px-2.5 py-1 font-mono text-xs transition-colors',
                    sourceFilter === f.key
                      ? 'border-[#10192B] bg-[#10192B] text-[#F8F6F0]'
                      : 'border-[#D8D2C8] bg-[#F1EEE6] text-[#647080] hover:text-[#172338]',
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Filter by requirement status"
              className="flex flex-wrap gap-1.5"
            >
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={statusFilter === f.key}
                  onClick={() => setStatusFilter(f.key)}
                  className={cn(
                    'rounded border px-2.5 py-1 font-mono text-xs transition-colors',
                    statusFilter === f.key
                      ? 'border-accent bg-accent text-white'
                      : 'border-border bg-surface text-ink-muted hover:text-ink',
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ledger items */}
          <div aria-label="Evidence ledger items" className="space-y-3">
            {filteredEntries.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-surface-elevated p-6 text-center text-sm text-ink-muted">
                No ledger entries match the selected filters.
              </div>
            ) : (
              filteredEntries.map((entry) => (
                <EvidenceLedgerItem
                  key={entry.id}
                  entry={entry}
                  isSelected={selectedEntry?.id === entry.id}
                  onSelect={() => setSelectedEntryId(entry.id)}
                  onInspectInReview={onInspectInReview}
                />
              ))
            )}
          </div>

          <UnusedEvidencePanel
            items={ledger.unusedEvidence}
            onInspectInReview={onInspectInReview}
          />
        </div>
      </div>
    </div>
  );
}
