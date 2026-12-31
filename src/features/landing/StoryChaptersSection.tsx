import { useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { ScopeEngine } from '../scope-engine/ScopeEngine';
import type { ScopeEngineChapter } from '../scope-engine/types';

interface StoryChapter {
  id: ScopeEngineChapter;
  number: string;
  title: string;
  summary: string;
  detail: string;
}

const CHAPTERS: ReadonlyArray<StoryChapter> = [
  {
    id: 'request',
    number: '01',
    title: 'The Request',
    summary: 'Fragmented client words enter intact.',
    detail:
      'Start with the client’s exact message. Contact details are masked in your browser before AI extraction, while the original wording stays preserved verbatim.',
  },
  {
    id: 'evidence',
    number: '02',
    title: 'The Evidence',
    summary: 'Every extracted point links back to an exact quote.',
    detail:
      'Deterministic verification checks each AI candidate against the original message and calculates real character offsets — rejecting fabricated claims.',
  },
  {
    id: 'decisions',
    number: '03',
    title: 'The Decisions',
    summary: 'Confirmed, Unclear, and Missing separate cleanly.',
    detail:
      'Vague adjectives, conditional phrasing, exclusions, and missing gaps are surfaced distinctly so nothing is silently assumed.',
  },
  {
    id: 'blueprint',
    number: '04',
    title: 'The Blueprint',
    summary: 'A structured brief and checklist assemble.',
    detail:
      'Verified requirements form an editable Project Brief and Evidence Ledger, keeping confirmed scope separate from open clarifications.',
  },
  {
    id: 'approval',
    number: '05',
    title: 'The Approval',
    summary: 'Five Questions and Client Answer Link close the loop.',
    detail:
      'Prioritize the five highest-impact questions, share a no-login link, and approve returned client answers deterministically.',
  },
];

export function StoryChaptersSection() {
  const [activeChapter, setActiveChapter] =
    useState<ScopeEngineChapter>('request');

  return (
    <section
      id="how-it-works"
      aria-labelledby="story-chapters-heading"
      className="border-t border-white/10 bg-navy text-surface"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-mint">
            Interactive Storytelling
          </p>
          <h2
            id="story-chapters-heading"
            className="mt-4 font-display text-3xl font-normal leading-tight text-surface sm:text-4xl lg:text-[2.75rem]"
          >
            From scattered words to an approved blueprint.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-surface/70">
            Scroll through each stage or select a chapter directly to watch the
            Scope Engine transform.
          </p>
        </div>

        {/* Clickable chapter selector */}
        <div
          role="tablist"
          aria-label="Scope Engine chapters"
          className="mt-8 flex flex-wrap gap-2"
        >
          {CHAPTERS.map((chapter) => {
            const active = activeChapter === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveChapter(chapter.id)}
                className={cn(
                  'rounded-md border px-3.5 py-2 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-mint',
                  active
                    ? 'border-accent-mint bg-accent text-white'
                    : 'border-white/15 bg-midnight/60 text-surface/75 hover:border-white/30 hover:text-surface',
                )}
              >
                {chapter.number} — {chapter.title}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-5">
            {CHAPTERS.map((chapter) => {
              const isActive = activeChapter === chapter.id;
              return (
                <motion.button
                  key={chapter.id}
                  type="button"
                  onClick={() => setActiveChapter(chapter.id)}
                  onViewportEnter={() => setActiveChapter(chapter.id)}
                  viewport={{ amount: 0.65 }}
                  className={cn(
                    'w-full rounded-lg border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-mint',
                    isActive
                      ? 'border-accent-mint/70 bg-midnight text-surface'
                      : 'border-white/10 bg-midnight/40 text-surface/70 hover:border-white/25',
                  )}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-xs tracking-widest text-accent-mint">
                      CHAPTER {chapter.number}
                    </span>
                    {isActive && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent-mint">
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-normal text-surface">
                    {chapter.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-surface/90">
                    {chapter.summary}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-surface/65">
                    {chapter.detail}
                  </p>
                </motion.button>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <ScopeEngine chapter={activeChapter} />
          </div>
        </div>
      </div>
    </section>
  );
}
