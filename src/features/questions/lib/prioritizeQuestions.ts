import { createId } from '../../../lib/utils';
import type { Project, RequirementPoint } from '../../../types';
import { computeProjectFingerprint } from '../../brief/lib/buildProjectBrief';
import type { PrioritizedQuestion, QuestionsWorkspaceData } from '../types';
import { scoreUnresolvedPoint } from './scoreQuestions';

interface QuestionTemplate {
  text: string;
  options: string[];
  why: string;
  topicKey: string;
}

function buildQuestionTemplate(
  point: RequirementPoint,
  projectType?: string,
): QuestionTemplate {
  const combined = `${point.decision} ${point.quote}`.toLowerCase();
  const projectLabel = projectType?.trim()
    ? `the ${projectType.trim().toLowerCase()}`
    : 'the website';

  if (/\b(payment|pay|checkout|stripe|razorpay|upi|gateway)\b/.test(combined)) {
    return {
      topicKey: 'payment_arrangements',
      text: 'How should customers pay for their orders?',
      options: [
        'Online payment',
        'Cash on pickup',
        'Payment on delivery',
        'Not decided yet',
      ],
      why:
        point.whyItMatters ??
        'Payment setup determines checkout flow, third-party accounts, and launch timeline.',
    };
  }

  if (/\b(delivery|pickup|pick-up|shipping|courier)\b/.test(combined)) {
    return {
      topicKey: 'delivery_pickup',
      text: 'Will customers collect their orders in person or require delivery?',
      options: [
        'Pickup only',
        'Home delivery',
        'Both pickup and delivery',
        'Not decided yet',
      ],
      why:
        point.whyItMatters ??
        'Delivery requires address validation, fees, and time-slot rules.',
    };
  }

  if (/\b(required pages|pages?|navigation|sitemap)\b/.test(combined)) {
    return {
      topicKey: 'required_pages',
      text: `Which pages should ${projectLabel} include?`,
      options: [
        'Home, About, Products, Contact',
        'Home, Products, Contact',
        'Custom page list',
        'Need your recommendation',
      ],
      why:
        point.whyItMatters ??
        'Agreeing on the page list defines navigation and total build scope.',
    };
  }

  if (
    /\b(deadline|launch|quickly|soon|asap|urgent|jaldi)\b/.test(combined) ||
    point.type === 'date'
  ) {
    return {
      topicKey: 'deadline',
      text: 'What target launch date or deadline should the project meet?',
      options: [
        'Within 2 weeks',
        'Within 1 month',
        'Flexible / no fixed date',
        'Other',
      ],
      why:
        point.whyItMatters ??
        'A concrete target date aligns milestones and avoids unrealistic rush expectations.',
    };
  }

  if (/\b(product content|pricing|prices|catalog)\b/.test(combined)) {
    return {
      topicKey: 'product_content_pricing',
      text: 'Who will provide the product descriptions and prices, and when will they be ready?',
      options: [
        'I will provide all text and prices',
        'I have a partial list and need help',
        'Not ready yet',
        'Other',
      ],
      why:
        point.whyItMatters ??
        'Product catalog details are needed to populate the ordering pages before launch.',
    };
  }

  if (/\b(completion|acceptance|handover|sign-off)\b/.test(combined)) {
    return {
      topicKey: 'definition_of_completion',
      text: 'What needs to be working and approved for the project to be considered complete?',
      options: [
        'All agreed pages and ordering flow live',
        'Design approved plus basic launch',
        'Let us define a checklist together',
        'Not sure yet',
      ],
      why:
        point.whyItMatters ??
        'Clear completion criteria protect both sides from open-ended revisions.',
    };
  }

  if (/\b(modern|design|clean|nice|simple|professional|style)\b/.test(combined)) {
    return {
      topicKey: 'design_direction',
      text: 'What visual style or reference sites match what you mean by your design preference?',
      options: [
        'Clean and minimal',
        'Warm and editorial',
        'Bold and colorful',
        'I can share 2–3 reference links',
      ],
      why:
        'Sharing concrete visual references prevents subjective redesigns later.',
    };
  }

  const cleanDecision = point.decision.replace(/\.$/, '');
  return {
    topicKey: `point_${cleanDecision.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    text: `Could you clarify what you need for "${cleanDecision}"?`,
    options: [
      'Include as core scope',
      'Keep optional for later',
      'Not needed right now',
      'Other',
    ],
    why: point.whyItMatters ?? point.reason,
  };
}

function isEligibleForQuestion(point: RequirementPoint): boolean {
  if (point.tags.includes('Excluded')) {
    return false;
  }
  return (
    point.status === 'Unclear' ||
    point.status === 'Missing' ||
    point.tags.includes('Tentative')
  );
}

/**
 * Sorts questions deterministically:
 * - Respects manualOrder when hasManualOrder is true
 * - Otherwise sorts by totalScore desc, then Unclear before Missing, then stable tie-break
 */
export function sortQuestions(
  questions: ReadonlyArray<PrioritizedQuestion>,
  hasManualOrder = false,
): PrioritizedQuestion[] {
  const statusWeight = (status: PrioritizedQuestion['status']): number => {
    if (status === 'Unclear') return 0;
    if (status === 'Missing') return 1;
    return 2;
  };

  return [...questions].sort((a, b) => {
    if (hasManualOrder) {
      const orderA = a.manualOrder ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.manualOrder ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
    }

    if (b.totalScore !== a.totalScore) {
      return b.totalScore - a.totalScore;
    }

    const weightDiff = statusWeight(a.status) - statusWeight(b.status);
    if (weightDiff !== 0) {
      return weightDiff;
    }

    const decisionDiff = a.decision.localeCompare(b.decision);
    if (decisionDiff !== 0) {
      return decisionDiff;
    }

    return a.id.localeCompare(b.id);
  });
}

export function splitTopFiveQuestions(
  questions: ReadonlyArray<PrioritizedQuestion>,
  hasManualOrder = false,
): {
  topFive: PrioritizedQuestion[];
  otherQuestions: PrioritizedQuestion[];
} {
  const sorted = sortQuestions(questions, hasManualOrder);
  return {
    topFive: sorted.slice(0, 5),
    otherQuestions: sorted.slice(5),
  };
}

/**
 * Generates and prioritizes clarification questions from unresolved Phase 3 points.
 */
export function generateQuestionsWorkspace(
  project: Project,
): QuestionsWorkspaceData {
  const eligible = project.points.filter(isEligibleForQuestion);
  const seenTopics = new Set<string>();
  const generated: PrioritizedQuestion[] = [];

  for (const point of eligible) {
    const template = buildQuestionTemplate(point, project.projectType);
    if (seenTopics.has(template.topicKey)) {
      continue;
    }
    seenTopics.add(template.topicKey);

    const scored = scoreUnresolvedPoint(point);
    const status: PrioritizedQuestion['status'] =
      point.status === 'Missing' ? 'Missing' : 'Unclear';

    generated.push({
      id: createId('q'),
      sourcePointId: point.id,
      decision: point.decision,
      text: template.text,
      options: template.options,
      why: template.why,
      status,
      category: scored.category,
      scores: scored.scores,
      totalScore: scored.totalScore,
      rationale: scored.rationale,
      isEdited: false,
      origin: 'generated',
    });
  }

  const now = new Date().toISOString();
  return {
    questions: sortQuestions(generated, false),
    hasManualOrder: false,
    sourceFingerprint: computeProjectFingerprint(project),
    generatedAt: now,
    updatedAt: now,
  };
}

/**
 * Regenerates questions when Phase 3 data changes while preserving
 * manually edited questions and custom developer questions.
 */
export function regenerateQuestionsWorkspace(
  existing: QuestionsWorkspaceData,
  project: Project,
): QuestionsWorkspaceData {
  const fresh = generateQuestionsWorkspace(project);
  const eligiblePointIds = new Set(
    project.points.filter(isEligibleForQuestion).map((p) => p.id),
  );

  const prevBySourceId = new Map<string, PrioritizedQuestion>();
  for (const q of existing.questions) {
    if (q.sourcePointId) {
      prevBySourceId.set(q.sourcePointId, q);
    }
  }

  const mergedGenerated = fresh.questions.map((freshQ) => {
    if (!freshQ.sourcePointId) return freshQ;
    const prev = prevBySourceId.get(freshQ.sourcePointId);
    if (!prev) return freshQ;

    if (prev.isEdited) {
      return {
        ...prev,
        status: freshQ.status,
        decision: freshQ.decision,
      };
    }

    return {
      ...freshQ,
      id: prev.id,
      manualOrder: prev.manualOrder,
    };
  });

  // Preserve custom questions and any edited generated questions still eligible
  const customQuestions = existing.questions.filter(
    (q) => q.origin === 'custom',
  );

  const mergedAll = [...mergedGenerated, ...customQuestions].filter(
    (q) => q.origin === 'custom' || !q.sourcePointId || eligiblePointIds.has(q.sourcePointId),
  );

  return {
    questions: sortQuestions(mergedAll, existing.hasManualOrder),
    hasManualOrder: existing.hasManualOrder,
    sourceFingerprint: fresh.sourceFingerprint,
    generatedAt: existing.generatedAt,
    updatedAt: new Date().toISOString(),
  };
}

export function isQuestionsOutdated(
  data: QuestionsWorkspaceData,
  project: Project,
): boolean {
  return data.sourceFingerprint !== computeProjectFingerprint(project);
}

/**
 * Formats prioritized questions into clean client-facing Markdown without
 * internal E/T/C/D scoring jargon.
 */
export function formatQuestionsForClient(
  topFive: ReadonlyArray<PrioritizedQuestion>,
  otherQuestions: ReadonlyArray<PrioritizedQuestion>,
  projectTitle?: string,
): string {
  const lines: string[] = [];
  lines.push(
    projectTitle?.trim()
      ? `# Questions for ${projectTitle.trim()}`
      : '# Project Clarification Questions',
  );
  lines.push('');
  lines.push(
    'Before we begin development, could you please confirm these key details?',
  );
  lines.push('');
  lines.push('## Five Questions That Matter Most');

  if (topFive.length === 0) {
    lines.push('- No open questions at this time.');
  } else {
    topFive.forEach((q, idx) => {
      lines.push(`${idx + 1}. **${q.text}**`);
      if (q.options.length > 0) {
        lines.push(`   Options: ${q.options.join(' / ')}`);
      }
    });
  }

  if (otherQuestions.length > 0) {
    lines.push('');
    lines.push('## Additional Questions to Consider');
    otherQuestions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.text}`);
      if (q.options.length > 0) {
        lines.push(`   Options: ${q.options.join(' / ')}`);
      }
    });
  }

  return lines.join('\n');
}
