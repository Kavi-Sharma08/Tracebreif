import { CheckSquare, ClipboardList, FileSearch, MessageSquareMore } from 'lucide-react';
import { motion } from 'motion/react';

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Paste the request',
    description: 'Start with the client’s original message.',
    note: 'Preserves the exact wording as the single source of truth.',
    icon: ClipboardList,
  },
  {
    number: '02',
    title: 'Review the evidence',
    description:
      'See what is confirmed, unclear, and missing. Every extracted point must be checked against the original wording.',
    note: 'Nothing is silently assumed without a traceable quote.',
    icon: FileSearch,
  },
  {
    number: '03',
    title: 'Build the brief',
    description:
      'Turn confirmed requirements into an editable project brief and checklist.',
    note: 'You stay in full control of what enters the final scope.',
    icon: CheckSquare,
  },
  {
    number: '04',
    title: 'Ask the right questions',
    description:
      'Identify the most important unresolved decisions and share questions with the client.',
    note: 'Focused clarification before a single line of code is written.',
    icon: MessageSquareMore,
  },
] as const;

export function WorkflowSection() {
  return (
    <section
      id="how-it-works"
      className="bg-surface-muted/60 text-ink"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            How It Works
          </p>
          <h2 className="mt-4 font-display text-3xl font-normal leading-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            From a vague message to a shared understanding.
          </h2>
        </motion.div>

        <div className="relative mt-14">
          {/* Editorial vertical spine on md+ */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-5 top-4 hidden w-px bg-border md:block"
          />

          <ol className="space-y-8 md:space-y-10">
            {WORKFLOW_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.li
                  key={step.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start md:gap-8"
                >
                  <div className="flex items-center gap-4 md:col-span-4">
                    <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface-elevated font-mono text-xs font-medium text-accent">
                      {step.number}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                      <h3 className="font-display text-2xl font-normal text-ink">
                        {step.title}
                      </h3>
                    </div>
                  </div>

                  <div className="border-l-2 border-accent/30 pl-4 md:col-span-8 md:border-l-0 md:border-b md:border-border md:pb-8 md:pl-0">
                    <p className="text-base leading-relaxed text-ink">
                      {step.description}
                    </p>
                    <p className="mt-2 font-mono text-xs text-ink-subtle">
                      {step.note}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
