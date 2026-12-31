import type { RequirementStatus } from '../../types';

export const QUESTION_SET_SCHEMA_VERSION = 1 as const;
export const REPLY_CODE_SCHEMA_VERSION = 1 as const;
export const MAX_ENCODED_LINK_PAYLOAD = 12000;
export const MAX_REPLY_CODE_LENGTH = 8000;

export interface ShareableQuestion {
  id: string;
  text: string;
  options: string[];
  category?: string;
}

export interface QuestionSetPayload {
  v: typeof QUESTION_SET_SCHEMA_VERSION;
  setId: string;
  projectTitle: string;
  intro?: string;
  questions: ShareableQuestion[];
}

export type ClientAnswerKind = 'option' | 'custom' | 'not_sure' | 'empty';

export interface ClientAnswerEntry {
  kind: ClientAnswerKind;
  value: string;
}

export interface ReplyCodePayload {
  v: typeof REPLY_CODE_SCHEMA_VERSION;
  setId: string;
  answers: Record<string, ClientAnswerEntry>;
}

export interface StoredQuestionSetQuestion extends ShareableQuestion {
  sourcePointId?: string;
  decision: string;
}

export interface StoredQuestionSetRecord {
  setId: string;
  projectTitle: string;
  questions: StoredQuestionSetQuestion[];
  shareUrl: string;
  createdAt: string;
}

export interface ImportedReplyRecord {
  code: string;
  setId: string;
  importedAt: string;
  appliedCount: number;
}

export type ProposalResolution =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'keep_unresolved';

export interface AnswerReviewProposal {
  questionId: string;
  questionText: string;
  sourcePointId?: string;
  decision: string;
  currentStatus?: RequirementStatus;
  answer: ClientAnswerEntry;
  proposedStatus: RequirementStatus;
  proposedDecisionText: string;
  actionSummary: string;
  canApply: boolean;
  resolution: ProposalResolution;
}
