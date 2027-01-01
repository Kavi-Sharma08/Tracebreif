import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { RequestWorkspacePage } from '../src/features/request/RequestWorkspacePage';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import { saveReviewProject } from '../src/features/review/lib/persistence';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

function seedBakeryReview() {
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
    {
      type: 'feature',
      decision: 'Invalid fabricated feature',
      quote: 'this quote does not exist',
    },
  ]);
  saveReviewProject(project);
}

describe('ReviewWorkspace interactions & persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('restores persisted review state on mount and highlights selected evidence', () => {
    seedBakeryReview();

    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    // Restored from localStorage
    expect(screen.getAllByText('Bakery Website').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTestId('highlighted-evidence')).toHaveTextContent(
      'website for my bakery',
    );

    // Switching selected candidate updates highlighted quote
    fireEvent.click(
      screen
        .getAllByText('Modern design')
        .map((el) => el.closest('article'))
        .find(Boolean) as HTMLElement,
    );
    expect(screen.getByTestId('highlighted-evidence')).toHaveTextContent(
      'modern',
    );

    // Selecting invalid-evidence candidate shows warning and does not highlight unrelated text
    fireEvent.click(
      screen
        .getAllByText('Invalid fabricated feature')
        .map((el) => el.closest('article'))
        .find(Boolean) as HTMLElement,
    );
    expect(
      screen.queryByTestId('highlighted-evidence'),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/No verified text span/i)).toBeInTheDocument();
  });

  it('supports Confirm, Unclear, Exclude, Edit, Add developer requirement, Remove, and persists after refresh', () => {
    seedBakeryReview();

    const { unmount } = render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    // Confirm "Modern design" (which was initially Unclear)
    const modernCard = screen
      .getAllByText('Modern design')
      .map((el) => el.closest('article'))
      .find(Boolean) as HTMLElement;
    fireEvent.click(within(modernCard).getByRole('button', { name: /Confirm/i }));
    expect(within(modernCard).getByText('Override')).toBeInTheDocument();

    // Exclude "Website for my bakery"
    const websiteCard = screen
      .getAllByText('Website for my bakery')
      .map((el) => el.closest('article'))
      .find(Boolean) as HTMLElement;
    fireEvent.click(within(websiteCard).getByRole('button', { name: /Exclude/i }));
    expect(within(websiteCard).getByText('Excluded')).toBeInTheDocument();

    // Edit "Modern design" decision
    fireEvent.click(
      within(modernCard).getByRole('button', { name: /Edit Modern design/i }),
    );
    const decisionInput = within(modernCard).getByLabelText('Decision');
    fireEvent.change(decisionInput, {
      target: { value: 'Clean modern visual style' },
    });
    fireEvent.click(within(modernCard).getByRole('button', { name: 'Save' }));
    expect(
      screen.getAllByText('Clean modern visual style').length,
    ).toBeGreaterThanOrEqual(1);

    // Remove the invalid candidate
    const invalidCard = screen
      .getAllByText('Invalid fabricated feature')
      .map((el) => el.closest('article'))
      .find(Boolean) as HTMLElement;
    fireEvent.click(
      within(invalidCard).getByRole('button', {
        name: /Remove Invalid fabricated feature/i,
      }),
    );
    expect(
      screen.queryByText('Invalid fabricated feature'),
    ).not.toBeInTheDocument();

    // Add a developer-originated requirement
    fireEvent.click(screen.getByRole('button', { name: /Add requirement/i }));
    fireEvent.change(screen.getByLabelText('Decision'), {
      target: { value: 'Mobile-responsive layout' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save requirement/i }));
    expect(
      screen.getAllByText('Mobile-responsive layout').length,
    ).toBeGreaterThanOrEqual(1);

    // Simulate page refresh by unmounting and remounting
    unmount();
    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    expect(
      screen.getAllByText('Clean modern visual style').length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText('Mobile-responsive layout').length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.queryByText('Invalid fabricated feature'),
    ).not.toBeInTheDocument();
  });
});
