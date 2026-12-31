import { maskContacts } from '../../../lib/masking';
import type { ExtractedCandidate } from '../../../lib/schemas/analyze';
import type { RequirementStatus, RequirementTag } from '../../../types';
import { evaluateCautionRules } from './cautionRules';

export interface EvidenceVerificationResult {
  evidenceValid: boolean;
  start: number;
  end: number;
  matchedText: string;
  reason: string;
  suggestedStatus: RequirementStatus;
  suggestedTags: RequirementTag[];
  ambiguousOccurrence: boolean;
}

interface MatchSpan {
  start: number;
  end: number;
}

/**
 * Finds all exact or case-insensitive occurrences of `needle` in `haystack`.
 */
function findDirectMatches(
  haystack: string,
  needle: string,
  caseSensitive: boolean,
): MatchSpan[] {
  const source = caseSensitive ? haystack : haystack.toLowerCase();
  const target = caseSensitive ? needle : needle.toLowerCase();
  const spans: MatchSpan[] = [];

  if (!target) {
    return spans;
  }

  let fromIndex = 0;
  while (fromIndex <= source.length - target.length) {
    const idx = source.indexOf(target, fromIndex);
    if (idx === -1) {
      break;
    }
    spans.push({ start: idx, end: idx + target.length });
    fromIndex = idx + Math.max(1, target.length);
  }

  return spans;
}

/**
 * Matches `quote` against `originalRequest` allowing flexible whitespace
 * runs while returning exact character offsets in `originalRequest`.
 */
function findWhitespaceTolerantMatches(
  haystack: string,
  quote: string,
): MatchSpan[] {
  const tokens = quote.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return [];
  }

  const patternStr = tokens
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+');
  const regex = new RegExp(patternStr, 'gi');
  const spans: MatchSpan[] = [];

  let match: RegExpExecArray | null;
  while ((match = regex.exec(haystack)) !== null) {
    spans.push({
      start: match.index,
      end: match.index + match[0].length,
    });
    if (match[0].length === 0) {
      regex.lastIndex += 1;
    }
  }

  return spans;
}

function locateQuoteInText(
  text: string,
  quote: string,
): { spans: MatchSpan[]; matchMode: 'exact' | 'case-insensitive' | 'whitespace' | 'none' } {
  const trimmed = quote.trim();
  if (!trimmed) {
    return { spans: [], matchMode: 'none' };
  }

  const exact = findDirectMatches(text, trimmed, true);
  if (exact.length > 0) {
    return { spans: exact, matchMode: 'exact' };
  }

  const caseInsensitive = findDirectMatches(text, trimmed, false);
  if (caseInsensitive.length > 0) {
    return { spans: caseInsensitive, matchMode: 'case-insensitive' };
  }

  const whitespace = findWhitespaceTolerantMatches(text, trimmed);
  if (whitespace.length > 0) {
    return { spans: whitespace, matchMode: 'whitespace' };
  }

  return { spans: [], matchMode: 'none' };
}

/**
 * Deterministically verifies an extracted candidate's supporting quote
 * against the original unmasked client request (and length-preserving masked
 * fallback if the quote contains masked contact asterisks).
 */
export function verifyEvidence(
  originalRequest: string,
  candidate: ExtractedCandidate,
  options: {
    allCandidates?: ReadonlyArray<ExtractedCandidate>;
    occurrenceIndex?: number;
  } = {},
): EvidenceVerificationResult {
  const caution = evaluateCautionRules(candidate, options.allCandidates);
  const trimmedQuote = candidate.quote.trim();

  if (!trimmedQuote) {
    return {
      evidenceValid: false,
      start: -1,
      end: -1,
      matchedText: '',
      reason: 'Missing supporting quote. Developer review required.',
      suggestedStatus: 'Unclear',
      suggestedTags: caution.suggestedTags,
      ambiguousOccurrence: false,
    };
  }

  // Try matching against the unmasked original request first.
  let located = locateQuoteInText(originalRequest, trimmedQuote);

  // If the quote came from masked text (contains ***), map via the
  // length-preserving masked text so offsets still align 1:1 with originalRequest.
  if (located.spans.length === 0 && trimmedQuote.includes('*')) {
    const { masked } = maskContacts(originalRequest);
    if (masked.length === originalRequest.length) {
      located = locateQuoteInText(masked, trimmedQuote);
    }
  }

  if (located.spans.length === 0) {
    return {
      evidenceValid: false,
      start: -1,
      end: -1,
      matchedText: '',
      reason:
        'Supporting quote could not be found in the original request. Developer review required.',
      suggestedStatus: 'Unclear',
      suggestedTags: caution.suggestedTags,
      ambiguousOccurrence: false,
    };
  }

  const hasMultiple = located.spans.length > 1;
  const requestedIdx = options.occurrenceIndex;

  if (hasMultiple && requestedIdx === undefined) {
    return {
      evidenceValid: false,
      start: -1,
      end: -1,
      matchedText: '',
      reason: `Quote appears ${located.spans.length} times in the request; please select or refine the exact occurrence.`,
      suggestedStatus: 'Unclear',
      suggestedTags: caution.suggestedTags,
      ambiguousOccurrence: true,
    };
  }

  const chosen =
    requestedIdx !== undefined
      ? located.spans[Math.min(Math.max(0, requestedIdx), located.spans.length - 1)]
      : located.spans[0];

  const matchedText = originalRequest.slice(chosen.start, chosen.end);

  return {
    evidenceValid: true,
    start: chosen.start,
    end: chosen.end,
    matchedText,
    reason: caution.reasons.join(' '),
    suggestedStatus: caution.suggestedStatus,
    suggestedTags: caution.suggestedTags,
    ambiguousOccurrence: hasMultiple,
  };
}
