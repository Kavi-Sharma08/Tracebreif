import type { ProjectBriefData } from '../types';

export function ScopeBlueprintVisual({ brief }: { brief: ProjectBriefData }) {
  const completedTasks = brief.checklist.filter((t) => t.completed).length;
  const totalTasks = brief.checklist.length;

  return (
    <section
      aria-label="Scope blueprint structure"
      className="rounded-lg border border-border bg-midnight p-4 text-surface sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-mint">
          Scope Blueprint Architecture
        </span>
        <span className="font-mono text-[11px] text-surface/65">
          {brief.confirmedItems.length} confirmed · {brief.toBeConfirmedItems.length} open · {brief.exclusionItems.length} excluded
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded border border-accent-mint/35 bg-navy/80 p-3">
          <span className="block font-mono text-[10px] uppercase text-accent-mint">
            Confirmed Scope
          </span>
          <span className="mt-1 block font-display text-2xl text-surface">
            {brief.confirmedItems.length}
          </span>
        </div>
        <div className="rounded border border-amber-400/35 bg-navy/80 p-3">
          <span className="block font-mono text-[10px] uppercase text-amber-300">
            To Be Confirmed
          </span>
          <span className="mt-1 block font-display text-2xl text-surface">
            {brief.toBeConfirmedItems.length}
          </span>
        </div>
        <div className="rounded border border-white/15 bg-navy/80 p-3">
          <span className="block font-mono text-[10px] uppercase text-surface/70">
            Exclusions
          </span>
          <span className="mt-1 block font-display text-2xl text-surface">
            {brief.exclusionItems.length}
          </span>
        </div>
        <div className="rounded border border-white/15 bg-navy/80 p-3">
          <span className="block font-mono text-[10px] uppercase text-surface/70">
            Checklist
          </span>
          <span className="mt-1 block font-display text-2xl text-surface">
            {completedTasks}/{totalTasks}
          </span>
        </div>
      </div>
    </section>
  );
}
