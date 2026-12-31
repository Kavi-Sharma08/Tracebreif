import { z } from 'zod';
import { readStorage, removeStorage, writeStorage } from '../../../lib/storage';
import type { ImportedReplyRecord, StoredQuestionSetRecord } from '../types';

const ANSWER_LINK_STORAGE_KEY = 'tracebrief.answerLink.v1';

const StoredQuestionSetQuestionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  options: z.array(z.string()),
  category: z.string().optional(),
  sourcePointId: z.string().optional(),
  decision: z.string(),
});

const StoredQuestionSetRecordSchema = z.object({
  setId: z.string().min(1),
  projectTitle: z.string().min(1),
  questions: z.array(StoredQuestionSetQuestionSchema),
  shareUrl: z.string().min(1),
  createdAt: z.string(),
});

const ImportedReplyRecordSchema = z.object({
  code: z.string().min(1),
  setId: z.string().min(1),
  importedAt: z.string(),
  appliedCount: z.number(),
});

const StoredAnswerLinkStateSchema = z.object({
  questionSets: z.array(StoredQuestionSetRecordSchema),
  importedReplies: z.array(ImportedReplyRecordSchema),
});

export interface AnswerLinkStorageState {
  questionSets: StoredQuestionSetRecord[];
  importedReplies: ImportedReplyRecord[];
}

const EMPTY_STATE: AnswerLinkStorageState = {
  questionSets: [],
  importedReplies: [],
};

export function loadAnswerLinkState(): AnswerLinkStorageState {
  const raw = readStorage<unknown>(ANSWER_LINK_STORAGE_KEY, null);
  if (!raw) {
    return EMPTY_STATE;
  }
  const parsed = StoredAnswerLinkStateSchema.safeParse(raw);
  if (!parsed.success) {
    return EMPTY_STATE;
  }
  return parsed.data;
}

export function saveAnswerLinkState(state: AnswerLinkStorageState): boolean {
  return writeStorage(ANSWER_LINK_STORAGE_KEY, state);
}

export function clearAnswerLinkState(): boolean {
  return removeStorage(ANSWER_LINK_STORAGE_KEY);
}
