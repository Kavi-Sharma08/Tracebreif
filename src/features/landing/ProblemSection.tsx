import { motion } from 'motion/react';

const UNRESOLVED_QUESTIONS = [
  {
    index: '01',
    question: 'What exactly needs to be built?',
    detail: 'A single landing page, a multi-page site, or a full ordering flow?',
  },
  {
    index: '02',
    question: 'Which features are essential?',
    detail: 'Separating what was actually asked for from what was only implied.',
  },
  {
    index: '03',
    question: 'What does "modern" or "quickly" actually mean?',
    detail: 'Subjective adjectives hide timelines, visual direction, and effort.',
  },
  {
    index: '04',
    question: 'Who provides the content?',
    detail: 'Copy, product photos, pricing, and legal pages often stall launch.',
  },
  {
    index: '05',
    question: 'When is the project considered complete?',
    detail: 'Agreed acceptance criteria protect both the developer and the client.',
  },
] as const;

export function ProblemSection() {
  return (
    <section
      id="product"
      className="border-b border-border bg-surface text-ink"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              The Problem
            </p>
            <h2 className="mt-4 font-display text-3xl font-normal leading-tight text-ink sm:text-4xl lg:text-[2.75rem]">
              Most projects don&apos;t fail because of code.
            </h2>
            <p className="mt-5 font-display text-xl italic leading-snug text-ink-muted sm:text-2xl">
              They fail because two people understood the same sentence differently.
            </p>
            <p className="mt-6 text-base leading-relaxed text-ink-muted">
              Client requests are rarely written as specifications. Important
              decisions are left implied, postponed, or buried inside casual
              messages — creating silent scope gaps before work even starts.
            </p>
          </motion.div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-border border-y border-border">
              {UNRESOLVED_QUESTIONS.map((item, i) => (
                <motion.div
                  key={item.index}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.35,
                    delay: i * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                >
                  <span className="font-mono text-xs text-accent sm:col-span-2">
                    {item.index}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-xl font-normal text-ink sm:text-2xl">
                      {item.question}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {item.detail}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
