import { z } from 'zod';
import { readStorage, removeStorage, writeStorage } from '../../../lib/storage';
import type { QuestionsWorkspaceData } from '../types';

const QUESTIONS_STORAGE_KEY = 'tracebrief.questions.project.v1';

const ScoreFactorSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);

const PrioritizedQuestionSchema = z.object({
  id: z.string().min(1),
  sourcePointId: z.string().optional(),
  decision: z.string(),
  text: z.string().min(1),
  options: z.array(z.string()),
  why: z.string(),
  status: z.enum(['Unclear', 'Missing', 'Custom']),
  category: z.string(),
  scores: z.object({
    effort: ScoreFactorSchema,
    timeline: ScoreFactorSchema,
    cost: ScoreFactorSchema,
    dependency: ScoreFactorSchema,
  }),
  totalScore: z.number(),
  rationale: z.string(),
  isEdited: z.boolean(),
  origin: z.enum(['generated', 'custom']),
  manualOrder: z.number().optional(),
});

const StoredQuestionsSchema = z.object({
  questions: z.array(PrioritizedQuestionSchema),
  hasManualOrder: z.boolean(),
  sourceFingerprint: z.string(),
  generatedAt: z.string(),
  updatedAt: z.string(),
});

export function loadQuestionsWorkspace(): QuestionsWorkspaceData | null {
  const raw = readStorage<unknown>(QUESTIONS_STORAGE_KEY, null);
  if (!raw) {
    return null;
  }
  const parsed = StoredQuestionsSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  return parsed.data;
}

export function saveQuestionsWorkspace(data: QuestionsWorkspaceData): boolean {
  return writeStorage(QUESTIONS_STORAGE_KEY, data);
}

export function clearQuestionsWorkspace(): boolean {
  return removeStorage(QUESTIONS_STORAGE_KEY);
}
