const MARQUEE_ITEMS = [
  'Nothing invented',
  'Nothing dropped',
  'Nothing silently assumed',
  'Evidence over assumptions',
  'Questions that matter',
  'Human approval',
] as const;

export function PrinciplesMarquee() {
  return (
    <div
      aria-label="TraceBrief principles"
      className="overflow-hidden border-y border-white/10 bg-navy py-3.5 text-surface/80"
    >
      <div className="tb-marquee-track">
        {[0, 1].map((loopIndex) => (
          <div
            key={loopIndex}
            aria-hidden={loopIndex === 1}
            className="flex shrink-0 items-center"
          >
            {MARQUEE_ITEMS.map((item) => (
              <span
                key={`${loopIndex}-${item}`}
                className="inline-flex items-center gap-6 px-6 font-mono text-xs uppercase tracking-[0.18em]"
              >
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-accent-mint" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
