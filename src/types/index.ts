export type RequirementType =
  | 'deliverable'
  | 'feature'
  | 'constraint'
  | 'date'
  | 'responsibility';

export type RequirementStatus = 'Confirmed' | 'Unclear' | 'Missing';

export type RequirementTag = 'Tentative' | 'Excluded';

export type RequirementSource = 'ai' | 'manual' | 'client';

export interface RequirementPoint {
  id: string;
  type: RequirementType;
  decision: string;
  quote: string;
  start: number;
  end: number;
  status: RequirementStatus;
  tags: RequirementTag[];
  reason: string;
  source: RequirementSource;
}

export interface Question {
  decision: string;
  text: string;
  options: string[];
  why: string;
  effort: string;
  timeline: string;
  cost: string;
  dependency: string;
}

export interface ProjectEdits {
  summary?: string;
  deliverablesOrder?: string[];
  notes?: string;
  updatedAt?: string;
}

export interface Project {
  request: string;
  points: RequirementPoint[];
  questions: Question[];
  edits: ProjectEdits;
}
