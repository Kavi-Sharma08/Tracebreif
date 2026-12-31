import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { RequestWorkspacePage } from '../src/features/request/RequestWorkspacePage';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import { saveReviewProject } from '../src/features/review/lib/persistence';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

function seedProject() {
  const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
    {
      type: 'deliverable',
      decision: 'Website for my bakery',
      quote: 'website for my bakery',
    },
    {
      type: 'constraint',
      decision: 'Modern design',
      quote: 'modern',
    },
  ]);
  project.points.push({
    id: 'dev_1',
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
  saveReviewProject(project);
}

describe('EvidenceLedger workspace UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('filters entries by source category and status, and navigates to Evidence Review on inspect', async () => {
    seedProject();

    render(
      <MemoryRouter>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Evidence Ledger/i }));
    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /Provenance of every brief statement/i,
        },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    // Filter by Developer-added
    fireEvent.click(
      screen.getByRole('button', { name: 'Developer-added' }),
    );
    const ledgerList = screen.getByLabelText('Evidence ledger items');
    expect(within(ledgerList).getByText('Include a contact page')).toBeInTheDocument();
    expect(
      within(ledgerList).queryByText('Website for my bakery'),
    ).not.toBeInTheDocument();

    // Reset to All sources and filter by Confirmed status
    fireEvent.click(screen.getByRole('button', { name: 'All sources' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmed' }));
    expect(within(ledgerList).getByText('Website for my bakery')).toBeInTheDocument();

    // Click Inspect in Evidence Review for "Website for my bakery"
    const inspectButtons = screen.getAllByRole('button', {
      name: /Inspect in Evidence Review/i,
    });
    fireEvent.click(inspectButtons[0]);

    // Should navigate back to Evidence Review with that quote highlighted
    expect(screen.getByTestId('highlighted-evidence')).toHaveTextContent(
      'website for my bakery',
    );
  });
});
