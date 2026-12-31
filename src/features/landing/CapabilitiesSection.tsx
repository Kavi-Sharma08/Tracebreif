import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';

const CAPABILITIES = [
  {
    number: '01',
    name: 'Evidence Review',
    headline: 'Every requirement checked against exact client words.',
    description:
      'Split-screen inspection highlights verified character spans in the original request, separates Confirmed from Unclear and Missing, and keeps developer overrides auditable.',
    annotation: 'Deterministic verification · Offset-accurate',
  },
  {
    number: '02',
    name: 'Project Brief',
    headline: 'An editable deliverable that never hides uncertainty.',
    description:
      'Generates grouped scope, unresolved items, exclusions, and an actionable checklist. Manual edits and checklist progress survive regeneration.',
    annotation: 'Markdown copy · Safe sync',
  },
  {
    number: '03',
    name: 'Evidence Ledger',
    headline: 'Full provenance for every line in your scope.',
    description:
      'Maps every brief statement to client evidence, developer additions, or application-generated clarifications—and surfaces unused request segments.',
    annotation: 'Zero silent assumptions',
  },
  {
    number: '04',
    name: 'Five Questions',
    headline: 'Ask the five decisions that matter most.',
    description:
      'Scores unresolved items deterministically across Effort, Timeline, Cost, and Dependency (0–12) so clients answer high-impact questions first.',
    annotation: 'E + T + C + D priority engine',
  },
  {
    number: '05',
    name: 'Client Answer Link',
    headline: 'No-login client clarification with deterministic approval.',
    description:
      'Shares compressed questions via URL fragment, collects a portable reply code, and previews every proposed update for explicit developer approval.',
    annotation: 'No account · No second AI guess',
  },
] as const;

export function CapabilitiesSection() {
  return (
    <section
      id="why-tracebrief"
      aria-labelledby="capabilities-heading"
      className="border-b border-border bg-surface-muted/50 text-ink"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Product Capabilities
            </p>
            <h2
              id="capabilities-heading"
              className="mt-4 font-display text-3xl font-normal leading-tight text-ink sm:text-4xl lg:text-[2.75rem]"
            >
              Five instruments. One shared truth.
            </h2>
          </div>

          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 self-start font-mono text-xs uppercase tracking-wider text-accent underline underline-offset-4 hover:text-ink md:self-end"
          >
            Open workspace
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y divide-border">
          {CAPABILITIES.map((cap, idx) => (
            <motion.article
              key={cap.number}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-baseline"
            >
              <div className="flex items-baseline gap-4 md:col-span-4">
                <span className="font-mono text-xs tracking-widest text-accent">
                  {cap.number}
                </span>
                <h3 className="font-display text-2xl font-normal text-ink sm:text-3xl">
                  {cap.name}
                </h3>
              </div>

              <div className="md:col-span-5">
                <p className="text-base font-medium text-ink">{cap.headline}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {cap.description}
                </p>
              </div>

              <div className="md:col-span-3 md:text-right">
                <span className="inline-block rounded border border-border bg-surface-elevated px-2.5 py-1 font-mono text-[11px] text-ink-subtle">
                  {cap.annotation}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
