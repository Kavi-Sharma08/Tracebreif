import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { CapabilityVisual, type CapabilityVisualKind } from './CapabilityVisual';

interface CapabilityItem {
  number: string;
  name: string;
  headline: string;
  description: string;
  annotation: string;
  visual: CapabilityVisualKind;
}

const CAPABILITIES: ReadonlyArray<CapabilityItem> = [
  {
    number: '01',
    name: 'Evidence Review',
    headline: 'Every requirement checked against exact client words.',
    description:
      'Split-screen inspection highlights verified character spans in the original request, separates Confirmed from Unclear and Missing, and keeps developer overrides auditable.',
    annotation: 'Deterministic verification · Offset-accurate',
    visual: 'review',
  },
  {
    number: '02',
    name: 'Project Brief',
    headline: 'An editable deliverable that never hides uncertainty.',
    description:
      'Generates grouped scope, unresolved items, exclusions, and an actionable checklist. Manual edits and checklist progress survive regeneration.',
    annotation: 'Markdown copy · Safe sync',
    visual: 'brief',
  },
  {
    number: '03',
    name: 'Evidence Ledger',
    headline: 'Full provenance for every line in your scope.',
    description:
      'Maps every brief statement to client evidence, developer additions, or application-generated clarifications—and surfaces unused request segments.',
    annotation: 'Zero silent assumptions',
    visual: 'ledger',
  },
  {
    number: '04',
    name: 'Five Questions',
    headline: 'Ask the five decisions that matter most.',
    description:
      'Scores unresolved items deterministically across Effort, Timeline, Cost, and Dependency (0–12) so clients answer high-impact questions first.',
    annotation: 'E + T + C + D priority engine',
    visual: 'questions',
  },
  {
    number: '05',
    name: 'Client Answer Link',
    headline: 'No-login client clarification with deterministic approval.',
    description:
      'Shares compressed questions via URL fragment, collects a portable reply code, and previews every proposed update for explicit developer approval.',
    annotation: 'No-login · Explicit approval',
    visual: 'answer-link',
  },
];

export function CapabilitiesSection() {
  return (
    <section
      id="why-tracebrief"
      aria-labelledby="capabilities-heading"
      className="relative border-y border-white/10 bg-[#0B1220] text-[#F8FAFC]"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(94, 234, 212, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(94, 234, 212, 0.035) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    >
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-28 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#5EEAD4]">
              Product Capabilities
            </p>
            <h2
              id="capabilities-heading"
              className="mt-4 font-display text-3xl font-normal leading-tight text-[#F8FAFC] sm:text-4xl lg:text-[2.9rem]"
            >
              Five instruments. One shared truth.
            </h2>
          </div>

          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#5EEAD4]/40 bg-[#111A2E] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#5EEAD4] transition-colors hover:border-[#5EEAD4] hover:bg-[#5EEAD4]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5EEAD4] md:self-end"
          >
            Open workspace
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y divide-white/10">
          {CAPABILITIES.map((cap, idx) => {
            const isEven = idx % 2 === 1;
            return (
              <motion.article
                key={cap.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.38, delay: idx * 0.04 }}
                className="group grid grid-cols-1 gap-8 py-12 transition-colors md:grid-cols-12 md:items-center md:gap-10"
              >
                {/* Text column */}
                <div
                  className={cn(
                    'space-y-4 md:col-span-7',
                    isEven ? 'md:order-2' : 'md:order-1',
                  )}
                >
                  <div className="flex flex-wrap items-baseline gap-4">
                    <span className="font-mono text-2xl font-medium tracking-tight text-[#5EEAD4] sm:text-3xl">
                      {cap.number}
                    </span>
                    <h3 className="font-display text-2xl font-normal text-[#F8FAFC] transition-colors group-hover:text-[#5EEAD4] sm:text-3xl">
                      {cap.name}
                    </h3>
                  </div>

                  <p className="text-lg font-medium leading-snug text-[#F8FAFC]">
                    {cap.headline}
                  </p>

                  <p className="max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                    {cap.description}
                  </p>

                  <div className="pt-1">
                    <span className="inline-block rounded border border-[#5EEAD4]/30 bg-[#111A2E] px-3 py-1 font-mono text-[11px] tracking-wide text-[#5EEAD4]">
                      {cap.annotation}
                    </span>
                  </div>
                </div>

                {/* Custom visual column */}
                <div
                  className={cn(
                    'md:col-span-5',
                    isEven ? 'md:order-1' : 'md:order-2',
                  )}
                >
                  <div className="rounded-lg border border-white/10 bg-[#0F172A]/80 p-2 transition-colors group-hover:border-[#5EEAD4]/40">
                    <CapabilityVisual kind={cap.visual} />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
