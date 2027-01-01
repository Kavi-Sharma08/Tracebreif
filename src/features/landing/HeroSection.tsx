import { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { RequestTransformationVisual } from './RequestTransformationVisual';

const TraceScene = lazy(() =>
  import('./TraceScene').then((m) => ({
    default: m.TraceScene,
  })),
);

const TECHNICAL_ANNOTATIONS = [
  'Evidence verified',
  'Decisions classified',
  'Scope structured',
  'Human approved',
] as const;

export function HeroSection() {
  const [showBakeryExample, setShowBakeryExample] = useState(false);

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
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-12 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 lg:pt-2"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-mint">
              The Scope Observatory · Nothing invented, dropped, or assumed
            </p>

            <h1 className="mt-5 font-display text-4xl font-normal leading-[1.06] tracking-tight text-surface sm:text-5xl lg:text-[3.75rem]">
              From vague requests
              <br />
              <span className="italic text-accent-mint">
                to clear commitments.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-surface/75 sm:text-lg">
              Turn scattered client instructions into an evidence-backed project
              scope. Every decision has a source. Every uncertainty stays
              visible.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                to="/app"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-mint"
              >
                Start with a request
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
                Explore how it works
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <ul
              aria-label="Core verification guarantees"
              className="mt-9 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-white/10 pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-surface/65 sm:grid-cols-4"
            >
              {TECHNICAL_ANNOTATIONS.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-mint"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-3 lg:col-span-6"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-surface/60">
                {showBakeryExample
                  ? 'Illustrative Request Breakdown'
                  : 'Interactive Scope Engine'}
              </span>
              <button
                type="button"
                onClick={() => setShowBakeryExample((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-navy/80 px-2.5 py-1 font-mono text-[11px] text-accent-mint transition-colors hover:border-accent-mint/60"
              >
                <Eye className="h-3 w-3" aria-hidden="true" />
                {showBakeryExample ? 'View 3D Scope Engine' : 'View bakery breakdown'}
              </button>
            </div>

            {showBakeryExample ? (
              <RequestTransformationVisual />
            ) : (
              <Suspense
                fallback={
                  <div className="flex h-[520px] w-full items-center justify-center rounded-lg border border-slate-700/60 bg-[#0b1228] px-6 text-center">
                    <p className="font-mono text-sm text-accent-mint">
                      Paste → Trace → Review → Client answers
                    </p>
                  </div>
                }
              >
                <TraceScene />
              </Suspense>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
