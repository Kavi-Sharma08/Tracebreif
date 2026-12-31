import type { RequirementSource, RequirementStatus } from '../../types';

export type ScopeEngineChapter =
  | 'request'
  | 'evidence'
  | 'decisions'
  | 'blueprint'
  | 'approval';

export interface ScopeNodeItem {
  id: string;
  label: string;
  status: RequirementStatus;
  excluded?: boolean;
  source?: RequirementSource;
  meaning: string;
  evidence?: string;
  position: [number, number, number];
  targetView?: 'review' | 'brief' | 'ledger' | 'questions' | 'answer-link';
}

export interface ScopeEngineProps {
  chapter?: ScopeEngineChapter;
  nodes?: ScopeNodeItem[];
  compact?: boolean;
  onSelectNode?: (node: ScopeNodeItem) => void;
  className?: string;
}

export const DEFAULT_SCOPE_NODES: ReadonlyArray<ScopeNodeItem> = [
  {
    id: 'node-bakery-site',
    label: 'Bakery website',
    status: 'Confirmed',
    meaning: 'Explicitly requested deliverable backed by exact client wording.',
    evidence: '"website for my bakery"',
    position: [-1.45, 0.55, 0.45],
    targetView: 'review',
  },
  {
    id: 'node-cake-orders',
    label: 'Online cake ordering',
    status: 'Confirmed',
    meaning: 'Core feature verified against the original client message.',
    evidence: '"order cakes online"',
    position: [1.35, 0.72, 0.2],
    targetView: 'brief',
  },
  {
    id: 'node-modern-style',
    label: 'Modern design',
    status: 'Unclear',
    meaning: 'Subjective adjective flagged for client clarification before UI work.',
    evidence: '"modern"',
    position: [-1.25, -0.68, 0.55],
    targetView: 'questions',
  },
  {
    id: 'node-quick-timeline',
    label: 'Quickly',
    status: 'Unclear',
    meaning: 'Ambiguous timeline without a concrete launch date.',
    evidence: '"Need it quickly"',
    position: [1.2, -0.58, -0.35],
    targetView: 'questions',
  },
  {
    id: 'node-payment-gap',
    label: 'Payment arrangements',
    status: 'Missing',
    meaning: 'Critical decision not mentioned by the client — surfaced automatically.',
    evidence: 'No mention in request',
    position: [0.05, 1.15, -0.55],
    targetView: 'answer-link',
  },
];
