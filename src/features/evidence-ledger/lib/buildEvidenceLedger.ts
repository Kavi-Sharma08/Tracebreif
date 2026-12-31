import type { Project, RequirementPoint } from '../../../types';
import { buildProjectBrief } from '../../brief/lib/buildProjectBrief';
import type { BriefItem, ProjectBriefData } from '../../brief/types';
import type {
  EvidenceLedgerData,
  EvidenceLedgerEntry,
  UnusedEvidenceItem,
} from '../types';

const GREETING_ONLY_PATTERN =
  /^(hi|hello|hey|thanks|thank you|regards|cheers)[!.,\s]*$/i;

function mapBriefItemToLedgerEntry(
  item: BriefItem,
  briefSection: EvidenceLedgerEntry['briefSection'],
  pointsById: Map<string, RequirementPoint>,
): EvidenceLedgerEntry {
  const sourcePoint = item.sourcePointId
    ? pointsById.get(item.sourcePointId)
    : undefined;

  // Custom brief items or developer-originated items without a client request point
  if (
    item.origin === 'custom' &&
    (!sourcePoint || sourcePoint.source === 'developer')
  ) {
    return {
      id: `led_${item.id}`,
      briefItemId: item.id,
      briefSection,
      statement: item.text,
      sourceCategory: 'developer',
      sourcePointId: sourcePoint?.id,
      requirementType: sourcePoint?.type ?? item.category,
      requirementStatus:
        sourcePoint?.status ??
        (briefSection === 'confirmed'
          ? 'Confirmed'
          : briefSection === 'exclusions'
            ? 'Unclear'
            : 'Unclear'),
      tags: sourcePoint?.tags ?? (briefSection === 'exclusions' ? ['Excluded'] : []),
      quote: '',
      start: -1,
      end: -1,
      evidenceValid: true,
      isEdited: Boolean(item.isEdited),
      reason: 'Added manually by developer.',
      canNavigateToReview: Boolean(sourcePoint),
    };
  }

  // Linked source point was deleted/removed from Phase 3 review
  if (item.sourcePointId && !sourcePoint) {
    return {
      id: `led_${item.id}`,
      briefItemId: item.id,
      briefSection,
      statement: item.text,
      sourceCategory: 'unlinked',
      sourcePointId: item.sourcePointId,
      requirementType: item.category,
      tags: briefSection === 'exclusions' ? ['Excluded'] : [],
      quote: '',
      start: -1,
      end: -1,
      evidenceValid: false,
      isEdited: Boolean(item.isEdited),
      reason: 'Source not linked — developer verification required',
      canNavigateToReview: false,
    };
  }

  if (!sourcePoint) {
    if (item.sourceType === 'developer') {
      return {
        id: `led_${item.id}`,
        briefItemId: item.id,
        briefSection,
        statement: item.text,
        sourceCategory: 'developer',
        requirementType: item.category,
        tags: [],
        quote: '',
        start: -1,
        end: -1,
        evidenceValid: true,
        isEdited: Boolean(item.isEdited),
        reason: 'Added manually by developer.',
        canNavigateToReview: false,
      };
    }

    return {
      id: `led_${item.id}`,
      briefItemId: item.id,
      briefSection,
      statement: item.text,
      sourceCategory: 'unlinked',
      requirementType: item.category,
      tags: [],
      quote: '',
      start: -1,
      end: -1,
      evidenceValid: false,
      isEdited: Boolean(item.isEdited),
      reason: 'Source not linked — developer verification required',
      canNavigateToReview: false,
    };
  }

  // Application-generated Missing clarifications
  if (sourcePoint.status === 'Missing') {
    return {
      id: `led_${item.id}`,
      briefItemId: item.id,
      briefSection,
      statement: item.text,
      sourceCategory: 'generated',
      sourcePointId: sourcePoint.id,
      requirementType: sourcePoint.type,
      requirementStatus: sourcePoint.status,
      tags: sourcePoint.tags,
      quote: '',
      start: -1,
      end: -1,
      evidenceValid: false,
      isEdited: Boolean(item.isEdited),
      reason: sourcePoint.reason,
      whyItMatters: sourcePoint.whyItMatters,
      canNavigateToReview: true,
    };
  }

  // Developer-added requirement in Phase 3
  if (sourcePoint.source === 'developer') {
    return {
      id: `led_${item.id}`,
      briefItemId: item.id,
      briefSection,
      statement: item.text,
      sourceCategory: 'developer',
      sourcePointId: sourcePoint.id,
      requirementType: sourcePoint.type,
      requirementStatus: sourcePoint.status,
      tags: sourcePoint.tags,
      quote: sourcePoint.quote,
      start: sourcePoint.start,
      end: sourcePoint.end,
      evidenceValid: true,
      isEdited: Boolean(item.isEdited),
      reason: sourcePoint.reason,
      canNavigateToReview: true,
    };
  }

  // Client-request evidence
  const hasValidSpan =
    sourcePoint.evidenceValid !== false &&
    sourcePoint.start >= 0 &&
    sourcePoint.end > sourcePoint.start;

  return {
    id: `led_${item.id}`,
    briefItemId: item.id,
    briefSection,
    statement: item.text,
    sourceCategory: 'client',
    sourcePointId: sourcePoint.id,
    requirementType: sourcePoint.type,
    requirementStatus: sourcePoint.status,
    tags: sourcePoint.tags,
    quote: sourcePoint.quote,
    start: sourcePoint.start,
    end: sourcePoint.end,
    evidenceValid: hasValidSpan,
    isEdited: Boolean(item.isEdited),
    reason: sourcePoint.reason,
    canNavigateToReview: true,
  };
}

