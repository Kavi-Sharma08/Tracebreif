import type { EvidenceLedgerSummaryData } from '../types';

export function EvidenceLedgerSummary({
  summary,
}: {
  summary: EvidenceLedgerSummaryData;
}) {
  const metrics = [
    { label: 'Brief statements', value: summary.briefStatements },
    { label: 'Client-supported', value: summary.clientSupported },
    { label: 'Developer-added', value: summary.developerAdded },
    { label: 'App-generated', value: summary.applicationGenerated },
    { label: 'Unresolved', value: summary.unresolvedEvidence },
    { label: 'Unused request', value: summary.unusedEvidence },
  ] as const;

  return (
    <dl
      aria-label="Evidence Ledger summary"
      className="grid grid-cols-2 divide-y divide-border rounded-lg border border-border bg-surface-elevated sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0"
    >
      {metrics.map((metric) => (
        <div key={metric.label} className="px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
            {metric.label}
          </dt>
          <dd className="mt-1 font-display text-2xl font-normal text-ink">
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
