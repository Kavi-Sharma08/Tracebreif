import type { ScopeEngineChapter, ScopeNodeItem } from './types';

interface ScopeEngineFallbackProps {
  chapter: ScopeEngineChapter;
  nodes: ReadonlyArray<ScopeNodeItem>;
  selectedId: string | null;
  onSelect: (node: ScopeNodeItem) => void;
  compact?: boolean;
}

const CHAPTER_LABELS: Record<ScopeEngineChapter, string> = {
  request: '01 · Fragmented Request',
  evidence: '02 · Evidence Linked',
  decisions: '03 · Decisions Classified',
  blueprint: '04 · Blueprint Assembled',
  approval: '05 · Human Approved',
};

const NODE_COLORS: Record<ScopeNodeItem['status'], string> = {
  Confirmed: '#2dd4bf',
  Unclear: '#f59e0b',
  Missing: '#fb7185',
};

export function ScopeEngineFallback({
  chapter,
  nodes,
  selectedId,
  onSelect,
  compact = false,
}: ScopeEngineFallbackProps) {
  return (
    <div
      className={
        compact
          ? 'relative flex h-60 w-full flex-col justify-between overflow-hidden rounded-lg border border-white/15 bg-midnight p-4 text-surface'
          : 'relative flex h-80 w-full flex-col justify-between overflow-hidden rounded-lg border border-white/15 bg-midnight p-5 text-surface sm:h-96'
      }
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-mint">
          Scope Engine · Blueprint View
        </span>
        <span className="font-mono text-[11px] text-surface/60">
          {CHAPTER_LABELS[chapter]}
        </span>
      </div>

      <svg
        viewBox="0 0 360 180"
        aria-hidden="true"
        className="my-auto h-40 w-full sm:h-52"
      >
        {/* Orbital rings */}
        <ellipse
          cx="180"
          cy="90"
          rx="128"
          ry="58"
          fill="none"
          stroke="rgba(45, 212, 191, 0.22)"
          strokeDasharray="4 4"
        />
        <ellipse
          cx="180"
          cy="90"
          rx="86"
          ry="40"
          fill="none"
          stroke="rgba(250, 248, 245, 0.14)"
        />

        {/* Central layered blueprint */}
        <rect
          x="132"
          y="58"
          width="96"
          height="64"
          rx="4"
          fill="#111c3a"
          stroke="rgba(45, 212, 191, 0.55)"
          strokeWidth="1.2"
        />
        <line
          x1="146"
          y1="76"
          x2="214"
          y2="76"
          stroke="rgba(250, 248, 245, 0.45)"
          strokeWidth="2"
        />
        <line
          x1="146"
          y1="90"
          x2="202"
          y2="90"
          stroke="rgba(45, 212, 191, 0.45)"
          strokeWidth="2"
        />
        <line
          x1="146"
          y1="104"
          x2="192"
          y2="104"
          stroke="rgba(250, 248, 245, 0.25)"
          strokeWidth="2"
        />

        {/* Semantic nodes */}
        {nodes.slice(0, 6).map((node, i) => {
          const angle = (i / Math.max(1, Math.min(nodes.length, 6))) * Math.PI * 2 - 0.5;
          const cx = 180 + Math.cos(angle) * 116;
          const cy = 90 + Math.sin(angle) * 52;
          const color = NODE_COLORS[node.status];
          const isSelected = selectedId === node.id;

          return (
            <g
              key={node.id}
              onClick={() => onSelect(node)}
              className="cursor-pointer"
            >
              <line
                x1="180"
                y1="90"
                x2={cx}
                y2={cy}
                stroke={color}
                strokeOpacity={isSelected ? 0.75 : 0.3}
                strokeWidth={isSelected ? 1.6 : 1}
              />
              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 8 : 6}
                fill={node.status === 'Missing' ? '#0b132b' : color}
                stroke={color}
                strokeWidth="2"
              />
            </g>
          );
        })}
      </svg>

      <p className="font-mono text-[11px] text-surface/55">
        Interactive node map · Select a node below to inspect its evidence state
      </p>
    </div>
  );
}
