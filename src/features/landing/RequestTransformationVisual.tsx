import { useState } from 'react';
import { AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../../lib/utils';

type ClassificationKey = 'all' | 'confirmed' | 'unclear' | 'missing';

interface ClassificationGroup {
  key: Exclude<ClassificationKey, 'all'>;
  label: string;
  badgeClass: string;
  dotClass: string;
  items: ReadonlyArray<{
    text: string;
    evidence: string;
  }>;
}

const GROUPS: ReadonlyArray<ClassificationGroup> = [
  {
    key: 'confirmed',
    label: 'Confirmed',
    badgeClass: 'border-accent-mint/40 bg-accent-mint/10 text-accent-mint',
    dotClass: 'bg-accent-mint',
    items: [
      { text: 'Website for my bakery', evidence: 'website for my bakery' },
      { text: 'Customers can order cakes online', evidence: 'order cakes online' },
      { text: 'Client will send photos', evidence: "I'll send the photos" },
    ],
  },
  {
    key: 'unclear',
    label: 'Unclear',
    badgeClass: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
    dotClass: 'bg-amber-300',
    items: [
      { text: 'Modern design', evidence: 'modern' },
      { text: 'Quickly', evidence: 'quickly' },
    ],
  },
  {
    key: 'missing',
    label: 'Missing',
    badgeClass: 'border-rose-400/40 bg-rose-400/10 text-rose-300',
    dotClass: 'bg-rose-300',
    items: [
      { text: 'Required pages', evidence: 'No mention in request' },
      { text: 'Payment method', evidence: 'No mention in request' },
      { text: 'Website content', evidence: 'No mention in request' },
      { text: 'Deadline', evidence: 'No mention in request' },
    ],
  },
];

const FILTERS: ReadonlyArray<{ key: ClassificationKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'unclear', label: 'Unclear' },
  { key: 'missing', label: 'Missing' },
];

export function RequestTransformationVisual() {
  const [activeFilter, setActiveFilter] = useState<ClassificationKey>('all');

  const visibleGroups =
    activeFilter === 'all'
      ? GROUPS
      : GROUPS.filter((group) => group.key === activeFilter);

  const highlightConfirmed = activeFilter === 'all' || activeFilter === 'confirmed';
  const highlightUnclear = activeFilter === 'all' || activeFilter === 'unclear';

  return (
    <div
      aria-label="Illustrative transformation from a vague client request into a structured brief"
      className="rounded-lg border border-white/15 bg-navy/90 text-surface shadow-2xl"
    >
      {/* Client request header & quote */}
      <div className="border-b border-white/10 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent-mint">
            Client Request — Illustrative Example
          </span>
          <span className="font-mono text-[11px] text-surface/50">
            Source preserved verbatim
          </span>
        </div>

        <blockquote className="mt-3 font-display text-lg leading-relaxed text-surface/95 sm:text-xl">
          &ldquo;Hi! I need a{' '}
          <mark
            className={cn(
              'rounded px-1 py-0.5 transition-colors',
              highlightUnclear
                ? 'bg-amber-400/20 text-amber-200'
                : 'bg-transparent text-surface/70',
            )}
          >
            modern
          </mark>{' '}
          <mark
            className={cn(
              'rounded px-1 py-0.5 transition-colors',
              highlightConfirmed
                ? 'bg-accent-mint/20 text-accent-mint'
                : 'bg-transparent text-surface/70',
            )}
          >
            website for my bakery
          </mark>
          . Customers should be able to{' '}
          <mark
            className={cn(
              'rounded px-1 py-0.5 transition-colors',
              highlightConfirmed
                ? 'bg-accent-mint/20 text-accent-mint'
                : 'bg-transparent text-surface/70',
            )}
          >
            order cakes online
          </mark>
          .{' '}
          <mark
            className={cn(
              'rounded px-1 py-0.5 transition-colors',
              highlightConfirmed
                ? 'bg-accent-mint/20 text-accent-mint'
                : 'bg-transparent text-surface/70',
            )}
          >
            I&apos;ll send the photos
          </mark>
          . Need it{' '}
          <mark
            className={cn(
              'rounded px-1 py-0.5 transition-colors',
              highlightUnclear
                ? 'bg-amber-400/20 text-amber-200'
                : 'bg-transparent text-surface/70',
            )}
          >
            quickly
          </mark>
          .&rdquo;
        </blockquote>
      </div>

      {/* Classification filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 sm:px-6">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-surface/60">
          Evidence Breakdown
        </span>
        <div
          role="tablist"
          aria-label="Filter requirement classifications"
          className="flex flex-wrap gap-1.5"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter.key)}
                className={cn(
                  'rounded px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-mint',
                  isActive
                    ? 'bg-accent text-white'
                    : 'bg-white/5 text-surface/70 hover:bg-white/10 hover:text-surface',
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Structured classification rows */}
      <div className="divide-y divide-white/10 px-5 py-2 sm:px-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {visibleGroups.map((group) => (
            <motion.div
              key={group.key}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="py-4"
            >
              <div className="mb-2.5 flex items-center gap-2">
                {group.key === 'confirmed' && (
                  <CheckCircle2 className="h-4 w-4 text-accent-mint" aria-hidden="true" />
                )}
                {group.key === 'unclear' && (
                  <HelpCircle className="h-4 w-4 text-amber-300" aria-hidden="true" />
                )}
                {group.key === 'missing' && (
                  <AlertCircle className="h-4 w-4 text-rose-300" aria-hidden="true" />
                )}
                <span
                  className={cn(
                    'rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider',
                    group.badgeClass,
                  )}
                >
                  {group.label}
                </span>
              </div>

              <ul className="space-y-1.5">
                {group.items.map((item) => (
                  <li
                    key={item.text}
                    className="flex flex-col justify-between gap-1 text-sm sm:flex-row sm:items-baseline"
                  >
                    <span className="flex items-center gap-2 text-surface/90">
                      <span
                        aria-hidden="true"
                        className={cn('h-1.5 w-1.5 shrink-0 rounded-full', group.dotClass)}
                      />
                      {item.text}
                    </span>
                    <span className="pl-3.5 font-mono text-[11px] text-surface/50 sm:pl-0">
                      {group.key === 'missing' ? item.evidence : `“${item.evidence}”`}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
