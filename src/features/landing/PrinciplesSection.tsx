import { motion } from 'motion/react';

const PRINCIPLES = [
  {
    number: '01',
    title: 'Evidence over assumptions',
    description:
      "Every confirmed requirement must be supported by the client's actual words.",
  },
  {
    number: '02',
    title: 'Questions that matter',
    description:
      'Prioritise unresolved decisions instead of overwhelming clients with endless questions.',
  },
  {
    number: '03',
    title: 'Human approval',
    description:
      'The developer reviews the brief and client responses before accepting scope changes.',
  },
] as const;

export function PrinciplesSection() {
  return (
    <section
      id="why-tracebrief"
      className="bg-navy text-surface"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-mint">
              Why TraceBrief
            </p>
            <h2 className="mt-4 font-display text-3xl font-normal leading-tight text-surface sm:text-4xl lg:text-[2.75rem]">
              Three principles behind every brief.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-surface/70">
            Designed to keep developers and clients aligned without hiding
            uncertainty behind automated guesses.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 divide-y divide-white/15 md:grid-cols-3 md:divide-x md:divide-y-0">
          {PRINCIPLES.map((principle, index) => (
            <motion.article
              key={principle.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.4,
                delay: index * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="py-8 md:px-8 md:py-10 md:first:pl-0 md:last:pr-0"
            >
              <span className="font-mono text-xs tracking-widest text-accent-mint">
                {principle.number}
              </span>
              <h3 className="mt-5 font-display text-2xl font-normal text-surface">
                {principle.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-surface/75">
                {principle.description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
