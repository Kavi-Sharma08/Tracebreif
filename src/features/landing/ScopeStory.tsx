import { useCallback, useEffect, useRef, useState } from 'react';
import './ScopeStory.css';

interface ChapterDef {
  id: string;
  number: string;
  title: string;
  tabLabel: string;
  boldLine: string;
  description: string;
}

const CHAPTERS: ChapterDef[] = [
  {
    id: 'request',
    number: '01',
    title: 'The Request',
    tabLabel: '01 — The Request',
    boldLine: 'Client words enter intact.',
    description: 'Phone numbers are masked in the browser before AI sees anything.',
  },
  {
    id: 'evidence',
    number: '02',
    title: 'The Evidence',
    tabLabel: '02 — The Evidence',
    boldLine: 'Every point links to an exact quote.',
    description: 'Each phrase lights up in turn.',
  },
  {
    id: 'decisions',
    number: '03',
    title: 'The Decisions',
    tabLabel: '03 — The Decisions',
    boldLine: 'Confirmed, Unclear and Missing separate.',
    description: 'Nothing is silently assumed.',
  },
  {
    id: 'blueprint',
    number: '04',
    title: 'The Blueprint',
    tabLabel: '04 — The Blueprint',
    boldLine: 'The brief and checklist assemble.',
    description: "Open fields stay 'To be confirmed'.",
  },
  {
    id: 'approval',
    number: '05',
    title: 'Client Approval',
    tabLabel: '05 — Client Approval',
    boldLine: 'The client closes the gaps.',
    description:
      'Clients answer open questions directly—tap any option to see the brief update.',
  },
];

interface EvidencePhrase {
  id: string;
  phrase: string;
  chipLabel: string;
  tone: 'confirmed' | 'unclear';
}

const EVIDENCE_PHRASES: EvidencePhrase[] = [
  {
    id: 'bakery',
    phrase: 'website for my bakery',
    chipLabel: 'Bakery website',
    tone: 'confirmed',
  },
  {
    id: 'orders',
    phrase: 'order cakes online',
    chipLabel: 'Online cake orders',
    tone: 'confirmed',
  },
  {
    id: 'modern',
    phrase: 'modern',
    chipLabel: '"Modern" style?',
    tone: 'unclear',
  },
  {
    id: 'quickly',
    phrase: 'quickly',
    chipLabel: '"Quickly" = ?',
    tone: 'unclear',
  },
];

interface DecisionChip {
  id: string;
  label: string;
  column: 'confirmed' | 'unclear' | 'missing';
}

const DECISION_ITEMS: DecisionChip[] = [
  { id: 'd-bakery', label: 'Bakery website', column: 'confirmed' },
  { id: 'd-orders', label: 'Online cake orders', column: 'confirmed' },
  { id: 'd-modern', label: '"Modern" style?', column: 'unclear' },
  { id: 'd-quickly', label: '"Quickly" = ?', column: 'unclear' },
  { id: 'd-payment', label: 'Payment method?', column: 'missing' },
  { id: 'd-date', label: 'Launch date?', column: 'missing' },
];

type QuestionKey = 'payment' | 'timeline' | 'style';

interface DemoQuestion {
  key: QuestionKey;
  prompt: string;
  options: string[];
}

const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    key: 'payment',
    prompt: 'How will customers pay?',
    options: ['Online', 'On pickup', 'Not sure'],
  },
  {
    key: 'timeline',
    prompt: 'When must it be live?',
    options: ['This month', 'By 10 Feb', 'Not sure'],
  },
  {
    key: 'style',
    prompt: 'Which style do you like?',
    options: ['Warm and simple', 'Bold and bright', 'Not sure'],
  },
];

interface ClientAnswers {
  payment: string | null;
  timeline: string | null;
  style: string | null;
}

