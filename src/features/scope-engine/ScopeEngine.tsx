import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { ScopeEngineFallback } from './ScopeEngineFallback';
import {
  DEFAULT_SCOPE_NODES,
  type ScopeEngineProps,
  type ScopeNodeItem,
} from './types';

const LazyScopeEngineCanvas = lazy(() =>
  import('./ScopeEngineCanvas').then((m) => ({
    default: m.ScopeEngineCanvas,
  })),
);

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

const STATUS_DOT: Record<ScopeNodeItem['status'], string> = {
  Confirmed: 'bg-accent-mint',
  Unclear: 'bg-amber-400',
  Missing: 'bg-coral',
};

const STATUS_BADGE: Record<ScopeNodeItem['status'], string> = {
  Confirmed: 'border-accent-mint/40 bg-accent-mint/10 text-accent-mint',
  Unclear: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
  Missing: 'border-coral/40 bg-coral/10 text-coral',
};

export function ScopeEngine({
  chapter = 'blueprint',
  nodes,
  compact = false,
  onSelectNode,
  className,
}: ScopeEngineProps) {
  const effectiveNodes = nodes && nodes.length > 0 ? nodes : DEFAULT_SCOPE_NODES;
  const [selectedId, setSelectedId] = useState<string | null>(
    () => effectiveNodes[0]?.id ?? null,
  );
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglReady] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setIsMobile(mobileQuery.matches);
      setReducedMotion(motionQuery.matches);
    };
    sync();
    mobileQuery.addEventListener?.('change', sync);
    motionQuery.addEventListener?.('change', sync);
    return () => {
      mobileQuery.removeEventListener?.('change', sync);
      motionQuery.removeEventListener?.('change', sync);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectedNode =
    effectiveNodes.find((n) => n.id === selectedId) ?? effectiveNodes[0] ?? null;

  const handleSelect = (node: ScopeNodeItem) => {
    setSelectedId(node.id);
    onSelectNode?.(node);
  };

  const fallbackView = (
    <ScopeEngineFallback
      chapter={chapter}
      nodes={effectiveNodes}
      selectedId={selectedNode?.id ?? null}
      onSelect={handleSelect}
      compact={compact}
    />
  );

  const canRender3D = webglReady && !contextLost && !reducedMotion;

  return (
    <div
      ref={containerRef}
      aria-label="Scope Engine interactive blueprint"
      className={cn(
        'overflow-hidden rounded-lg border border-white/15 bg-midnight text-surface',
        className,
      )}
    >
      <div
        className={cn(
          'relative w-full',
          compact ? 'h-60' : 'h-80 sm:h-96',
        )}
      >
        {canRender3D ? (
          <CanvasErrorBoundary fallback={fallbackView}>
            <Suspense fallback={fallbackView}>
              <LazyScopeEngineCanvas
                chapter={chapter}
                nodes={effectiveNodes}
                selectedId={selectedNode?.id ?? null}
                onSelectNode={handleSelect}
                isVisible={isVisible}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                onContextLost={() => setContextLost(true)}
              />
            </Suspense>
          </CanvasErrorBoundary>
        ) : (
          fallbackView
        )}
      </div>

      {/* Accessible HTML node selector & inspector */}
      <div className="border-t border-white/10 bg-navy/90 p-4">
        <div
          role="group"
          aria-label="Inspect scope nodes"
          className="flex flex-wrap gap-1.5"
        >
          {effectiveNodes.map((node) => {
            const active = selectedNode?.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelect(node)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-mint',
                  active
                    ? 'border-accent-mint bg-white/10 text-surface'
                    : 'border-white/10 bg-white/5 text-surface/70 hover:border-white/25 hover:text-surface',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    node.excluded ? 'bg-ink-subtle' : STATUS_DOT[node.status],
                  )}
                />
                <span className={node.excluded ? 'line-through opacity-75' : ''}>
                  {node.label}
                </span>
              </button>
            );
          })}
        </div>

        {selectedNode && (
          <div className="mt-3 flex flex-col justify-between gap-2 border-t border-white/10 pt-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider',
                    selectedNode.excluded
                      ? 'border-white/25 bg-white/5 text-surface/70'
                      : STATUS_BADGE[selectedNode.status],
                  )}
                >
                  {selectedNode.excluded ? 'Excluded' : selectedNode.status}
                </span>
                {selectedNode.source && (
                  <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-surface/70">
                    Source: {selectedNode.source}
                  </span>
                )}
                <span className="text-sm font-medium text-surface">
                  {selectedNode.label}
                </span>
              </div>
              <p className="mt-1 text-xs text-surface/75">
                {selectedNode.meaning}
              </p>
            </div>
            {selectedNode.evidence && (
              <span className="shrink-0 font-mono text-[11px] text-accent-mint">
                {selectedNode.evidence}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
