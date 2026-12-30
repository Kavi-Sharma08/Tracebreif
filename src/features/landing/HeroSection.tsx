import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { RequestTransformationVisual } from './RequestTransformationVisual';

export function HeroSection() {
  const scrollToWorkflow = () => {
    const target = document.getElementById('how-it-works');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-midnight text-surface"
    >
      <div className="mx-auto max-w-6xl px-6 pb-20 pt-14 sm:pt-20 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 lg:pt-4"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-mint">
              Nothing invented · Nothing dropped · Nothing silently assumed
            </p>

            <h1 className="mt-6 font-display text-4xl font-normal leading-[1.08] tracking-tight text-surface sm:text-5xl lg:text-6xl">
              Your client&apos;s words.
              <br />
              <span className="italic text-accent-mint">Your project&apos;s clarity.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-surface/75 sm:text-lg">
              Turn vague requests into clear project briefs. Know what&apos;s
              confirmed, what&apos;s unclear, and what&apos;s still missing — before
              writing a single line of code.
            </p>

            <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                to="/app"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-mint"
              >
                Turn a request into a brief
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToWorkflow();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-white/20 px-6 py-3.5 text-sm font-medium text-surface/90 transition-colors hover:border-accent-mint/60 hover:text-accent-mint focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-mint"
              >
                See how it works
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-10 border-t border-white/10 pt-6">
              <p className="font-mono text-xs text-surface/55">
                Built for freelancers, student developers, and small teams.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <RequestTransformationVisual />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
