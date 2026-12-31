import type { ExtractedCandidate } from '../../../lib/schemas/analyze';
import { createId } from '../../../lib/utils';
import type { Project, RequirementPoint } from '../../../types';
import { detectMissingDecisions } from './detectMissing';
import { verifyEvidence } from './verifyEvidence';

/**
 * Converts raw Gemini extraction candidates into verified RequirementPoints
 * plus contextual Missing decisions, preserving original AI candidate data.
 */
export function buildReviewProject(
  originalRequest: string,
  projectType: string,
  candidates: ReadonlyArray<ExtractedCandidate>,
): Project {
  const extractedPoints: RequirementPoint[] = candidates.map((candidate, index) => {
    const verification = verifyEvidence(originalRequest, candidate, {
      allCandidates: candidates,
    });

    return {
      id: createId(`req_${index + 1}`),
      type: candidate.type,
      decision: candidate.decision,
      quote: candidate.quote,
      start: verification.start,
      end: verification.end,
      status: verification.suggestedStatus,
      tags: verification.suggestedTags,
      reason: verification.reason,
      source: 'request',
      evidenceValid: verification.evidenceValid,
      suggestedStatus: verification.suggestedStatus,
      suggestedTags: verification.suggestedTags,
      isOverride: false,
      originalCandidate: {
        type: candidate.type,
        decision: candidate.decision,
        quote: candidate.quote,
      },
    };
  });

  const missingPoints = detectMissingDecisions(
    originalRequest,
    projectType,
    extractedPoints,
  );

  return {
    projectType,
    request: originalRequest,
    points: [...extractedPoints, ...missingPoints],
    questions: [],
    edits: {
      updatedAt: new Date().toISOString(),
    },
  };
}
