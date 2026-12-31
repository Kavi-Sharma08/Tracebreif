import { z } from 'zod';
import { readStorage, removeStorage, writeStorage } from '../../../lib/storage';
import type { Project } from '../../../types';

const REVIEW_STORAGE_KEY = 'tracebrief.review.project.v1';

const RequirementPointSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['deliverable', 'feature', 'constraint', 'date', 'responsibility']),
  decision: z.string(),
  quote: z.string(),
  start: z.number(),
  end: z.number(),
  status: z.enum(['Confirmed', 'Unclear', 'Missing']),
  tags: z.array(z.enum(['Tentative', 'Excluded'])),
  reason: z.string(),
  source: z.enum(['request', 'developer', 'client']),
  evidenceValid: z.boolean().optional(),
  suggestedStatus: z.enum(['Confirmed', 'Unclear', 'Missing']).optional(),
  suggestedTags: z.array(z.enum(['Tentative', 'Excluded'])).optional(),
  isOverride: z.boolean().optional(),
  originalCandidate: z
    .object({
      type: z.enum(['deliverable', 'feature', 'constraint', 'date', 'responsibility']),
      decision: z.string(),
      quote: z.string(),
    })
    .optional(),
  whyItMatters: z.string().optional(),
});

const QuestionSchema = z.object({
  decision: z.string(),
  text: z.string(),
  options: z.array(z.string()),
  why: z.string(),
  effort: z.string(),
  timeline: z.string(),
  cost: z.string(),
  dependency: z.string(),
});

const StoredProjectSchema = z.object({
  projectType: z.string().optional(),
  request: z.string().min(1),
  points: z.array(RequirementPointSchema),
  questions: z.array(QuestionSchema).default([]),
  edits: z
    .object({
      summary: z.string().optional(),
      deliverablesOrder: z.array(z.string()).optional(),
      notes: z.string().optional(),
      updatedAt: z.string().optional(),
    })
    .default({}),
});

export function loadReviewProject(): Project | null {
  const raw = readStorage<unknown>(REVIEW_STORAGE_KEY, null);
  if (!raw) {
    return null;
  }
  const parsed = StoredProjectSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  return parsed.data as Project;
}

export function saveReviewProject(project: Project): boolean {
  return writeStorage(REVIEW_STORAGE_KEY, project);
}

export function clearReviewProject(): boolean {
  return removeStorage(REVIEW_STORAGE_KEY);
}
