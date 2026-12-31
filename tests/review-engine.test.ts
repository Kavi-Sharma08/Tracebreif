import { describe, expect, it } from 'vitest';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import { evaluateCautionRules } from '../src/features/review/lib/cautionRules';
import { detectMissingDecisions } from '../src/features/review/lib/detectMissing';
import { verifyEvidence } from '../src/features/review/lib/verifyEvidence';

describe('verifyEvidence', () => {
  const sample = 'Hi! I need a modern website for my bakery. Customers can order cakes online.';

  it('matches exact quotes and computes accurate character offsets', () => {
    const res = verifyEvidence(sample, {
      type: 'deliverable',
      decision: 'Website for bakery',
      quote: 'website for my bakery',
    });

    expect(res.evidenceValid).toBe(true);
    expect(sample.slice(res.start, res.end)).toBe('website for my bakery');
    expect(res.suggestedStatus).toBe('Confirmed');
  });

  it('matches case-insensitively and with whitespace tolerance', () => {
    const res = verifyEvidence('Build   a\nWebsite   For My Bakery', {
      type: 'deliverable',
      decision: 'Website for bakery',
      quote: 'website for my bakery',
    });

    expect(res.evidenceValid).toBe(true);
    expect(res.matchedText).toBe('Website   For My Bakery');
  });

  it('rejects missing or fabricated quotes without marking Confirmed', () => {
    const missing = verifyEvidence(sample, {
      type: 'feature',
      decision: 'Blog',
      quote: '',
    });
    expect(missing.evidenceValid).toBe(false);
    expect(missing.suggestedStatus).toBe('Unclear');
    expect(missing.start).toBe(-1);

    const invalid = verifyEvidence(sample, {
      type: 'feature',
      decision: 'User login portal',
      quote: 'users must log in with Google',
    });
    expect(invalid.evidenceValid).toBe(false);
    expect(invalid.suggestedStatus).toBe('Unclear');
    expect(invalid.start).toBe(-1);
  });

  it('flags repeated quote occurrences when ambiguous and resolves when occurrenceIndex is provided', () => {
    const repeated = 'Need a form on home and a form on contact.';
    const ambiguous = verifyEvidence(repeated, {
      type: 'feature',
      decision: 'Form',
      quote: 'form',
    });
    expect(ambiguous.ambiguousOccurrence).toBe(true);
    expect(ambiguous.evidenceValid).toBe(false);
    expect(ambiguous.suggestedStatus).toBe('Unclear');

    const resolved = verifyEvidence(
      repeated,
      { type: 'feature', decision: 'Form', quote: 'form' },
      { occurrenceIndex: 1 },
    );
    expect(resolved.evidenceValid).toBe(true);
    expect(resolved.start).toBe(repeated.lastIndexOf('form'));
  });

  it('maps masked contact quotes back to exact unmasked offsets', () => {
    const original = 'Website for bakery. Contact kavi@example.com for photos.';
    const res = verifyEvidence(original, {
      type: 'responsibility',
      decision: 'Client contact for photos',
      quote: 'Contact **************** for photos',
    });

    expect(res.evidenceValid).toBe(true);
    expect(original.slice(res.start, res.end)).toBe(
      'Contact kavi@example.com for photos',
    );
  });
});

