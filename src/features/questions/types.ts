export type ScoreFactor = 0 | 1 | 2 | 3;

export interface PriorityScores {
  effort: ScoreFactor;
  timeline: ScoreFactor;
  cost: ScoreFactor;
  dependency: ScoreFactor;
}

export interface PrioritizedQuestion {
  id: string;
  sourcePointId?: string;
  decision: string;
  text: string;
  options: string[];
  why: string;
  status: 'Unclear' | 'Missing' | 'Custom';
  category: string;
  scores: PriorityScores;
  totalScore: number;
  rationale: string;
  isEdited: boolean;
  origin: 'generated' | 'custom';
  manualOrder?: number;
}

export interface QuestionsWorkspaceData {
  questions: PrioritizedQuestion[];
  hasManualOrder: boolean;
  sourceFingerprint: string;
  generatedAt: string;
  updatedAt: string;
}
