import type { RequirementType } from '../../../types';
import type { BriefItem, ProjectBriefData } from '../types';

const CATEGORY_LABELS: Record<RequirementType, string> = {
  deliverable: 'Deliverables',
  feature: 'Features',
  constraint: 'Constraints',
  date: 'Timeline',
  responsibility: 'Responsibilities',
};

const CATEGORY_ORDER: ReadonlyArray<RequirementType> = [
  'deliverable',
  'feature',
  'constraint',
  'date',
  'responsibility',
];

function formatConfirmedByCategory(items: BriefItem[]): string[] {
  if (items.length === 0) {
    return ['- None confirmed yet.'];
  }

  const lines: string[] = [];
  for (const cat of CATEGORY_ORDER) {
    const group = items.filter((item) => item.category === cat);
    if (group.length === 0) continue;
    lines.push(`### ${CATEGORY_LABELS[cat]}`);
    for (const item of group) {
      const tag =
        item.sourceType === 'developer'
          ? ' [Developer-added]'
          : item.origin === 'custom'
            ? ' [Custom]'
            : '';
      lines.push(`- ${item.text}${tag}`);
    }
  }

  const uncategorized = items.filter(
    (item) => !item.category || !CATEGORY_ORDER.includes(item.category),
  );
  for (const item of uncategorized) {
    const tag = item.origin === 'custom' ? ' [Custom]' : '';
    lines.push(`- ${item.text}${tag}`);
  }

  return lines;
}

/**
 * Formats the complete editable ProjectBriefData into clean, readable Markdown
 * suitable for copying and sharing.
 */
export function formatBriefAsMarkdown(
  brief: ProjectBriefData,
  originalRequest: string,
): string {
  const lines: string[] = [];

  lines.push(`# ${brief.title}`);
  lines.push('');
  lines.push(`## ${brief.sectionHeadings.overview}`);
  lines.push(brief.summary);
  if (originalRequest.trim()) {
    lines.push('');
    lines.push(`> **Original Client Request:** "${originalRequest.trim()}"`);
  }

  lines.push('');
  lines.push(`## ${brief.sectionHeadings.confirmed}`);
  lines.push(...formatConfirmedByCategory(brief.confirmedItems));

  lines.push('');
  lines.push(`## ${brief.sectionHeadings.toBeConfirmed}`);
  if (brief.toBeConfirmedItems.length === 0) {
    lines.push('- None.');
  } else {
    for (const item of brief.toBeConfirmedItems) {
      lines.push(`- [To be confirmed] ${item.text}`);
    }
  }

  lines.push('');
  lines.push(`## ${brief.sectionHeadings.exclusions}`);
  if (brief.exclusionItems.length === 0) {
    lines.push('- None.');
  } else {
    for (const item of brief.exclusionItems) {
      lines.push(`- [Excluded] ${item.text}`);
    }
  }

  lines.push('');
  lines.push(`## ${brief.sectionHeadings.checklist}`);
  if (brief.checklist.length === 0) {
    lines.push('- No checklist items.');
  } else {
    for (const task of brief.checklist) {
      const box = task.completed ? '[x]' : '[ ]';
      lines.push(`- ${box} ${task.text}`);
    }
  }

  return lines.join('\n');
}
