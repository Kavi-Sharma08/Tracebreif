import type { Project, RequirementType } from '../../../types';
import type { BriefItem, ProjectBriefData } from '../types';

const CATEGORY_LABELS: Record<RequirementType, string> = {
  deliverable: 'Deliverables',
  feature: 'Features',
  constraint: 'Constraints',
  date: 'Timeline',
  responsibility: 'Responsibilities',
};

const CATEGORY_ORDER: RequirementType[] = [
  'deliverable',
  'feature',
  'constraint',
  'date',
  'responsibility',
];

interface ProjectBriefPrintViewProps {
  project: Project;
  brief: ProjectBriefData;
}

function PrintItemRow({ item }: { item: BriefItem }) {
  return (
    <li className="tb-print-avoid-break flex items-start justify-between gap-3 border-b border-[#e2ddd5] py-2 text-[10.5pt] leading-[1.45] text-[#0f172a] last:border-b-0">
      <span className="break-words">{item.text}</span>
      <span className="flex shrink-0 items-center gap-1.5 font-mono text-[8pt] uppercase tracking-wider text-[#475569]">
        {item.sourceType === 'developer' && (
          <span className="rounded border border-sky-700/30 bg-sky-50 px-1.5 py-0.5 text-sky-900">
            Developer-added
          </span>
        )}
        {item.origin === 'custom' && (
          <span className="rounded border border-[#cbd5e1] bg-[#f2efe9] px-1.5 py-0.5 text-[#475569]">
            Custom
          </span>
        )}
        {item.isEdited && (
          <span className="rounded border border-[#cbd5e1] bg-[#f2efe9] px-1.5 py-0.5 text-[#64748b]">
            Edited
          </span>
        )}
      </span>
    </li>
  );
}

