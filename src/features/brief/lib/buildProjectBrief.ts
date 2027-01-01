import { createId } from '../../../lib/utils';
import type { Project, RequirementPoint } from '../../../types';
import type {
  BriefItem,
  ChecklistItem,
  ProjectBriefData,
} from '../types';

export const DEFAULT_SECTION_HEADINGS = {
  overview: 'Project Overview',
  confirmed: 'Confirmed Scope',
  toBeConfirmed: 'Items to Be Confirmed',
  exclusions: 'Exclusions',
  checklist: 'Project Checklist',
} as const;

function hasValidConfirmedEvidence(point: RequirementPoint): boolean {
  if (point.status !== 'Confirmed') {
    return false;
  }
  if (point.tags.includes('Excluded')) {
    return false;
  }
  if (point.source !== 'request' || point.isOverride) {
    return true;
  }
  return (
    point.evidenceValid !== false &&
    point.start >= 0 &&
    point.end > point.start
  );
}

/**
 * Computes a deterministic fingerprint of the Phase 3 project data
 * so the brief workspace can detect when review decisions have changed.
 */
export function computeProjectFingerprint(project: Project): string {
  const pointSig = project.points
    .map(
      (p) =>
        `${p.id}:${p.type}:${p.status}:${p.tags.join(',')}:${p.decision}:${p.source}:${p.evidenceValid ?? true}`,
    )
    .join('|');
  return `${project.projectType ?? ''}::${project.request}::${pointSig}`;
}

export function isBriefOutdated(
  brief: ProjectBriefData,
  project: Project,
): boolean {
  return brief.sourceFingerprint !== computeProjectFingerprint(project);
}

function buildGeneratedSummary(confirmedPoints: RequirementPoint[]): string {
  if (confirmedPoints.length === 0) {
    return 'No requirements have been confirmed yet. Review the client request and resolve open items before committing to scope.';
  }
  const topDecisions = confirmedPoints
    .slice(0, 4)
    .map((p) => p.decision.replace(/\.$/, ''));
  return `Confirmed scope covers: ${topDecisions.join('; ')}.`;
}

function formatToBeConfirmedText(point: RequirementPoint): string {
  if (point.status === 'Missing') {
    return `Clarify ${point.decision.toLowerCase()}: ${point.reason}`;
  }
  if (point.tags.includes('Tentative')) {
    return `Confirm tentative item: ${point.decision}`;
  }
  return `Clarify "${point.quote || point.decision}": ${point.decision}`;
}

function buildChecklistFromPoints(
  confirmedPoints: RequirementPoint[],
  unresolvedPoints: RequirementPoint[],
): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (
    text: string,
    sourcePointId?: string,
  ) => {
    const normalized = text.trim().toLowerCase().replace(/\.$/, '');
    if (!normalized || seenKeys.has(normalized)) {
      return;
    }
    seenKeys.add(normalized);
    items.push({
      id: createId('chk'),
      text,
      completed: false,
      origin: 'generated',
      sourcePointId,
    });
  };

  for (const point of confirmedPoints) {
    if (point.type === 'responsibility') {
      pushUnique(`Collect / verify: ${point.decision}`, point.id);
    }
  }

  for (const point of unresolvedPoints) {
    const lower = point.decision.toLowerCase();
    if (lower.includes('required pages')) {
      pushUnique('Confirm required website pages', point.id);
    } else if (lower.includes('payment')) {
      pushUnique('Confirm payment arrangements', point.id);
    } else if (lower.includes('product content') || lower.includes('pricing')) {
      pushUnique('Confirm product descriptions and pricing', point.id);
    } else if (lower.includes('delivery') || lower.includes('pickup')) {
      pushUnique('Confirm delivery or pickup arrangements', point.id);
    } else if (lower.includes('deadline') || point.type === 'date') {
      pushUnique('Agree on the project deadline', point.id);
    } else if (lower.includes('completion')) {
      pushUnique('Define completion criteria', point.id);
    } else if (lower.includes('modern') || lower.includes('design')) {
      pushUnique('Confirm design direction', point.id);
    } else {
      pushUnique(`Confirm: ${point.decision}`, point.id);
    }
  }

  if (confirmedPoints.length > 0) {
    pushUnique('Approve the final scope and design');
  }

  return items;
}

/**
 * Deterministically builds an editable ProjectBriefData from a reviewed Phase 3 Project.
 */
