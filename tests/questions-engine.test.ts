import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadQuestionsWorkspace,
  saveQuestionsWorkspace,
} from '../src/features/questions/lib/persistence';
import {
  formatQuestionsForClient,
  generateQuestionsWorkspace,
  regenerateQuestionsWorkspace,
  sortQuestions,
  splitTopFiveQuestions,
} from '../src/features/questions/lib/prioritizeQuestions';
import {
  calculateTotalScore,
  clampScoreFactor,
} from '../src/features/questions/lib/scoreQuestions';
import type { PrioritizedQuestion } from '../src/features/questions/types';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import type { Project } from '../src/types';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

describe('Question scoring and prioritization engine', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('clamps E, T, C, D factors to 0-3 and computes total score accurately', () => {
    expect(clampScoreFactor(-2)).toBe(0);
    expect(clampScoreFactor(1.4)).toBe(1);
    expect(clampScoreFactor(5)).toBe(3);

    expect(
      calculateTotalScore({ effort: 3, timeline: 2, cost: 3, dependency: 3 }),
    ).toBe(11);
    expect(
      calculateTotalScore({ effort: 0, timeline: 0, cost: 0, dependency: 0 }),
    ).toBe(0);
  });

  it('sorts highest score first, prioritizes Unclear over Missing on ties, and splits top 5', () => {
    const base = (
      id: string,
      status: PrioritizedQuestion['status'],
      totalScore: number,
      decision: string,
    ): PrioritizedQuestion => ({
      id,
      decision,
      text: `Question ${id}`,
      options: ['A', 'B'],
      why: 'Why',
      status,
      category: 'Features',
      scores: { effort: 1, timeline: 1, cost: 1, dependency: 1 },
      totalScore,
      rationale: 'Rationale',
      isEdited: false,
      origin: 'generated',
    });

    const input = [
      base('q1', 'Missing', 7, 'Z decision'),
      base('q2', 'Unclear', 7, 'B decision'),
      base('q3', 'Missing', 11, 'Payments'),
      base('q4', 'Unclear', 5, 'Design'),
      base('q5', 'Missing', 6, 'Content'),
      base('q6', 'Missing', 6, 'Completion'),
      base('q7', 'Missing', 4, 'Low priority'),
    ];

    const sorted = sortQuestions(input);
    expect(sorted[0].id).toBe('q3'); // 11
    expect(sorted[1].id).toBe('q2'); // 7 Unclear beats 7 Missing
    expect(sorted[2].id).toBe('q1'); // 7 Missing

    const { topFive, otherQuestions } = splitTopFiveQuestions(sorted);
    expect(topFive).toHaveLength(5);
    expect(otherQuestions).toHaveLength(2);
  });

  it('generates top 5 + remaining questions for the bakery scenario without Confirmed or Excluded items', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for my bakery',
        quote: 'website for my bakery',
      },
      {
        type: 'feature',
        decision: 'Customers can order cakes online',
        quote: 'order cakes online',
      },
      {
        type: 'responsibility',
        decision: 'Client will send photos',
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
      {
        type: 'constraint',
        decision: 'Excluded: no blog needed',
        quote: "I don't need a blog",
      },
    ]);

    const workspace = generateQuestionsWorkspace(project);
    const { topFive, otherQuestions } = splitTopFiveQuestions(
      workspace.questions,
    );

    expect(topFive).toHaveLength(5);
    expect(otherQuestions.length).toBeGreaterThanOrEqual(1);
    expect(topFive[0].category).toBe('Payments');
    expect(topFive[0].totalScore).toBe(11);

    const allDecisions = workspace.questions.map((q) => q.decision);
    expect(allDecisions).not.toContain('Website for my bakery');
    expect(allDecisions).not.toContain('Customers can order cakes online');
    expect(allDecisions).not.toContain('Excluded: no blog needed');
  });

  it('prevents duplicate questions for overlapping deadline items', () => {
    const project: Project = {
      projectType: 'Website',
      request: 'Launch soon. Need a deadline.',
      questions: [],
      edits: {},
      points: [
        {
          id: 'd1',
          type: 'date',
          decision: 'Soon',
          quote: 'soon',
          start: 7,
          end: 11,
          status: 'Unclear',
          tags: [],
          reason: 'Vague',
          source: 'request',
          evidenceValid: true,
        },
        {
          id: 'd2',
          type: 'date',
          decision: 'Deadline',
          quote: '',
          start: -1,
          end: -1,
          status: 'Missing',
          tags: [],
          reason: 'Missing deadline',
          source: 'request',
        },
      ],
    };

    const ws = generateQuestionsWorkspace(project);
    expect(ws.questions).toHaveLength(1);
  });

  it('preserves manual edits and removes confirmed items on regeneration', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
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

    const initial = generateQuestionsWorkspace(project);
    const designQ = initial.questions.find((q) => q.category === 'Design');
    expect(designQ).toBeDefined();

    const edited = {
      ...initial,
      questions: initial.questions.map((q) =>
        q.id === designQ?.id
          ? { ...q, text: 'Custom edited design question?', isEdited: true }
          : q,
      ),
    };

    // Confirm the deadline in Phase 3
    const updatedProject: Project = {
      ...project,
      points: project.points.map((p) =>
        p.decision === 'Quickly' ? { ...p, status: 'Confirmed' } : p,
      ),
    };

    const regenerated = regenerateQuestionsWorkspace(edited, updatedProject);
    expect(regenerated.questions.map((q) => q.text)).toContain(
      'Custom edited design question?',
    );
    expect(
      regenerated.questions.some((q) => q.decision === 'Quickly'),
    ).toBe(false);
  });

  it('formats client-facing Markdown without internal E/T/C/D scoring jargon', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      { type: 'constraint', decision: 'Modern design', quote: 'modern' },
    ]);
    const ws = generateQuestionsWorkspace(project);
    const { topFive, otherQuestions } = splitTopFiveQuestions(ws.questions);
    const md = formatQuestionsForClient(topFive, otherQuestions, 'Bakery Website');

    expect(md).toContain('# Questions for Bakery Website');
    expect(md).toContain('## Five Questions That Matter Most');
    expect(md).not.toContain('Score 11 / 12');
    expect(md).not.toContain('E:3');
  });

  it('handles corrupted localStorage questions data safely', () => {
    window.localStorage.setItem('tracebrief.questions.project.v1', '{bad');
    expect(loadQuestionsWorkspace()).toBeNull();

    window.localStorage.setItem(
      'tracebrief.questions.project.v1',
      JSON.stringify({ wrong: 123 }),
    );
    expect(loadQuestionsWorkspace()).toBeNull();

    const valid = generateQuestionsWorkspace({
      projectType: 'Site',
      request: 'Need a site soon',
      points: [],
      questions: [],
      edits: {},
    });
    expect(saveQuestionsWorkspace(valid)).toBe(true);
    expect(loadQuestionsWorkspace()?.questions).toEqual([]);
  });
});
