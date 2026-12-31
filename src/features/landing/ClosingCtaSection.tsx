import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export function ClosingCtaSection() {
  return (
    <section className="border-b border-border bg-surface text-ink">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            The Scope Observatory
          </p>
          <h2 className="mt-5 font-display text-4xl font-normal leading-[1.1] text-ink sm:text-5xl">
            Good projects begin with clear decisions.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink-muted sm:text-lg">
            Start with the client&apos;s words. End with an evidence-backed
            brief everyone can build from.
          </p>
          <div className="mt-9 flex justify-center">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-md bg-midnight px-7 py-4 text-sm font-medium text-surface transition-colors hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Build your first project brief
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
