import { ArrowRight } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { EvidenceLedgerEntry } from '../types';

interface ProvenanceMapProps {
  entries: ReadonlyArray<EvidenceLedgerEntry>;
  onSelectEntry: (entryId: string) => void;
  onInspectInReview: (pointId: string) => void;
}

const SECTION_LABELS: Record<EvidenceLedgerEntry['briefSection'], string> = {
  confirmed: 'Confirmed Scope',
  toBeConfirmed: 'To Be Confirmed',
  exclusions: 'Exclusions',
};

const SOURCE_LABELS: Record<EvidenceLedgerEntry['sourceCategory'], string> = {
  client: 'Client quote',
  developer: 'Developer note',
  generated: 'App clarification',
  unlinked: 'Unlinked',
};

const DESTINATION_TONE: Record<EvidenceLedgerEntry['briefSection'], string> = {
  confirmed: 'bg-[#DDF2E9] text-[#24334A] border-[#087A68]/30',
  toBeConfirmed: 'bg-[#F8EBCB] text-[#24334A] border-[#b45309]/30',
  exclusions: 'bg-[#EEE8F7] text-[#24334A] border-[#7c3aed]/30',
};

export function ProvenanceMap({
  entries,
  onSelectEntry,
  onInspectInReview,
}: ProvenanceMapProps) {
  const clientCount = entries.filter((e) => e.sourceCategory === 'client').length;
  const devCount = entries.filter((e) => e.sourceCategory === 'developer').length;
  const genCount = entries.filter((e) => e.sourceCategory === 'generated').length;
  const unlinkedCount = entries.filter((e) => e.sourceCategory === 'unlinked').length;

  const visibleEntries = entries.slice(0, 8);

  return (
    <section
      aria-label="Traceability register"
      className="border border-[#D8D2C8] bg-[#F7F4EC] p-5 text-[#24334A] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D2C8] pb-3.5">
        <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#087A68]">
          Traceability Register
        </span>
        <span className="font-mono text-[11px] text-[#647080]">
          {clientCount} client · {devCount} developer · {genCount} app
          {unlinkedCount > 0 ? ` · ${unlinkedCount} unlinked` : ''}
        </span>
      </div>

      {visibleEntries.length === 0 ? (
        <p className="mt-4 text-sm text-[#647080]">
          No brief statements mapped yet.
        </p>
      ) : (
        <div className="mt-3 divide-y divide-[#D8D2C8]">
          <div className="hidden grid-cols-12 gap-4 pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#647080] md:grid">
            <span className="col-span-4">Original source</span>
            <span className="col-span-5">Extracted requirement</span>
            <span className="col-span-3 text-right">Project destination</span>
          </div>

          {visibleEntries.map((entry) => {
            const sourcePreview =
              entry.sourceCategory === 'client' && entry.quote
                ? `“${entry.quote}”`
                : SOURCE_LABELS[entry.sourceCategory];

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onSelectEntry(entry.id);
                  if (entry.canNavigateToReview && entry.sourcePointId) {
                    onInspectInReview(entry.sourcePointId);
                  }
                }}
                className="grid w-full grid-cols-1 items-center gap-2 py-3 text-left transition-colors hover:bg-[#EEEBE2]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68] md:grid-cols-12 md:gap-4"
              >
                {/* Source phrase */}
                <div className="flex items-center gap-2 md:col-span-4">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#087A68]">
                    {entry.sourcePointId ?? '—'}
                  </span>
                  <span className="truncate text-xs text-[#647080]">
                    {sourcePreview}
                  </span>
                </div>

                {/* Extracted requirement */}
                <div className="flex items-center gap-2 md:col-span-5">
                  <ArrowRight
                    className="hidden h-3.5 w-3.5 shrink-0 text-[#647080] md:inline"
                    aria-hidden="true"
                  />
                  <span className="truncate text-sm font-medium text-[#24334A]">
                    {entry.statement}
                  </span>
                </div>

                {/* Destination */}
                <div className="flex items-center justify-start gap-2 md:col-span-3 md:justify-end">
                  <ArrowRight
                    className="hidden h-3.5 w-3.5 shrink-0 text-[#647080] md:inline"
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      'border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider',
                      DESTINATION_TONE[entry.briefSection],
                    )}
                  >
                    {SECTION_LABELS[entry.briefSection]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
