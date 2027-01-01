import { useMemo, useState } from 'react';
import { AlertTriangle, FileText, RotateCcw } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { RequirementPoint } from '../../../types';

interface OriginalRequestPanelProps {
  request: string;
  projectType?: string;
  selectedPoint: RequirementPoint | null;
  allPoints?: RequirementPoint[];
  onSelectPoint?: (pointId: string) => void;
  onStartNewRequest: () => void;
}

interface ManuscriptSegment {
  text: string;
  point: RequirementPoint | null;
}

function buildManuscriptSegments(
  request: string,
  points: RequirementPoint[],
  selectedPoint: RequirementPoint | null,
): ManuscriptSegment[] {
  const valid = points
    .filter(
      (p) =>
        p.start >= 0 &&
        p.end > p.start &&
        p.end <= request.length &&
        p.status !== 'Missing',
    )
    .sort((a, b) => {
      if (selectedPoint && a.id === selectedPoint.id && b.id !== selectedPoint.id) {
        return -1;
      }
      if (selectedPoint && b.id === selectedPoint.id && a.id !== selectedPoint.id) {
        return 1;
      }
      return a.start - b.start;
    });

  const nonOverlapping: RequirementPoint[] = [];
  for (const pt of valid) {
    if (
      !nonOverlapping.some((prev) => pt.start < prev.end && prev.start < pt.end)
    ) {
      nonOverlapping.push(pt);
    }
  }
  nonOverlapping.sort((a, b) => a.start - b.start);

  const segments: ManuscriptSegment[] = [];
  let cursor = 0;
  for (const pt of nonOverlapping) {
    if (pt.start > cursor) {
      segments.push({ text: request.slice(cursor, pt.start), point: null });
    }
    segments.push({ text: request.slice(pt.start, pt.end), point: pt });
    cursor = pt.end;
  }
  if (cursor < request.length) {
    segments.push({ text: request.slice(cursor), point: null });
  }
  return segments;
}

export function OriginalRequestPanel({
  request,
  projectType,
  selectedPoint,
  allPoints,
  onSelectPoint,
  onStartNewRequest,
}: OriginalRequestPanelProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const hasValidSpan =
    selectedPoint !== null &&
    selectedPoint.start >= 0 &&
    selectedPoint.end > selectedPoint.start &&
    selectedPoint.end <= request.length;

  const segments = useMemo(() => {
    if (allPoints && allPoints.length > 0) {
      return buildManuscriptSegments(request, allPoints, selectedPoint);
    }
    if (selectedPoint && hasValidSpan) {
      return buildManuscriptSegments(request, [selectedPoint], selectedPoint);
    }
    return [{ text: request, point: null }];
  }, [allPoints, hasValidSpan, request, selectedPoint]);

  return (
    <aside
      aria-labelledby="original-request-heading"
      className="border border-[#D8D2C8] bg-[#F8F6F0] p-5 sm:p-7 lg:sticky lg:top-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8D2C8] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#0f766e]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0f766e]">
              Original Client Request
            </span>
          </div>
          {projectType && (
            <h2
              id="original-request-heading"
              className="mt-1.5 font-display text-2xl font-normal text-[#172338]"
            >
              {projectType}
            </h2>
          )}
        </div>

        {confirmingReset ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmingReset(false);
                onStartNewRequest();
              }}
              className="border border-rose-300 bg-rose-50 px-2.5 py-1 font-mono text-xs font-medium text-rose-900 hover:bg-rose-100"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="border border-[#D8D2C8] px-2.5 py-1 font-mono text-xs text-[#647080] hover:bg-[#F1EEE6]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="inline-flex items-center gap-1.5 border border-[#D8D2C8] bg-[#F1EEE6] px-3 py-1.5 font-mono text-xs text-[#647080] transition-colors hover:border-[#172338] hover:text-[#172338] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New request
          </button>
        )}
      </div>

      {/* Continuous Annotated Manuscript */}
      <div className="mt-5 border-l-2 border-[#0f766e]/40 pl-4 sm:pl-5">
        <p className="whitespace-pre-wrap text-base leading-[1.85] text-[#172338] sm:text-[17px]">
          {segments.map((seg, idx) => {
            if (!seg.point) {
              return <span key={idx}>{seg.text}</span>;
            }
            const pt = seg.point;
            const isSelected = selectedPoint?.id === pt.id;
            const isExcluded = pt.tags.includes('Excluded');

            const markStyle = isExcluded
              ? 'bg-[#B7A6ED]/35 text-[#172338] decoration-[#7c3aed]'
              : pt.status === 'Confirmed'
                ? 'bg-[#70D9BA]/40 text-[#172338] decoration-[#0f766e]'
                : 'bg-[#F4C16B]/45 text-[#172338] decoration-[#b45309]';

            if (onSelectPoint) {
              return (
                <button
                  key={`${pt.id}-${idx}`}
                  type="button"
                  onClick={() => onSelectPoint(pt.id)}
                  className={cn(
                    'inline rounded-xs px-1 py-0.5 text-left underline decoration-2 underline-offset-4 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10192B]',
                    markStyle,
                    isSelected && 'ring-2 ring-[#10192B] ring-offset-1',
                  )}
                >
                  {isSelected ? (
                    <mark
                      data-testid="highlighted-evidence"
                      className="bg-transparent text-inherit"
                    >
                      {seg.text}
                    </mark>
                  ) : (
                    seg.text
                  )}
                </button>
              );
            }

            return (
              <mark
                key={`${pt.id}-${idx}`}
                data-testid={isSelected ? 'highlighted-evidence' : undefined}
                className={cn(
                  'rounded-xs px-1 py-0.5 font-medium',
                  markStyle,
                  isSelected && 'ring-1 ring-[#10192B]',
                )}
              >
                {seg.text}
              </mark>
            );
          })}
        </p>
      </div>

      {selectedPoint && (
        <div className="mt-5 border-t border-[#D8D2C8] pt-3.5 text-xs">
          {hasValidSpan ? (
            <p className="text-[#647080]">
              <span className="font-mono font-medium text-[#0f766e]">
                Verified span [{selectedPoint.start}–{selectedPoint.end}]:
              </span>{' '}
              Highlighting evidence for{' '}
              <span className="font-medium text-[#172338]">
                {selectedPoint.decision}
              </span>
            </p>
          ) : (
            <p className="flex items-start gap-2 text-amber-900">
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <span>
                No verified text span is attached to this item. Review manually
                before confirming.
              </span>
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
