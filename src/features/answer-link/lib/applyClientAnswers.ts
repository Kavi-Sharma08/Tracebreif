import type { Project, RequirementPoint } from '../../../types';
import type {
  AnswerReviewProposal,
  ReplyCodePayload,
  StoredQuestionSetRecord,
} from '../types';

/**
 * Deterministically maps decoded client answers to review proposals
 * linked to their originating RequirementPoint.
 */
export function buildAnswerProposals(
  questionSet: StoredQuestionSetRecord,
  reply: ReplyCodePayload,
  project: Project,
): AnswerReviewProposal[] {
  const pointsById = new Map<string, RequirementPoint>(
    project.points.map((p) => [p.id, p]),
  );

  return questionSet.questions.map((q) => {
    const answer = reply.answers[q.id] ?? { kind: 'empty' as const, value: '' };
    const linkedPoint = q.sourcePointId
      ? pointsById.get(q.sourcePointId)
      : undefined;

    if (answer.kind === 'not_sure') {
      return {
        questionId: q.id,
        questionText: q.text,
        sourcePointId: q.sourcePointId,
        decision: q.decision,
        currentStatus: linkedPoint?.status,
        answer,
        proposedStatus: linkedPoint?.status === 'Missing' ? 'Missing' : 'Unclear',
        proposedDecisionText: linkedPoint?.decision ?? q.decision,
        actionSummary: 'Client selected "Not sure yet" — decision remains unresolved.',
        canApply: false,
        resolution: 'keep_unresolved',
      };
    }

    if (answer.kind === 'empty' || !answer.value.trim()) {
      return {
        questionId: q.id,
        questionText: q.text,
        sourcePointId: q.sourcePointId,
        decision: q.decision,
        currentStatus: linkedPoint?.status,
        answer: { kind: 'empty', value: '' },
        proposedStatus: linkedPoint?.status ?? 'Unclear',
        proposedDecisionText: linkedPoint?.decision ?? q.decision,
        actionSummary: 'No answer provided — no change proposed.',
        canApply: false,
        resolution: 'keep_unresolved',
      };
    }

    const cleanAnswer = answer.value.trim();
    const baseDecision = (linkedPoint?.decision ?? q.decision).replace(/\.$/, '');
    const proposedDecisionText = `${baseDecision}: ${cleanAnswer}`;

    return {
      questionId: q.id,
      questionText: q.text,
      sourcePointId: q.sourcePointId,
      decision: q.decision,
      currentStatus: linkedPoint?.status,
      answer: { kind: answer.kind, value: cleanAnswer },
      proposedStatus: 'Confirmed',
      proposedDecisionText,
      actionSummary: linkedPoint
        ? `Update "${linkedPoint.decision}" to Confirmed (source: client).`
        : 'Custom question without a linked requirement — cannot auto-update Phase 3.',
      canApply: Boolean(linkedPoint),
      resolution: linkedPoint ? 'pending' : 'keep_unresolved',
    };
  });
}

/**
 * Applies only developer-approved proposals to matching RequirementPoints,
 * preserving original request text, evidence quotes, and offsets.
 */
export function applyApprovedProposals(
  project: Project,
  proposals: ReadonlyArray<AnswerReviewProposal>,
): { nextProject: Project; appliedCount: number } {
  const approvedByPointId = new Map<string, AnswerReviewProposal>();

  for (const proposal of proposals) {
    if (
      proposal.resolution === 'approved' &&
      proposal.canApply &&
      proposal.sourcePointId
    ) {
      approvedByPointId.set(proposal.sourcePointId, proposal);
    }
  }

  if (approvedByPointId.size === 0) {
    return { nextProject: project, appliedCount: 0 };
  }

  let appliedCount = 0;
  const nextPoints = project.points.map((point) => {
    const proposal = approvedByPointId.get(point.id);
    if (!proposal) {
      return point;
    }

    appliedCount += 1;
    const cleanedTags = point.tags.filter(
      (t) => t !== 'Tentative' && t !== 'Excluded',
    );

    return {
      ...point,
      decision: proposal.proposedDecisionText,
      status: 'Confirmed' as const,
      tags: cleanedTags,
      source: 'client' as const,
      reason: `Confirmed by client via Answer Link ("${proposal.answer.value}").`,
      isOverride: false,
      // Preserve original quote, start, end, and originalCandidate intact
    };
  });

  return {
    nextProject: {
      ...project,
      points: nextPoints,
      edits: {
        ...project.edits,
        updatedAt: new Date().toISOString(),
      },
    },
    appliedCount,
  };
}
