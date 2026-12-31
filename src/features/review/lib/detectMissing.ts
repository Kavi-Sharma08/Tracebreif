import type { RequirementPoint, RequirementType } from '../../../types';

interface MissingRule {
  id: string;
  type: RequirementType;
  decision: string;
  reason: string;
  whyItMatters: string;
  applies: (ctx: MissingContext) => boolean;
  alreadyCovered: (points: ReadonlyArray<RequirementPoint>) => boolean;
}

interface MissingContext {
  combinedText: string;
  isWebsite: boolean;
  hasOrdering: boolean;
  hasPhysicalGoods: boolean;
}

function hasMatchingDecision(
  points: ReadonlyArray<RequirementPoint>,
  pattern: RegExp,
): boolean {
  return points.some(
    (p) =>
      p.status !== 'Missing' &&
      (p.status === 'Confirmed' || p.tags.includes('Excluded')) &&
      (pattern.test(p.decision) || pattern.test(p.quote)),
  );
}

const MISSING_RULES: ReadonlyArray<MissingRule> = [
  {
    id: 'missing_required_pages',
    type: 'deliverable',
    decision: 'Required pages',
    reason: 'The request mentions a website but does not list which pages or sections are needed.',
    whyItMatters: 'Page count and structure directly determine design and development effort.',
    applies: (ctx) => ctx.isWebsite,
    alreadyCovered: (points) =>
      hasMatchingDecision(points, /\b(pages?|home|about|contact|menu|gallery|faq|landing\s*page)\b/i),
  },
  {
    id: 'missing_payment_arrangements',
    type: 'feature',
    decision: 'Payment arrangements',
    reason: 'Online ordering is mentioned, but how customers will pay (online gateway, cash on delivery, or invoice) is not specified.',
    whyItMatters: 'Payment gateway integration adds security, compliance, and testing scope.',
    applies: (ctx) => ctx.hasOrdering,
    alreadyCovered: (points) =>
      hasMatchingDecision(points, /\b(payment|pay|stripe|razorpay|upi|checkout|cash\s+on\s+delivery|cod)\b/i),
  },
  {
    id: 'missing_product_content_pricing',
    type: 'responsibility',
    decision: 'Product content and pricing',
    reason: 'Photos are mentioned, but who provides product descriptions, cake varieties, and pricing is not specified.',
    whyItMatters: 'Missing catalog text and prices often block launch even when code is ready.',
    applies: (ctx) => ctx.hasOrdering,
    alreadyCovered: (points) =>
      hasMatchingDecision(points, /\b(pricing|prices|catalog|product\s+descriptions|menu\s+items|copy)\b/i),
  },
  {
    id: 'missing_delivery_pickup',
    type: 'feature',
    decision: 'Delivery or pickup arrangements',
    reason: 'Online ordering is requested, but whether orders are delivered, picked up in-store, or both is unspecified.',
    whyItMatters: 'Delivery zones, fees, and time slots require distinct checkout logic.',
    applies: (ctx) => ctx.hasOrdering && ctx.hasPhysicalGoods,
    alreadyCovered: (points) =>
      hasMatchingDecision(points, /\b(delivery|pickup|pick-up|shipping|courier|local\s+pickup)\b/i),
  },
  {
    id: 'missing_deadline',
    type: 'date',
    decision: 'Deadline',
    reason: 'No concrete target launch date or milestone deadline has been confirmed.',
    whyItMatters: 'A clear target date is needed to plan sprints and set realistic expectations.',
    applies: () => true,
    alreadyCovered: (points) =>
      points.some((p) => p.type === 'date' && p.status === 'Confirmed'),
  },
  {
    id: 'missing_definition_of_completion',
    type: 'constraint',
    decision: 'Definition of completion',
    reason: 'The client has not stated what must be true for the project to be considered complete and ready for handover.',
    whyItMatters: 'Agreed completion criteria prevent open-ended revisions at launch.',
    applies: () => true,
    alreadyCovered: (points) =>
      hasMatchingDecision(points, /\b(acceptance|completion|handover|sign-off|done\s+when)\b/i),
  },
];

/**
 * Generates deterministic Missing clarification items based on project type,
 * request context, and existing extracted/reviewed points.
 * Never invents client quotes.
 */
export function detectMissingDecisions(
  originalRequest: string,
  projectType: string,
  existingPoints: ReadonlyArray<RequirementPoint>,
): RequirementPoint[] {
  const combinedText = `${projectType}\n${originalRequest}`;
  const ctx: MissingContext = {
    combinedText,
    isWebsite: /\b(website|web\s*app|site|landing\s*page|portal|bakery|e-commerce|ecommerce)\b/i.test(
      combinedText,
    ),
    hasOrdering: /\b(order|ordering|shop|store|cart|checkout|buy|purchase|cakes?)\b/i.test(
      combinedText,
    ),
    hasPhysicalGoods: /\b(bakery|cake|cakes|food|physical|shipping|delivery|pickup|store)\b/i.test(
      combinedText,
    ),
  };

  const missing: RequirementPoint[] = [];

  for (const rule of MISSING_RULES) {
    if (!rule.applies(ctx)) {
      continue;
    }
    if (rule.alreadyCovered(existingPoints)) {
      continue;
    }
    missing.push({
      id: rule.id,
      type: rule.type,
      decision: rule.decision,
      quote: '',
      start: -1,
      end: -1,
      status: 'Missing',
      tags: [],
      reason: rule.reason,
      whyItMatters: rule.whyItMatters,
      source: 'request',
      evidenceValid: false,
      suggestedStatus: 'Missing',
      suggestedTags: [],
      isOverride: false,
    });
  }

  return missing;
}
