import type { EvidenceLedgerEntry } from '../types';

interface ProvenanceMapProps {
  entries: ReadonlyArray<EvidenceLedgerEntry>;
  onSelectEntry: (entryId: string) => void;
  onInspectInReview: (pointId: string) => void;
}

export function ProvenanceMap({
  entries,
  onSelectEntry,
  onInspectInReview,
}: ProvenanceMapProps) {
  const clientCount = entries.filter((e) => e.sourceCategory === 'client').length;
  const devCount = entries.filter((e) => e.sourceCategory === 'developer').length;
  const genCount = entries.filter((e) => e.sourceCategory === 'generated').length;
  const unlinkedCount = entries.filter((e) => e.sourceCategory === 'unlinked').length;

  const confirmedCount = entries.filter((e) => e.briefSection === 'confirmed').length;
  const toBeConfirmedCount = entries.filter(
    (e) => e.briefSection === 'toBeConfirmed',
  ).length;
  const exclusionsCount = entries.filter((e) => e.briefSection === 'exclusions').length;

  const visibleEntries = entries.slice(0, 6);

  return (
    <section
      aria-label="Provenance relationship map"
      className="rounded-lg border border-border bg-midnight p-5 text-surface sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-accent-mint">
          Provenance Flow Map
        </span>
        <span className="font-mono text-[11px] text-surface/60">
          Origin → Brief Section (click any node to inspect)
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 md:items-center">
        {/* Column 1: Origins */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-wider text-surface/55">
            Sources
          </p>
          <div className="rounded border border-accent-mint/30 bg-navy/80 px-3 py-2 font-mono text-xs">
            Client Request ({clientCount})
          </div>
          <div className="rounded border border-sky-400/30 bg-navy/80 px-3 py-2 font-mono text-xs">
            Developer Additions ({devCount})
          </div>
          <div className="rounded border border-amber-400/30 bg-navy/80 px-3 py-2 font-mono text-xs">
            App Clarifications ({genCount})
          </div>
          {unlinkedCount > 0 && (
            <div className="rounded border border-rose-400/40 bg-navy/80 px-3 py-2 font-mono text-xs text-rose-300">
              Unlinked ({unlinkedCount})
            </div>
          )}
        </div>

        {/* Column 2: Active links */}
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-surface/55">
            Mapped Statements
          </p>
          {visibleEntries.length === 0 ? (
            <p className="text-xs text-surface/60">No mapped statements yet.</p>
          ) : (
            visibleEntries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onSelectEntry(entry.id);
                  if (entry.canNavigateToReview && entry.sourcePointId) {
                    onInspectInReview(entry.sourcePointId);
                  }
                }}
                className="flex w-full items-center justify-between gap-2 rounded border border-white/10 bg-navy/60 px-2.5 py-1.5 text-left text-xs text-surface/85 transition-colors hover:border-accent-mint/60 hover:text-surface"
              >
                <span className="truncate">{entry.statement}</span>
                <span className="shrink-0 font-mono text-[10px] text-accent-mint">
                  {entry.sourceCategory}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Column 3: Brief targets */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-wider text-surface/55">
            Project Brief
          </p>
          <div className="rounded border border-accent-mint/30 bg-navy/80 px-3 py-2 font-mono text-xs">
            Confirmed Scope ({confirmedCount})
          </div>
          <div className="rounded border border-amber-400/30 bg-navy/80 px-3 py-2 font-mono text-xs">
            To Be Confirmed ({toBeConfirmedCount})
          </div>
          <div className="rounded border border-rose-400/30 bg-navy/80 px-3 py-2 font-mono text-xs">
            Exclusions ({exclusionsCount})
          </div>
        </div>
      </div>
    </section>
  );
}