const INITIAL_ANSWERS: ClientAnswers = {
  payment: null,
  timeline: null,
  style: null,
};

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ScopeStory() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeChapterRef = useRef(0);
  const displayedChapterRef = useRef(0);
  const latestTargetRef = useRef(0);
  const transitionPhaseRef = useRef<'idle' | 'exiting' | 'entering'>('idle');
  const transitionTimersRef = useRef<{ exit?: number; enter?: number }>({});
  const programmaticScrollRef = useRef<{
    targetScrollY: number;
    expiresAt: number;
  } | null>(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [displayedChapter, setDisplayedChapter] = useState(0);
  const [transitionPhase, setTransitionPhase] = useState<
    'idle' | 'exiting' | 'entering'
  >('idle');
  const [reducedMotion, setReducedMotion] = useState(getPrefersReducedMotion);

  // Chapter 01 state
  const [phoneMasked, setPhoneMasked] = useState(false);

  // Chapter 02 state
  const [activePhraseIndex, setActivePhraseIndex] = useState<number>(-1);
  const [hoveredPhraseIndex, setHoveredPhraseIndex] = useState<number | null>(null);

  // Chapter 03 state
  const [visibleDecisionCount, setVisibleDecisionCount] = useState(0);

  // Chapter 04 state
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Chapter 05 state
  const [answers, setAnswers] = useState<ClientAnswers>(INITIAL_ANSWERS);
  const [approved, setApproved] = useState(false);
  const autoStoppedRef = useRef(false);

  // Listen for prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Clean up chapter transition timers on unmount
  useEffect(() => {
    const timers = transitionTimersRef.current;
    return () => {
      if (timers.exit !== undefined) window.clearTimeout(timers.exit);
      if (timers.enter !== undefined) window.clearTimeout(timers.enter);
    };
  }, []);

  const startChapterTransition = useCallback(
    (nextChapter: number) => {
      activeChapterRef.current = nextChapter;
      latestTargetRef.current = nextChapter;
      setActiveChapter(nextChapter);

      const timers = transitionTimersRef.current;

      if (nextChapter === displayedChapterRef.current) {
        if (transitionPhaseRef.current === 'exiting') {
          if (timers.exit !== undefined) {
            window.clearTimeout(timers.exit);
            timers.exit = undefined;
          }
          transitionPhaseRef.current = 'idle';
          setTransitionPhase('idle');
        }
        return;
      }

      if (reducedMotion) {
        if (timers.exit !== undefined) {
          window.clearTimeout(timers.exit);
          timers.exit = undefined;
        }
        if (timers.enter !== undefined) {
          window.clearTimeout(timers.enter);
          timers.enter = undefined;
        }
        displayedChapterRef.current = nextChapter;
        transitionPhaseRef.current = 'idle';
        setDisplayedChapter(nextChapter);
        setTransitionPhase('idle');
        return;
      }

      if (transitionPhaseRef.current === 'exiting') {
        return;
      }

      if (timers.enter !== undefined) {
        window.clearTimeout(timers.enter);
        timers.enter = undefined;
      }

      transitionPhaseRef.current = 'exiting';
      setTransitionPhase('exiting');

      timers.exit = window.setTimeout(() => {
        timers.exit = undefined;
        const target = latestTargetRef.current;
        displayedChapterRef.current = target;
        setDisplayedChapter(target);
        transitionPhaseRef.current = 'entering';
        setTransitionPhase('entering');

        timers.enter = window.setTimeout(() => {
          timers.enter = undefined;
          transitionPhaseRef.current = 'idle';
          setTransitionPhase('idle');
        }, 240);
      }, 180);
    },
    [reducedMotion],
  );

  // Scroll-driven chapter navigation
  useEffect(() => {
    const updateFromScroll = () => {
      const section = sectionRef.current;
      const sticky = stickyRef.current;
      if (!section || !sticky) return;

      const rect = section.getBoundingClientRect();
      const sectionHeight = rect.height;
      const stickyHeight = sticky.getBoundingClientRect().height;
      const scrollable = sectionHeight - stickyHeight;

      if (scrollable <= 0) return;

      const rawProgress = (70 - rect.top) / scrollable;
      const progress = Math.max(0, Math.min(1, rawProgress));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      if (programmaticScrollRef.current) {
        const { targetScrollY, expiresAt } = programmaticScrollRef.current;
        if (
          Math.abs(window.scrollY - targetScrollY) <= 12 ||
          performance.now() >= expiresAt
        ) {
          programmaticScrollRef.current = null;
        } else {
          return;
        }
      }

      const nextChapter = Math.min(4, Math.floor(progress * 5));
      if (nextChapter !== activeChapterRef.current) {
        startChapterTransition(nextChapter);
      }
    };

    const cancelProgrammaticScroll = () => {
      programmaticScrollRef.current = null;
    };

    updateFromScroll();
    window.addEventListener('scroll', updateFromScroll, {
      capture: true,
      passive: true,
    });
    window.addEventListener('resize', updateFromScroll, { passive: true });
    window.addEventListener('wheel', cancelProgrammaticScroll, { passive: true });
    window.addEventListener('touchstart', cancelProgrammaticScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener('scroll', updateFromScroll, { capture: true });
      window.removeEventListener('resize', updateFromScroll);
      window.removeEventListener('wheel', cancelProgrammaticScroll);
      window.removeEventListener('touchstart', cancelProgrammaticScroll);
    };
  }, [startChapterTransition]);

  const handleSelectChapter = useCallback(
    (index: number) => {
      startChapterTransition(index);

      const section = sectionRef.current;
      const sticky = stickyRef.current;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(index + 0.5) / 5})`;
      }
      if (!section || !sticky || typeof window.scrollTo !== 'function') return;

      const rect = section.getBoundingClientRect();
      const stickyHeight = sticky.getBoundingClientRect().height;
      const scrollable = rect.height - stickyHeight;
      if (scrollable <= 0) return;

      const targetProgress = (index + 0.5) / 5;
      const targetTop = 70 - targetProgress * scrollable;
      const targetScrollY = window.scrollY + (rect.top - targetTop);

      if (!reducedMotion && Math.abs(window.scrollY - targetScrollY) > 2) {
        programmaticScrollRef.current = {
          targetScrollY,
          expiresAt: performance.now() + 900,
        };
      } else {
        programmaticScrollRef.current = null;
      }

      window.scrollTo({
        top: targetScrollY,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [reducedMotion, startChapterTransition],
  );

  // Chapter 01: Mask phone number after 1.2s
  useEffect(() => {
    if (displayedChapter !== 0) return;
    const delay = reducedMotion ? 0 : 1200;
    const timer = window.setTimeout(() => {
      setPhoneMasked(true);
    }, delay);
    return () => {
      window.clearTimeout(timer);
    };
  }, [displayedChapter, reducedMotion]);

  // Chapter 02: Cycle evidence highlights (600ms initial, then every 800ms)
  useEffect(() => {
    if (displayedChapter !== 1) return;
    if (reducedMotion) {
      const t = window.setTimeout(() => setActivePhraseIndex(0), 0);
      return () => window.clearTimeout(t);
    }

    let intervalId: number | undefined;
    const startTimer = window.setTimeout(() => {
      setActivePhraseIndex(0);
      intervalId = window.setInterval(() => {
        setActivePhraseIndex((prev) => (prev + 1) % EVIDENCE_PHRASES.length);
      }, 800);
    }, 600);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [displayedChapter, reducedMotion]);

  // Chapter 03: Animate decision chips into columns one by one
  useEffect(() => {
    if (displayedChapter !== 2) return;
    if (reducedMotion) {
      const t = window.setTimeout(
        () => setVisibleDecisionCount(DECISION_ITEMS.length),
        0,
      );
      return () => window.clearTimeout(t);
    }

    const timers: number[] = [];
    DECISION_ITEMS.forEach((_, idx) => {
      const t = window.setTimeout(() => {
        setVisibleDecisionCount(idx + 1);
      }, 150 + idx * 220);
      timers.push(t);
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [displayedChapter, reducedMotion]);

  // Chapter 05: Automatic demonstration sequence
  useEffect(() => {
    if (displayedChapter !== 4 || autoStoppedRef.current) return;

    if (reducedMotion) {
      const t = window.setTimeout(() => {
        if (autoStoppedRef.current) return;
        setAnswers({
          payment: 'Online',
          timeline: 'By 10 Feb',
          style: 'Warm and simple',
        });
        setApproved(true);
      }, 0);
      return () => window.clearTimeout(t);
    }

    const t1 = window.setTimeout(() => {
      if (autoStoppedRef.current) return;
      setAnswers((prev) => ({ ...prev, payment: 'Online' }));
    }, 900);

    const t2 = window.setTimeout(() => {
      if (autoStoppedRef.current) return;
      setAnswers((prev) => ({ ...prev, timeline: 'By 10 Feb' }));
    }, 1800);

    const t3 = window.setTimeout(() => {
      if (autoStoppedRef.current) return;
      setAnswers((prev) => ({ ...prev, style: 'Warm and simple' }));
    }, 2700);

    const t4 = window.setTimeout(() => {
      if (autoStoppedRef.current) return;
      setApproved(true);
    }, 3700);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [displayedChapter, reducedMotion]);

  const handleSelectOption = (key: QuestionKey, option: string) => {
    autoStoppedRef.current = true;
    setAnswers((prev) => ({ ...prev, [key]: option }));
    if (option === 'Not sure') {
      setApproved(false);
    }
  };

  const allRealAnswers =
    answers.payment !== null &&
    answers.payment !== 'Not sure' &&
    answers.timeline !== null &&
    answers.timeline !== 'Not sure' &&
    answers.style !== null &&
    answers.style !== 'Not sure';

  const resolvedDesign =
    answers.style && answers.style !== 'Not sure'
      ? answers.style
      : 'To be confirmed';
  const resolvedLaunch =
    answers.timeline && answers.timeline !== 'Not sure'
      ? answers.timeline
      : 'To be confirmed';
  const resolvedPayment =
    answers.payment && answers.payment !== 'Not sure'
      ? answers.payment
      : 'To be confirmed';

  const handleCopyBrief = () => {
    const text = [
      'PROJECT BRIEF',
      'Scope: Bakery website',
      'Scope: Online cake ordering',
      `Design style: ${resolvedDesign}`,
      `Launch date: ${resolvedLaunch}`,
      `Payment: ${resolvedPayment}`,
      '',
      'CHECKLIST',
      '- Build the bakery website.',
      '- Add online cake ordering.',
    ].join('\n');

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedBrief(true);
    window.setTimeout(() => setCopiedBrief(false), 1800);
  };

  const effectivePhraseIndex =
    hoveredPhraseIndex !== null ? hoveredPhraseIndex : activePhraseIndex;

  const currentChapter = CHAPTERS[activeChapter];
  const panelChapter = CHAPTERS[displayedChapter];
  const stageClassName = `scope-story-panel-stage${
    transitionPhase === 'exiting'
      ? ' scope-story-stage-exiting'
      : transitionPhase === 'entering'
        ? ' scope-story-stage-entering'
        : ''
  }`;

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="story-chapters-heading"
      className="scope-story-section"
    >
      <div ref={stickyRef} className="scope-story-sticky">
        <div className="scope-story-header">
          <p className="scope-story-eyebrow">One request. Five steps to clarity.</p>
          <h2 id="story-chapters-heading" className="scope-story-heading">
            From scattered words to an approved blueprint.
          </h2>
        </div>

        <div
          className="scope-story-tabs"
          role="tablist"
          aria-label="ScopeStory chapters"
        >
          {CHAPTERS.map((chapter, index) => {
            const isActive = index === activeChapter;
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`scope-story-tab${isActive ? ' scope-story-tab-active' : ''}`}
                onClick={() => handleSelectChapter(index)}
              >
                {chapter.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="scope-story-progress-track" aria-hidden="true">
          <div ref={progressBarRef} className="scope-story-progress-bar" />
        </div>

        <div className="scope-story-grid">
          <div className="scope-story-cards">
            {CHAPTERS.map((chapter, index) => {
              const isActive = index === activeChapter;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  className={`scope-story-card${isActive ? ' scope-story-card-active' : ''}`}
                  onClick={() => handleSelectChapter(index)}
                >
                  <div className="scope-story-card-top">
                    <span className="scope-story-card-num">{chapter.number}</span>
                    <h3 className="scope-story-card-title">{chapter.title}</h3>
                  </div>
                  {isActive && (
                    <div className="scope-story-card-body">
                      <p className="scope-story-card-bold">{chapter.boldLine}</p>
                      <p className="scope-story-card-desc">
                        {chapter.description}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div
            className="scope-story-panel"
            role="tabpanel"
            aria-label={currentChapter.tabLabel}
          >
            <div className="scope-story-panel-header">
              <span className="scope-story-panel-kicker">
                {panelChapter.title}
              </span>
            </div>

            {displayedChapter === 0 && (
              <div key={0} className={stageClassName}>
                <div className="scope-story-chat-bubble">
                  Hi! I need a modern website for my bakery. Customers should be
                  able to order cakes online. Need it quickly. Call me on{' '}
                  <span
                    data-testid="scope-story-phone"
                    className={`scope-story-phone-token${phoneMasked ? ' scope-story-phone-masked' : ''}`}
                  >
                    {phoneMasked ? '••••• •••••' : '98765 43210'}
                  </span>
                  .
                </div>
                <p className="scope-story-note">
                  <span className="scope-story-dot" aria-hidden="true" />
                  {phoneMasked
                    ? 'Contact masked locally in browser before AI analysis.'
                    : 'Original client message captured intact.'}
                </p>
              </div>
            )}

            {displayedChapter === 1 && (
              <div key={1} className={stageClassName}>
                <p className="scope-story-evidence-text">
                  Hi! I need a{' '}
                  <span
                    data-phrase-id="modern"
                    className={`scope-story-phrase${
                      effectivePhraseIndex === 2
                        ? ' scope-story-phrase-active-unclear'
                        : ''
                    }`}
                  >
                    modern
                  </span>{' '}
                  <span
                    data-phrase-id="bakery"
                    className={`scope-story-phrase${
                      effectivePhraseIndex === 0
                        ? ' scope-story-phrase-active-confirmed'
                        : ''
                    }`}
                  >
                    website for my bakery
                  </span>
                  . Customers should be able to{' '}
                  <span
                    data-phrase-id="orders"
                    className={`scope-story-phrase${
                      effectivePhraseIndex === 1
                        ? ' scope-story-phrase-active-confirmed'
                        : ''
                    }`}
                  >
                    order cakes online
                  </span>
                  . Need it{' '}
                  <span
                    data-phrase-id="quickly"
                    className={`scope-story-phrase${
                      effectivePhraseIndex === 3
                        ? ' scope-story-phrase-active-unclear'
                        : ''
                    }`}
                  >
                    quickly
                  </span>
                  .
                </p>
                <div className="scope-story-chips">
                  {EVIDENCE_PHRASES.map((item, idx) => {
                    const isHighlighted = effectivePhraseIndex === idx;
                    const activeClass = isHighlighted
                      ? item.tone === 'confirmed'
                        ? ' scope-story-chip-active-confirmed'
                        : ' scope-story-chip-active-unclear'
                      : '';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`scope-story-chip${activeClass}`}
                        onMouseEnter={() => setHoveredPhraseIndex(idx)}
                        onMouseLeave={() => setHoveredPhraseIndex(null)}
                        onFocus={() => setHoveredPhraseIndex(idx)}
                        onBlur={() => setHoveredPhraseIndex(null)}
                        onClick={() => setHoveredPhraseIndex(idx)}
                      >
                        {item.chipLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {displayedChapter === 2 && (
              <div key={2} className={stageClassName}>
                <div className="scope-story-columns">
                  {(['confirmed', 'unclear', 'missing'] as const).map((col) => {
                    const title =
                      col === 'confirmed'
                        ? 'Confirmed'
                        : col === 'unclear'
                          ? 'Unclear'
                          : 'Missing';
                    return (
                      <div
                        key={col}
                        className={`scope-story-col scope-story-col-${col}`}
                      >
                        <h4 className="scope-story-col-title">{title}</h4>
                        {DECISION_ITEMS.map((item, idx) => {
                          if (item.column !== col) return null;
                          const isVisible = idx < visibleDecisionCount;
                          return (
                            <div
                              key={item.id}
                              className={`scope-story-decision-item scope-story-decision-${col}${
                                isVisible ? ' scope-story-decision-visible' : ''
                              }`}
                            >
                              {item.label}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {displayedChapter === 3 && (
              <div key={3} className={stageClassName}>
                <div className="scope-story-blueprint-box">
                  <div className="scope-story-blueprint-row">
                    <span className="scope-story-blueprint-label">Scope</span>
                    <span className="scope-story-blueprint-value">
                      Bakery website
                    </span>
                  </div>
                  <div className="scope-story-blueprint-row">
                    <span className="scope-story-blueprint-label">Scope</span>
                    <span className="scope-story-blueprint-value">
                      Online cake ordering
                    </span>
                  </div>
                  <div className="scope-story-blueprint-row">
                    <span className="scope-story-blueprint-label">
                      Design style
                    </span>
                    <span
                      className={`scope-story-blueprint-value ${
                        resolvedDesign === 'To be confirmed'
                          ? 'scope-story-blueprint-open'
                          : 'scope-story-blueprint-resolved'
                      }`}
                    >
                      {resolvedDesign}
                    </span>
                  </div>
                  <div className="scope-story-blueprint-row">
                    <span className="scope-story-blueprint-label">
                      Launch date
                    </span>
                    <span
                      className={`scope-story-blueprint-value ${
                        resolvedLaunch === 'To be confirmed'
                          ? 'scope-story-blueprint-open'
                          : 'scope-story-blueprint-resolved'
                      }`}
                    >
                      {resolvedLaunch}
                    </span>
                  </div>
                  <div className="scope-story-blueprint-row">
                    <span className="scope-story-blueprint-label">Payment</span>
                    <span
                      className={`scope-story-blueprint-value ${
                        resolvedPayment === 'To be confirmed'
                          ? 'scope-story-blueprint-open'
                          : 'scope-story-blueprint-resolved'
                      }`}
                    >
                      {resolvedPayment}
                    </span>
                  </div>
                </div>

                <ul className="scope-story-checklist">
                  <li className="scope-story-checklist-item">
                    <span className="scope-story-check-box" aria-hidden="true" />
                    <span>Build the bakery website.</span>
                  </li>
                  <li className="scope-story-checklist-item">
                    <span className="scope-story-check-box" aria-hidden="true" />
                    <span>Add online cake ordering.</span>
                  </li>
                </ul>

                <button
                  type="button"
                  className="scope-story-copy-btn"
                  onClick={handleCopyBrief}
                >
                  {copiedBrief ? 'Copied brief' : 'Copy brief'}
                </button>
              </div>
            )}

            {displayedChapter === 4 && (
              <div key={4} className={stageClassName}>
                <div className="scope-story-questions">
                  {DEMO_QUESTIONS.map((q) => {
                    const selected = answers[q.key];
                    return (
                      <div key={q.key} className="scope-story-question-block">
                        <p className="scope-story-question-title">{q.prompt}</p>
                        <div className="scope-story-options">
                          {q.options.map((opt) => {
                            const isSelected = selected === opt;
                            const isUncertain = isSelected && opt === 'Not sure';
                            return (
                              <button
                                key={opt}
                                type="button"
                                aria-pressed={isSelected}
                                className={`scope-story-option${
                                  isSelected
                                    ? isUncertain
                                      ? ' scope-story-option-uncertain'
                                      : ' scope-story-option-selected'
                                    : ''
                                }`}
                                onClick={() => handleSelectOption(q.key, opt)}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="scope-story-approval-footer">
                  <button
                    type="button"
                    className="scope-story-approve-btn"
                    disabled={!allRealAnswers}
                    onClick={() => {
                      autoStoppedRef.current = true;
                      setApproved(true);
                    }}
                  >
                    Approve scope
                  </button>

                  {approved && allRealAnswers && (
                    <span className="scope-story-stamp">✓ SCOPE APPROVED</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
