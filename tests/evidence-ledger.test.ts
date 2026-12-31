import { describe, expect, it } from 'vitest';
import {
  buildProjectBrief,
  regenerateProjectBrief,
} from '../src/features/brief/lib/buildProjectBrief';
import { buildEvidenceLedger } from '../src/features/evidence-ledger/lib/buildEvidenceLedger';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import type { Project } from '../src/types';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

describe('buildEvidenceLedger', () => {
  it('maps client-supported, unresolved, and application-generated items accurately for the bakery scenario', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for my bakery',
        quote: 'website for my bakery',
      },
      {
        type: 'feature',
        decision: 'Customers can order cakes online',
        quote: 'Customers should be able to order cakes online.',
      },
      {
        type: 'responsibility',
        decision: 'Client will send photos',
        quote: "I'll send the photos.",
      },
      {
        type: 'constraint',
        decision: 'Modern design',
        quote: 'modern',
      },
      {
        type: 'date',
        decision: 'Quickly',
        quote: 'quickly',
      },
    ]);

    const brief = buildProjectBrief(project);
    const ledger = buildEvidenceLedger(project, brief);

    const clientEntries = ledger.entries.filter(
      (e) => e.sourceCategory === 'client',
    );
    const confirmedClient = clientEntries.filter(
      (e) => e.briefSection === 'confirmed',
    );

    expect(confirmedClient).toHaveLength(3);
    expect(confirmedClient.map((e) => e.quote)).toEqual([
      'website for my bakery',
      'Customers should be able to order cakes online.',
      "I'll send the photos.",
    ]);
    for (const entry of confirmedClient) {
      expect(entry.sourcePointId).toBeDefined();
      expect(entry.evidenceValid).toBe(true);
      expect(entry.start).toBeGreaterThanOrEqual(0);
    }

    const generated = ledger.entries.filter(
      (e) => e.sourceCategory === 'generated',
    );
    expect(generated.length).toBeGreaterThanOrEqual(5);
    expect(generated.every((e) => e.requirementStatus === 'Missing')).toBe(true);

    expect(ledger.summary.briefStatements).toBe(ledger.entries.length);
    expect(ledger.summary.clientSupported).toBe(clientEntries.length);
    expect(ledger.summary.applicationGenerated).toBe(generated.length);
  });

  it('attributes developer-added and custom items without claiming client evidence', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for my bakery',
        quote: 'website for my bakery',
      },
    ]);

    project.points.unshift({
      id: 'dev_contact_page',
      type: 'feature',
      decision: 'Include a contact page',
      quote: '',
      start: -1,
      end: -1,
      status: 'Confirmed',
      tags: [],
      reason: 'Added manually by developer.',
      source: 'developer',
      evidenceValid: true,
    });

    const brief = buildProjectBrief(project);
    brief.confirmedItems.push({
      id: 'custom_1',
      text: 'Custom deployment checklist note',
      origin: 'custom',
      sourceType: 'developer',
    });

    const ledger = buildEvidenceLedger(project, brief);
    const devEntries = ledger.entries.filter(
      (e) => e.sourceCategory === 'developer',
    );

    expect(devEntries).toHaveLength(2);
    expect(devEntries.map((e) => e.statement)).toContain(
      'Include a contact page',
    );
    expect(devEntries.every((e) => e.quote === '')).toBe(true);
  });

  it('preserves original client quote when a brief statement is edited', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'feature',
        decision: 'Customers can order cakes online',
        quote: 'Customers should be able to order cakes online.',
      },
    ]);

    const brief = buildProjectBrief(project);
    brief.confirmedItems[0] = {
      ...brief.confirmedItems[0],
      text: 'Customers can place cake orders through the website.',
      isEdited: true,
    };

    const ledger = buildEvidenceLedger(project, brief);
    const edited = ledger.entries.find(
      (e) =>
        e.statement === 'Customers can place cake orders through the website.',
    );

    expect(edited).toBeDefined();
    expect(edited?.isEdited).toBe(true);
    expect(edited?.sourceCategory).toBe('client');
    expect(edited?.quote).toBe(
      'Customers should be able to order cakes online.',
    );
  });

  it('flags removed source requirements as unlinked instead of fabricating evidence', () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for my bakery',
        quote: 'website for my bakery',
      },
    ]);
    const brief = buildProjectBrief(project);

    // Simulate removing the source requirement from Phase 3 without regenerating brief yet
    const projectAfterRemoval: Project = {
      ...project,
      points: project.points.filter(
        (p) => p.decision !== 'Website for my bakery',
      ),
    };

    const ledger = buildEvidenceLedger(projectAfterRemoval, brief);
    const unlinked = ledger.entries.find(
      (e) => e.statement === 'Website for my bakery',
    );

    expect(unlinked?.sourceCategory).toBe('unlinked');
    expect(unlinked?.reason).toBe(
      'Source not linked — developer verification required',
    );
    expect(unlinked?.canNavigateToReview).toBe(false);

    // Regenerating the brief removes the deleted source item cleanly
    const regenerated = regenerateProjectBrief(brief, projectAfterRemoval);
    const ledgerAfterRegen = buildEvidenceLedger(projectAfterRemoval, regenerated);
    expect(
      ledgerAfterRegen.entries.some((e) => e.sourceCategory === 'unlinked'),
    ).toBe(false);
  });

  it('identifies excluded, unresolved, invalid, and unclassified unused request evidence', () => {
    const request =
      'Build a bakery website. We also run seasonal catering workshops on weekends. No blog needed. Maybe add loyalty points later.';
    const project = buildReviewProject(request, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Bakery website',
        quote: 'Build a bakery website.',
      },
      {
        type: 'constraint',
        decision: 'Excluded: no blog needed',
        quote: 'No blog needed.',
      },
      {
        type: 'feature',
        decision: 'Conditional loyalty points',
        quote: 'Maybe add loyalty points later.',
      },
      {
        type: 'feature',
        decision: 'Fabricated feature',
        quote: 'this text does not exist',
      },
    ]);

    const brief = buildProjectBrief(project);
    const ledger = buildEvidenceLedger(project, brief);

    const statuses = ledger.unusedEvidence.map((u) => u.status);
    expect(statuses).toContain('excluded');
    expect(statuses).toContain('reviewed-unresolved');
    expect(statuses).toContain('invalid-evidence');
    expect(statuses).toContain('not-represented');
  });
});