describe('evaluateCautionRules', () => {
  it('handles multiple independent requirements in one sentence', () => {
    const candidates = [
      {
        type: 'deliverable' as const,
        decision: 'Website',
        quote: 'website',
      },
      {
        type: 'feature' as const,
        decision: 'Contact form',
        quote: 'contact form',
      },
      {
        type: 'constraint' as const,
        decision: 'Modern design',
        quote: 'modern',
      },
    ];

    expect(evaluateCautionRules(candidates[0], candidates).suggestedStatus).toBe('Confirmed');
    expect(evaluateCautionRules(candidates[1], candidates).suggestedStatus).toBe('Confirmed');
    expect(evaluateCautionRules(candidates[2], candidates).suggestedStatus).toBe('Unclear');
  });

  it('flags conditional statements as Unclear + Tentative without flagging ordinary "like"', () => {
    const conditional = evaluateCautionRules({
      type: 'feature',
      decision: 'Possibly add payments later',
      quote: 'Maybe add payments later.',
    });
    expect(conditional.suggestedStatus).toBe('Unclear');
    expect(conditional.suggestedTags).toContain('Tentative');

    const ordinaryLike = evaluateCautionRules({
      type: 'deliverable',
      decision: 'Website with contact form',
      quote: "I'd like a website with a contact form.",
    });
    expect(ordinaryLike.suggestedStatus).toBe('Confirmed');
    expect(ordinaryLike.suggestedTags).toEqual([]);
  });

  it('preserves negative statements as Unclear + Excluded', () => {
    const neg = evaluateCautionRules({
      type: 'constraint',
      decision: 'Excluded: no blog needed',
      quote: "I don't need a blog.",
    });
    expect(neg.suggestedStatus).toBe('Unclear');
    expect(neg.suggestedTags).toContain('Excluded');
  });

  it('flags conflicting deadlines as Unclear', () => {
    const dates = [
      { type: 'date' as const, decision: 'Launch Friday', quote: 'Launch Friday' },
      { type: 'date' as const, decision: 'Launch next month', quote: 'next month' },
    ];
    expect(evaluateCautionRules(dates[0], dates).suggestedStatus).toBe('Unclear');
    expect(evaluateCautionRules(dates[1], dates).suggestedStatus).toBe('Unclear');
  });
});

describe('detectMissingDecisions & bakery acceptance scenario', () => {
  it('produces expected Confirmed, Unclear, and Missing items for the bakery request', () => {
    const request =
      "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

    const project = buildReviewProject(request, 'Bakery Website', [
      { type: 'deliverable', decision: 'Website for my bakery', quote: 'website for my bakery' },
      { type: 'feature', decision: 'Customers can order cakes online', quote: 'order cakes online' },
      { type: 'responsibility', decision: 'Client will send the photos', quote: "I'll send the photos" },
      { type: 'constraint', decision: 'Modern design', quote: 'modern' },
      { type: 'date', decision: 'Quickly', quote: 'quickly' },
    ]);

    const confirmed = project.points.filter((p) => p.status === 'Confirmed');
    const unclear = project.points.filter((p) => p.status === 'Unclear');
    const missing = project.points.filter((p) => p.status === 'Missing');

    expect(confirmed.map((p) => p.decision)).toEqual([
      'Website for my bakery',
      'Customers can order cakes online',
      'Client will send the photos',
    ]);
    for (const item of confirmed) {
      expect(item.evidenceValid).toBe(true);
      expect(item.start).toBeGreaterThanOrEqual(0);
    }

    expect(unclear.map((p) => p.decision)).toEqual(['Modern design', 'Quickly']);

    const missingDecisions = missing.map((p) => p.decision);
    expect(missingDecisions).toContain('Required pages');
    expect(missingDecisions).toContain('Payment arrangements');
    expect(missingDecisions).toContain('Product content and pricing');
    expect(missingDecisions).toContain('Deadline');
    expect(missingDecisions).toContain('Definition of completion');

    for (const item of missing) {
      expect(item.quote).toBe('');
      expect(item.start).toBe(-1);
      expect(item.end).toBe(-1);
    }
  });

  it('does not add e-commerce/delivery missing decisions for a simple portfolio site', () => {
    const missing = detectMissingDecisions(
      'I need a portfolio website.',
      'Portfolio Website',
      [],
    );
    const names = missing.map((m) => m.decision);
    expect(names).toContain('Required pages');
    expect(names).not.toContain('Payment arrangements');
    expect(names).not.toContain('Delivery or pickup arrangements');
  });
});
