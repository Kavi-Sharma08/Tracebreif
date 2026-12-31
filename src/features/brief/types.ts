import type { RequirementSource, RequirementType } from '../../types';

export type BriefSectionKey =
  | 'overview'
  | 'confirmed'
  | 'toBeConfirmed'
  | 'exclusions'
  | 'checklist';

export interface BriefItem {
  id: string;
  text: string;
  category?: RequirementType;
  sourcePointId?: string;
  origin: 'generated' | 'custom';
  sourceType?: RequirementSource;
  isEdited?: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  origin: 'generated' | 'custom';
  sourcePointId?: string;
  isEdited?: boolean;
}

export interface BriefSectionHeadings {
  overview: string;
  confirmed: string;
  toBeConfirmed: string;
  exclusions: string;
  checklist: string;
}

export interface ProjectBriefData {
  title: string;
  titleEdited?: boolean;
  summary: string;
  summaryEdited?: boolean;
  sectionHeadings: BriefSectionHeadings;
  confirmedItems: BriefItem[];
  toBeConfirmedItems: BriefItem[];
  exclusionItems: BriefItem[];
  checklist: ChecklistItem[];
  sourceFingerprint: string;
  generatedAt: string;
  updatedAt: string;
}
