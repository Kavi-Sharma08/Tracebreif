import type { RequirementPoint } from '../../../types';
import type { PriorityScores, ScoreFactor } from '../types';

export interface ScoreEvaluation {
  scores: PriorityScores;
  totalScore: number;
  rationale: string;
  category: string;
}

export function clampScoreFactor(value: number): ScoreFactor {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  if (rounded <= 0) return 0;
  if (rounded === 1) return 1;
  if (rounded === 2) return 2;
  return 3;
}

export function calculateTotalScore(scores: PriorityScores): number {
  return (
    clampScoreFactor(scores.effort) +
    clampScoreFactor(scores.timeline) +
    clampScoreFactor(scores.cost) +
    clampScoreFactor(scores.dependency)
  );
}

/**
 * Deterministically scores an unresolved RequirementPoint using E + T + C + D (each 0–3, max 12).
 */
export function scoreUnresolvedPoint(point: RequirementPoint): ScoreEvaluation {
  const combined = `${point.decision} ${point.quote} ${point.reason}`.toLowerCase();

  if (/\b(payment|pay|checkout|stripe|razorpay|upi|gateway)\b/.test(combined)) {
    const scores: PriorityScores = { effort: 3, timeline: 2, cost: 3, dependency: 3 };
    return {
      scores,
      totalScore: calculateTotalScore(scores),
      category: 'Payments',
      rationale:
        'Payment integration carries high implementation effort, third-party fees/compliance cost, and external dependencies.',
    };
  }

  if (/\b(delivery|pickup|pick-up|shipping|courier)\b/.test(combined)) {
    const scores: PriorityScores = { effort: 2, timeline: 2, cost: 2, dependency: 2 };
    return {
      scores,
      totalScore: calculateTotalScore(scores),
      category: 'Features',
      rationale:
        'Fulfillment mode (delivery vs. pickup) affects checkout fields, logistics rules, and operational dependencies.',
    };
  }

  if (/\b(required pages|pages?|navigation|sitemap)\b/.test(combined)) {
    const scores: PriorityScores = { effort: 2, timeline: 2, cost: 2, dependency: 1 };
    return {
      scores,
      totalScore: calculateTotalScore(scores),
      category: 'Deliverables',
      rationale:
        'Page count and structure directly drive design, content, and development effort.',
    };
  }

  if (/\b(deadline|launch|quickly|soon|asap|urgent|jaldi)\b/.test(combined) || point.type === 'date') {
    const scores: PriorityScores = { effort: 1, timeline: 3, cost: 2, dependency: 1 };
    return {
      scores,
      totalScore: calculateTotalScore(scores),
      category: 'Timeline',
      rationale:
        'An unclear or missing deadline has maximum timeline impact and affects scheduling and rush cost.',
    };
  }

  if (/\b(product content|pricing|prices|catalog|photos|copy)\b/.test(combined)) {
    const scores: PriorityScores = { effort: 2, timeline: 2, cost: 1, dependency: 1 };
    return {
      scores,
      totalScore: calculateTotalScore(scores),
      category: 'Content',
      rationale:
        'Missing product descriptions, pricing, or media can block launch even when development is complete.',
    };
  }

  if (/\b(completion|acceptance|handover|sign-off)\b/.test(combined)) {
    const scores: PriorityScores = { effort: 2, timeline: 2, cost: 1, dependency: 1 };
    return {
      scores,
      totalScore: calculateTotalScore(scores),
      category: 'Completion criteria',
      rationale:
        'Unclear completion criteria risk open-ended revisions and delayed project sign-off.',
    };
  }

  if (/\b(modern|design|clean|nice|simple|professional|style|look)\b/.test(combined)) {
    const scores: PriorityScores = { effort: 2, timeline: 1, cost: 1, dependency: 1 };
    return {
      scores,
      totalScore: calculateTotalScore(scores),
      category: 'Design',
      rationale:
        'Subjective design terms need concrete visual direction before UI work begins.',
    };
  }

  const byType: Record<RequirementPoint['type'], { scores: PriorityScores; category: string }> = {
    deliverable: { scores: { effort: 2, timeline: 2, cost: 1, dependency: 1 }, category: 'Deliverables' },
    feature: { scores: { effort: 2, timeline: 1, cost: 1, dependency: 1 }, category: 'Features' },
    constraint: { scores: { effort: 1, timeline: 1, cost: 1, dependency: 1 }, category: 'Dependencies' },
    date: { scores: { effort: 1, timeline: 3, cost: 1, dependency: 1 }, category: 'Timeline' },
    responsibility: { scores: { effort: 1, timeline: 2, cost: 0, dependency: 2 }, category: 'Responsibilities' },
  };

  const fallback = byType[point.type];
  return {
    scores: fallback.scores,
    totalScore: calculateTotalScore(fallback.scores),
    category: fallback.category,
    rationale: `Clarifying this ${fallback.category.toLowerCase()} item reduces scope ambiguity before implementation.`,
  };
}