export function buildProjectBrief(project: Project): ProjectBriefData {
  const confirmedPoints = project.points.filter(hasValidConfirmedEvidence);
  const exclusionPoints = project.points.filter((p) =>
    p.tags.includes('Excluded'),
  );
  const unresolvedPoints = project.points.filter(
    (p) =>
      !p.tags.includes('Excluded') &&
      (p.status === 'Unclear' ||
        p.status === 'Missing' ||
        p.tags.includes('Tentative') ||
        (p.status === 'Confirmed' && !hasValidConfirmedEvidence(p))),
  );

  const now = new Date().toISOString();

  return {
    title: project.projectType?.trim() || 'Project Brief',
    summary: buildGeneratedSummary(confirmedPoints),
    sectionHeadings: { ...DEFAULT_SECTION_HEADINGS },
    confirmedItems: confirmedPoints.map((p) => ({
      id: createId('brf_c'),
      text: p.decision,
      category: p.type,
      sourcePointId: p.id,
      origin: 'generated',
      sourceType: p.source,
    })),
    toBeConfirmedItems: unresolvedPoints.map((p) => ({
      id: createId('brf_u'),
      text: formatToBeConfirmedText(p),
      category: p.type,
      sourcePointId: p.id,
      origin: 'generated',
      sourceType: p.source,
    })),
    exclusionItems: exclusionPoints.map((p) => ({
      id: createId('brf_x'),
      text: p.quote ? `${p.decision} (“${p.quote}”)` : p.decision,
      category: p.type,
      sourcePointId: p.id,
      origin: 'generated',
      sourceType: p.source,
    })),
    checklist: buildChecklistFromPoints(confirmedPoints, unresolvedPoints),
    sourceFingerprint: computeProjectFingerprint(project),
    generatedAt: now,
    updatedAt: now,
  };
}

function mergeBriefItems(
  freshGenerated: BriefItem[],
  previousItems: BriefItem[],
): BriefItem[] {
  const previousBySource = new Map<string, BriefItem>();
  for (const item of previousItems) {
    if (item.sourcePointId) {
      previousBySource.set(item.sourcePointId, item);
    }
  }

  const mergedGenerated = freshGenerated.map((fresh) => {
    if (!fresh.sourcePointId) return fresh;
    const prev = previousBySource.get(fresh.sourcePointId);
    if (prev && prev.isEdited) {
      return {
        ...fresh,
        id: prev.id,
        text: prev.text,
        isEdited: true,
      };
    }
    return prev ? { ...fresh, id: prev.id } : fresh;
  });

  const customItems = previousItems.filter((item) => item.origin === 'custom');
  return [...mergedGenerated, ...customItems];
}

function mergeChecklistItems(
  freshChecklist: ChecklistItem[],
  previousChecklist: ChecklistItem[],
): ChecklistItem[] {
  const prevBySource = new Map<string, ChecklistItem>();
  const prevByText = new Map<string, ChecklistItem>();

  for (const item of previousChecklist) {
    if (item.sourcePointId) {
      prevBySource.set(item.sourcePointId, item);
    }
    prevByText.set(item.text.trim().toLowerCase(), item);
  }

  const mergedGenerated = freshChecklist.map((fresh) => {
    const prev =
      (fresh.sourcePointId ? prevBySource.get(fresh.sourcePointId) : undefined) ??
      prevByText.get(fresh.text.trim().toLowerCase());

    if (!prev) return fresh;
    return {
      ...fresh,
      id: prev.id,
      completed: prev.completed,
      text: prev.isEdited ? prev.text : fresh.text,
      isEdited: prev.isEdited,
    };
  });

  const customTasks = previousChecklist.filter(
    (item) => item.origin === 'custom',
  );
  return [...mergedGenerated, ...customTasks];
}

/**
 * Safely regenerates a brief from updated Phase 3 review data while preserving
 * developer edits, custom items, and checklist completion state.
 */
export function regenerateProjectBrief(
  existingBrief: ProjectBriefData,
  project: Project,
): ProjectBriefData {
  const fresh = buildProjectBrief(project);

  return {
    title: existingBrief.titleEdited ? existingBrief.title : fresh.title,
    titleEdited: existingBrief.titleEdited,
    summary: existingBrief.summaryEdited ? existingBrief.summary : fresh.summary,
    summaryEdited: existingBrief.summaryEdited,
    sectionHeadings: { ...existingBrief.sectionHeadings },
    confirmedItems: mergeBriefItems(
      fresh.confirmedItems,
      existingBrief.confirmedItems,
    ),
    toBeConfirmedItems: mergeBriefItems(
      fresh.toBeConfirmedItems,
      existingBrief.toBeConfirmedItems,
    ),
    exclusionItems: mergeBriefItems(
      fresh.exclusionItems,
      existingBrief.exclusionItems,
    ),
    checklist: mergeChecklistItems(fresh.checklist, existingBrief.checklist),
    sourceFingerprint: fresh.sourceFingerprint,
    generatedAt: existingBrief.generatedAt,
    updatedAt: new Date().toISOString(),
  };
}
