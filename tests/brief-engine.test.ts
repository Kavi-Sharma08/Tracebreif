import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildProjectBrief,
  isBriefOutdated,
  regenerateProjectBrief,
} from '../src/features/brief/lib/buildProjectBrief';
import { formatBriefAsMarkdown } from '../src/features/brief/lib/formatBriefMarkdown';
import {
  loadProjectBrief,
  saveProjectBrief,
} from '../src/features/brief/lib/persistence';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import type { Project } from '../src/types';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

describe('buildProjectBrief', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('includes only valid confirmed requirements in confirmed scope and keeps developer-added distinguishable', () => {
    const project: Project = {
      projectType: 'Bakery Website',
      request: BAKERY_REQUEST,
      questions: [],
      edits: {},
      points: [
        {
          id: 'p1',
          type: 'deliverable',
          decision: 'Website for the bakery',
          quote: 'website for my bakery',
          start: 20,
          end: 41,
          status: 'Confirmed',
          tags: [],
          reason: 'Verified',
          source: 'request',
          evidenceValid: true,
        },
        {
          id: 'p2',
          type: 'feature',
          decision: 'Fabricated login portal',
          quote: 'not in text',
          start: -1,
          end: -1,
          status: 'Confirmed',
          tags: [],
          reason: 'Invalid',
          source: 'request',
          evidenceValid: false,
        },
        {
          id: 'p3',
          type: 'constraint',
          decision: 'WCAG AA accessibility',
          quote: '',
          start: -1,
          end: -1,
          status: 'Confirmed',
          tags: [],
          reason: 'Added by developer',
          source: 'developer',
          evidenceValid: true,
        },
        {
          id: 'p4',
          type: 'constraint',
          decision: 'Excluded: no blog needed',
          quote: "I don't need a blog",
          start: 0,
          end: 10,
          status: 'Unclear',
          tags: ['Excluded'],
          reason: 'Excluded',
          source: 'request',
          evidenceValid: true,
        },
      ],
    };

    const brief = buildProjectBrief(project);

    expect(brief.confirmedItems.map((i) => i.text)).toEqual([
      'Website for the bakery',
      'WCAG AA accessibility',
    ]);
    expect(brief.confirmedItems[1].sourceType).toBe('developer');
    expect(brief.toBeConfirmedItems.map((i) => i.text).join(' ')).toContain(
      'Fabricated login portal',
    );
    expect(brief.exclusionItems.map((i) => i.text).join(' ')).toContain(
      'Excluded: no blog needed',
    );
  });

  it('produces a sensible empty state for an empty project', () => {
    const empty: Project = {
      request: '',
      points: [],
      questions: [],
      edits: {},
    };
    const brief = buildProjectBrief(empty);

    expect(brief.title).toBe('Project Brief');
    expect(brief.summary).toContain('No requirements have been confirmed yet');
    expect(brief.confirmedItems).toEqual([]);
    expect(brief.toBeConfirmedItems).toEqual([]);
    expect(brief.exclusionItems).toEqual([]);
    expect(brief.checklist).toEqual([]);
  });

  it('handles the bakery acceptance scenario without duplicate or pre-completed tasks', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for the bakery',
        quote: 'website for my bakery',
      },
      {
        type: 'feature',
        decision: 'Customers can order cakes online',
        quote: 'order cakes online',
      },
      {
        type: 'responsibility',
        decision: 'Client will provide photos',
        quote: "I'll send the photos",
      },
      {
        type: 'constraint',
        decision: 'Modern design',
        quote: 'modern',
      },
      {
        type: 'date',
        decision: 'Quickly',
        quote: 'quickly',
      },
    ]);

    const brief = buildProjectBrief(project);

    expect(brief.confirmedItems.map((i) => i.text)).toEqual([
      'Website for the bakery',
      'Customers can order cakes online',
      'Client will provide photos',
    ]);
    expect(brief.exclusionItems).toEqual([]);
    expect(brief.toBeConfirmedItems.length).toBeGreaterThanOrEqual(6);

    const normalizedChecklist = brief.checklist.map((t) =>
      t.text.trim().toLowerCase(),
    );
    expect(new Set(normalizedChecklist).size).toBe(normalizedChecklist.length);
    expect(brief.checklist.every((t) => t.completed === false)).toBe(true);
  });

  it('preserves developer edits and checklist completion during regeneration', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for the bakery',
        quote: 'website for my bakery',
      },
      {
        type: 'constraint',
        decision: 'Modern design',
        quote: 'modern',
      },
    ]);

    const initial = buildProjectBrief(project);
    const pagesTask = initial.checklist.find((t) =>
      t.text.includes('required website pages'),
    );
    expect(pagesTask).toBeDefined();

    const edited = {
      ...initial,
      summary: 'Custom developer summary.',
      summaryEdited: true,
      confirmedItems: initial.confirmedItems.map((item) => ({
        ...item,
        text: 'Custom bakery website scope',
        isEdited: true,
      })),
      checklist: initial.checklist.map((task) =>
        task.id === pagesTask?.id ? { ...task, completed: true } : task,
      ),
    };

    // Update Phase 3: confirm "Modern design"
    const updatedProject: Project = {
      ...project,
      points: project.points.map((p) =>
        p.decision === 'Modern design' ? { ...p, status: 'Confirmed' } : p,
      ),
    };

    expect(isBriefOutdated(edited, updatedProject)).toBe(true);

    const regenerated = regenerateProjectBrief(edited, updatedProject);
    expect(regenerated.summary).toBe('Custom developer summary.');
    expect(regenerated.confirmedItems.map((i) => i.text)).toContain(
      'Custom bakery website scope',
    );
    expect(regenerated.confirmedItems.map((i) => i.text)).toContain(
      'Modern design',
    );
    expect(
      regenerated.checklist.find((t) => t.id === pagesTask?.id)?.completed,
    ).toBe(true);
    expect(isBriefOutdated(regenerated, updatedProject)).toBe(false);
  });

  it('formats complete Markdown output with all sections', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for the bakery',
        quote: 'website for my bakery',
      },
    ]);
    const brief = buildProjectBrief(project);
    const md = formatBriefAsMarkdown(brief, BAKERY_REQUEST);

    expect(md).toContain('# Bakery Website');
    expect(md).toContain('## Project Overview');
    expect(md).toContain('## Confirmed Scope');
    expect(md).toContain('## Items to Be Confirmed');
    expect(md).toContain('## Exclusions');
    expect(md).toContain('## Project Checklist');
    expect(md).toContain('- [ ]');
  });

  it('handles corrupted localStorage brief data safely', () => {
    window.localStorage.setItem('tracebrief.brief.project.v1', '{broken-json');
    expect(loadProjectBrief()).toBeNull();

    window.localStorage.setItem(
      'tracebrief.brief.project.v1',
      JSON.stringify({ invalid: true }),
    );
    expect(loadProjectBrief()).toBeNull();

    const valid = buildProjectBrief({
      request: 'Simple site',
      points: [],
      questions: [],
      edits: {},
    });
    expect(saveProjectBrief(valid)).toBe(true);
    expect(loadProjectBrief()?.title).toBe('Project Brief');
  });
});
