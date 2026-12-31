import { z } from 'zod';
import { readStorage, removeStorage, writeStorage } from '../../../lib/storage';
import type { ProjectBriefData } from '../types';

const BRIEF_STORAGE_KEY = 'tracebrief.brief.project.v1';

const BriefItemSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  category: z
    .enum(['deliverable', 'feature', 'constraint', 'date', 'responsibility'])
    .optional(),
  sourcePointId: z.string().optional(),
  origin: z.enum(['generated', 'custom']),
  sourceType: z.enum(['request', 'developer', 'client']).optional(),
  isEdited: z.boolean().optional(),
});

const ChecklistItemSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  completed: z.boolean(),
  origin: z.enum(['generated', 'custom']),
  sourcePointId: z.string().optional(),
  isEdited: z.boolean().optional(),
});

const StoredBriefSchema = z.object({
  title: z.string(),
  titleEdited: z.boolean().optional(),
  summary: z.string(),
  summaryEdited: z.boolean().optional(),
  sectionHeadings: z.object({
    overview: z.string(),
    confirmed: z.string(),
    toBeConfirmed: z.string(),
    exclusions: z.string(),
    checklist: z.string(),
  }),
  confirmedItems: z.array(BriefItemSchema),
  toBeConfirmedItems: z.array(BriefItemSchema),
  exclusionItems: z.array(BriefItemSchema),
  checklist: z.array(ChecklistItemSchema),
  sourceFingerprint: z.string(),
  generatedAt: z.string(),
  updatedAt: z.string(),
});

export function loadProjectBrief(): ProjectBriefData | null {
  const raw = readStorage<unknown>(BRIEF_STORAGE_KEY, null);
  if (!raw) {
    return null;
  }
  const parsed = StoredBriefSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  return parsed.data;
}

export function saveProjectBrief(brief: ProjectBriefData): boolean {
  return writeStorage(BRIEF_STORAGE_KEY, brief);
}

export function clearProjectBrief(): boolean {
  return removeStorage(BRIEF_STORAGE_KEY);
}