function collectUnusedRequestEvidence(
  project: Project,
  confirmedBriefIds: Set<string>,
): UnusedEvidenceItem[] {
  const items: UnusedEvidenceItem[] = [];
  const coveredSpans: Array<{ start: number; end: number }> = [];

  for (const point of project.points) {
    if (point.start >= 0 && point.end > point.start) {
      coveredSpans.push({ start: point.start, end: point.end });
    }

    if (point.source !== 'request' || point.status === 'Missing') {
      continue;
    }

    // Confirmed and included in brief confirmed scope -> not unused
    if (point.status === 'Confirmed' && confirmedBriefIds.has(point.id)) {
      continue;
    }

    if (point.tags.includes('Excluded')) {
      items.push({
        id: `unused_${point.id}`,
        text: point.quote || point.decision,
        start: point.start,
        end: point.end,
        status: 'excluded',
        sourcePointId: point.id,
        reason: 'Reviewed and excluded by developer.',
      });
      continue;
    }

    if (point.evidenceValid === false || point.start < 0) {
      items.push({
        id: `unused_${point.id}`,
        text: point.quote || point.decision,
        start: -1,
        end: -1,
        status: 'invalid-evidence',
        sourcePointId: point.id,
        reason: point.reason || 'Unverified or invalid evidence.',
      });
      continue;
    }

    items.push({
      id: `unused_${point.id}`,
      text: point.quote || point.decision,
      start: point.start,
      end: point.end,
      status: 'reviewed-unresolved',
      sourcePointId: point.id,
      reason: point.reason || 'Reviewed but unresolved.',
    });
  }

  // Find meaningful sentence segments in original request not overlapping any covered span
  const sentenceRegex = /[^.!?\n]+[.!?]?/g;
  let match: RegExpExecArray | null;
  while ((match = sentenceRegex.exec(project.request)) !== null) {
    const raw = match[0];
    const trimmed = raw.trim();
    if (!trimmed || GREETING_ONLY_PATTERN.test(trimmed)) {
      continue;
    }

    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
    if (wordCount < 4) {
      continue;
    }

    const leadingSpaces = raw.length - raw.trimStart().length;
    const segStart = match.index + leadingSpaces;
    const segEnd = segStart + trimmed.length;

    const overlapsCovered = coveredSpans.some(
      (span) => span.start < segEnd && span.end > segStart,
    );

    if (!overlapsCovered) {
      items.push({
        id: `unused_seg_${segStart}_${segEnd}`,
        text: trimmed,
        start: segStart,
        end: segEnd,
        status: 'not-represented',
        reason:
          'Not represented in the current brief (unclassified request segment).',
      });
    }
  }

  return items;
}

/**
 * Deterministically derives the Evidence Ledger from the reviewed Phase 3
 * Project and Phase 4 ProjectBriefData using stable IDs.
 */
export function buildEvidenceLedger(
  project: Project,
  brief: ProjectBriefData | null,
): EvidenceLedgerData {
  const effectiveBrief = brief ?? buildProjectBrief(project);
  const pointsById = new Map<string, RequirementPoint>(
    project.points.map((p) => [p.id, p]),
  );

  const entries: EvidenceLedgerEntry[] = [
    ...effectiveBrief.confirmedItems.map((item) =>
      mapBriefItemToLedgerEntry(item, 'confirmed', pointsById),
    ),
    ...effectiveBrief.toBeConfirmedItems.map((item) =>
      mapBriefItemToLedgerEntry(item, 'toBeConfirmed', pointsById),
    ),
    ...effectiveBrief.exclusionItems.map((item) =>
      mapBriefItemToLedgerEntry(item, 'exclusions', pointsById),
    ),
  ];

  const confirmedBriefPointIds = new Set(
    effectiveBrief.confirmedItems
      .map((item) => item.sourcePointId)
      .filter((id): id is string => Boolean(id)),
  );

  const unusedEvidence = collectUnusedRequestEvidence(
    project,
    confirmedBriefPointIds,
  );

  const summary = {
    briefStatements: entries.length,
    clientSupported: entries.filter((e) => e.sourceCategory === 'client').length,
    developerAdded: entries.filter((e) => e.sourceCategory === 'developer')
      .length,
    applicationGenerated: entries.filter(
      (e) => e.sourceCategory === 'generated',
    ).length,
    unresolvedEvidence: entries.filter(
      (e) =>
        e.requirementStatus === 'Unclear' ||
        e.requirementStatus === 'Missing' ||
        e.sourceCategory === 'unlinked',
    ).length,
    unusedEvidence: unusedEvidence.length,
  };

  return {
    entries,
    unusedEvidence,
    summary,
  };
}
