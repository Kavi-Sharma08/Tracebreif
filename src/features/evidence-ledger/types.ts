import type {
  RequirementStatus,
  RequirementTag,
  RequirementType,
} from '../../types';

export type ProvenanceSourceCategory =
  | 'client'
  | 'developer'
  | 'generated'
  | 'unlinked';

export interface EvidenceLedgerEntry {
  id: string;
  briefItemId: string;
  briefSection: 'confirmed' | 'toBeConfirmed' | 'exclusions';
  statement: string;
  sourceCategory: ProvenanceSourceCategory;
  sourcePointId?: string;
  requirementType?: RequirementType;
  requirementStatus?: RequirementStatus;
  tags: RequirementTag[];
  quote: string;
  start: number;
  end: number;
  evidenceValid: boolean;
  isEdited: boolean;
  reason: string;
  whyItMatters?: string;
  canNavigateToReview: boolean;
}

export type UnusedEvidenceStatus =
  | 'reviewed-unresolved'
  | 'excluded'
  | 'invalid-evidence'
  | 'not-represented';

export interface UnusedEvidenceItem {
  id: string;
  text: string;
  start: number;
  end: number;
  status: UnusedEvidenceStatus;
  sourcePointId?: string;
  reason: string;
}

export interface EvidenceLedgerSummaryData {
  briefStatements: number;
  clientSupported: number;
  developerAdded: number;
  applicationGenerated: number;
  unresolvedEvidence: number;
  unusedEvidence: number;
}

export interface EvidenceLedgerData {
  entries: EvidenceLedgerEntry[];
  unusedEvidence: UnusedEvidenceItem[];
  summary: EvidenceLedgerSummaryData;
}