export function ProjectBriefPrintView({
  project,
  brief,
}: ProjectBriefPrintViewProps) {
  const formattedDate = new Date(brief.updatedAt).toLocaleDateString(
    undefined,
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
  );

  const uncategorizedConfirmed = brief.confirmedItems.filter(
    (i) => !i.category || !CATEGORY_ORDER.includes(i.category),
  );

  return (
    <article
      aria-label="Printable Project Brief"
      className="tb-print-only mx-auto max-w-[190mm] pb-12 text-[#0f172a]"
    >
      {/* Page 1 Header: TraceBrief Branding */}
      <header className="tb-print-avoid-break flex items-center justify-between border-b-2 border-[#0b132b] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded border border-[#2dd4bf] bg-[#0b132b] font-mono text-xs font-semibold text-[#2dd4bf]">
            TB
          </span>
          <div>
            <span className="font-display text-lg font-medium text-[#0b132b]">
              TraceBrief
            </span>
            <span className="ml-2 font-mono text-[8.5pt] uppercase tracking-[0.16em] text-[#0f766e]">
              Scope Document
            </span>
          </div>
        </div>
        <span className="font-mono text-[8.5pt] text-[#475569]">
          Updated {formattedDate}
        </span>
      </header>

      {/* Project Overview */}
      <section className="tb-print-avoid-break mt-5 rounded-md border border-[#cbd5e1] bg-white p-4">
        <p className="font-mono text-[8.5pt] uppercase tracking-[0.16em] text-[#0f766e]">
          {brief.sectionHeadings.overview}
        </p>
        <h1 className="tb-print-heading mt-1 font-display text-[22pt] font-normal leading-tight text-[#0b132b]">
          {brief.title}
        </h1>
        <p className="mt-2 text-[10.5pt] leading-[1.55] text-[#475569]">
          {brief.summary}
        </p>
        {project.request && (
          <blockquote className="mt-3 rounded border-l-2 border-[#0f766e] bg-[#faf8f5] px-3 py-2 text-[9.5pt] leading-[1.45] text-[#475569]">
            <span className="block font-mono text-[7.5pt] uppercase tracking-wider text-[#64748b]">
              Original Client Request
            </span>
            <span className="mt-0.5 block break-words">
              &ldquo;{project.request}&rdquo;
            </span>
          </blockquote>
        )}
      </section>

      {/* Confirmed Scope (grouped by type, keeping Responsibilities separate) */}
      <section className="mt-5 rounded-md border border-[#cbd5e1] bg-white p-4">
        <div className="tb-print-heading flex items-center justify-between border-b border-[#e2ddd5] pb-2">
          <h2 className="font-display text-[15pt] font-normal text-[#0b132b]">
            {brief.sectionHeadings.confirmed}
          </h2>
          <span className="rounded border border-teal-700/30 bg-teal-50 px-2 py-0.5 font-mono text-[8pt] uppercase tracking-wider text-teal-900">
            Verified Scope
          </span>
        </div>

        {brief.confirmedItems.length === 0 ? (
          <p className="mt-2 text-[10pt] text-[#475569]">
            No requirements are confirmed yet.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {CATEGORY_ORDER.map((cat) => {
              const group = brief.confirmedItems.filter(
                (i) => i.category === cat,
              );
              if (group.length === 0) return null;
              return (
                <div key={cat}>
                  <h3 className="tb-print-heading font-mono text-[8.5pt] uppercase tracking-[0.14em] text-[#0f766e]">
                    {CATEGORY_LABELS[cat]}
                  </h3>
                  <ul className="mt-1">
                    {group.map((item) => (
                      <PrintItemRow key={item.id} item={item} />
                    ))}
                  </ul>
                </div>
              );
            })}
            {uncategorizedConfirmed.length > 0 && (
              <div>
                <h3 className="tb-print-heading font-mono text-[8.5pt] uppercase tracking-[0.14em] text-[#475569]">
                  Additional Scope
                </h3>
                <ul className="mt-1">
                  {uncategorizedConfirmed.map((item) => (
                    <PrintItemRow key={item.id} item={item} />
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Items to Be Confirmed */}
      <section className="mt-5 rounded-md border border-[#cbd5e1] bg-white p-4">
        <div className="tb-print-heading flex items-center justify-between border-b border-[#e2ddd5] pb-2">
          <h2 className="font-display text-[15pt] font-normal text-[#0b132b]">
            {brief.sectionHeadings.toBeConfirmed}
          </h2>
          <span className="rounded border border-amber-700/30 bg-amber-50 px-2 py-0.5 font-mono text-[8pt] uppercase tracking-wider text-amber-900">
            To be confirmed
          </span>
        </div>

        {brief.toBeConfirmedItems.length === 0 ? (
          <p className="mt-2 text-[10pt] text-[#475569]">
            No unresolved items remain.
          </p>
        ) : (
          <ul className="mt-2">
            {brief.toBeConfirmedItems.map((item) => (
              <PrintItemRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </section>

      {/* Exclusions */}
      <section className="mt-5 rounded-md border border-[#cbd5e1] bg-white p-4">
        <div className="tb-print-heading flex items-center justify-between border-b border-[#e2ddd5] pb-2">
          <h2 className="font-display text-[15pt] font-normal text-[#0b132b]">
            {brief.sectionHeadings.exclusions}
          </h2>
          <span className="rounded border border-rose-300 bg-rose-50 px-2 py-0.5 font-mono text-[8pt] uppercase tracking-wider text-rose-900">
            Excluded
          </span>
        </div>

        {brief.exclusionItems.length === 0 ? (
          <p className="mt-2 text-[10pt] text-[#475569]">
            No explicit exclusions recorded.
          </p>
        ) : (
          <ul className="mt-2">
            {brief.exclusionItems.map((item) => (
              <PrintItemRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </section>

      {/* Project Checklist */}
      <section className="mt-5 rounded-md border border-[#cbd5e1] bg-white p-4">
        <div className="tb-print-heading flex items-center justify-between border-b border-[#e2ddd5] pb-2">
          <h2 className="font-display text-[15pt] font-normal text-[#0b132b]">
            {brief.sectionHeadings.checklist}
          </h2>
          <span className="font-mono text-[8pt] text-[#475569]">
            {brief.checklist.filter((t) => t.completed).length} /{' '}
            {brief.checklist.length} completed
          </span>
        </div>

        {brief.checklist.length === 0 ? (
          <p className="mt-2 text-[10pt] text-[#475569]">
            No checklist tasks yet.
          </p>
        ) : (
          <ul className="mt-2">
            {brief.checklist.map((task) => (
              <li
                key={task.id}
                className="tb-print-avoid-break flex items-start gap-2.5 border-b border-[#e2ddd5] py-2 text-[10.5pt] leading-[1.45] last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border font-mono text-[8.5pt] ${
                    task.completed
                      ? 'border-[#0f766e] bg-[#0f766e] text-white'
                      : 'border-[#94a3b8] bg-white text-transparent'
                  }`}
                >
                  ✓
                </span>
                <span
                  className={`break-words ${
                    task.completed
                      ? 'text-[#64748b] line-through'
                      : 'text-[#0f172a]'
                  }`}
                >
                  {task.text}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Print Footer */}
      <footer className="tb-print-footer font-mono">
        <span>TraceBrief · Nothing invented. Nothing dropped. Nothing silently assumed.</span>
        <span>{brief.title}</span>
      </footer>
    </article>
  );
}
