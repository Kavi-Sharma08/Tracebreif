import type { ExtractedCandidate } from '../../../lib/schemas/analyze';
import type { RequirementStatus, RequirementTag } from '../../../types';

export interface CautionEvaluation {
  suggestedStatus: RequirementStatus;
  suggestedTags: RequirementTag[];
  reasons: string[];
}

const VAGUE_TERMS = [
  'modern',
  'simple',
  'clean',
  'nice',
  'professional',
  'quickly',
  'soon',
  'asap',
  'urgent',
  'cheap',
  'jaldi',
] as const;

const CONDITIONAL_PHRASES = [
  'maybe',
  'perhaps',
  'could',
  'might',
  'if possible',
  'later',
  'something like',
  'similar to',
  'not sure',
  'possibly',
  'probably',
  'tentative',
  'uncertain',
  'conditional',
] as const;

const NEGATIVE_PHRASES = [
  "don't need",
  'do not need',
  "don't want",
  'do not want',
  'do not include',
  "don't include",
  'no ',
  'without ',
  'exclude',
  'excluded',
  'not needed',
  "won't need",
  'will not need',
  'skip ',
] as const;

function matchesWord(text: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = term.endsWith(' ')
    ? new RegExp(`\\b${escaped.trim()}\\s+`, 'i')
    : new RegExp(`\\b${escaped}\\b`, 'i');
  return pattern.test(text);
}

/**
 * Evaluates an extracted candidate using deterministic caution rules
 * (vague wording, conditional intent, negative/exclusion statements,
 * and conflicting deadlines).
 */
export function evaluateCautionRules(
  candidate: ExtractedCandidate,
  allCandidates: ReadonlyArray<ExtractedCandidate> = [],
): CautionEvaluation {
  const tags: RequirementTag[] = [];
  const reasons: string[] = [];
  let status: RequirementStatus = 'Confirmed';

  const decisionLower = candidate.decision.toLowerCase();
  const quoteLower = candidate.quote.toLowerCase();

  // 1. Negative / exclusion language
  const hasNegative =
    NEGATIVE_PHRASES.some(
      (phrase) =>
        matchesWord(quoteLower, phrase) || matchesWord(decisionLower, phrase),
    ) || decisionLower.startsWith('excluded:');

  if (hasNegative) {
    status = 'Unclear';
    if (!tags.includes('Excluded')) {
      tags.push('Excluded');
    }
    reasons.push('Negative or exclusion statement preserved as Excluded.');
  }

  // 2. Conditional / uncertain language
  const hasConditional = CONDITIONAL_PHRASES.some(
    (phrase) =>
      matchesWord(quoteLower, phrase) || matchesWord(decisionLower, phrase),
  );

  if (hasConditional) {
    status = 'Unclear';
    if (!tags.includes('Tentative')) {
      tags.push('Tentative');
    }
    reasons.push('Conditional or uncertain phrasing requires confirmation.');
  }

  // 3. Vague language
  // Avoid marking an explicit requirement unclear just because its quote
  // contains an adjective belonging to another aspect (e.g. "modern website").
  const decisionVagueTerms = VAGUE_TERMS.filter((term) =>
    matchesWord(decisionLower, term),
  );
  const quoteVagueTerms = VAGUE_TERMS.filter((term) =>
    matchesWord(quoteLower, term),
  );
  const quoteOnlyVague =
    quoteVagueTerms.length > 0 &&
    candidate.quote.trim().split(/\s+/).length <= 3;

  if (
    decisionVagueTerms.length > 0 ||
    quoteOnlyVague ||
    decisionLower.includes('uncertain') ||
    decisionLower.includes('unspecified')
  ) {
    const matchedTerms =
      decisionVagueTerms.length > 0 ? decisionVagueTerms : quoteVagueTerms;
    status = 'Unclear';
    reasons.push(
      matchedTerms.length > 0
        ? `Contains vague wording (${matchedTerms.join(', ')}) that needs concrete criteria.`
        : 'Uncertain or unspecified requirement requires clarification.',
    );
  }

  // 4. Conflicting deadlines
  if (candidate.type === 'date') {
    const dateCandidates = allCandidates.filter((c) => c.type === 'date');
    const hasExplicitConflictText =
      decisionLower.includes('conflict') ||
      /\bor\b/i.test(candidate.quote);

    if (dateCandidates.length > 1 || hasExplicitConflictText) {
      status = 'Unclear';
      reasons.push('Multiple or conflicting deadlines detected.');
    }
  }

  if (reasons.length === 0) {
    reasons.push('Explicitly stated with verified supporting quote.');
  }

  return {
    suggestedStatus: status,
    suggestedTags: tags,
    reasons,
  };
}
