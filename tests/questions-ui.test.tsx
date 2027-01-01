import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RequestWorkspacePage } from '../src/features/request/RequestWorkspacePage';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import { saveReviewProject } from '../src/features/review/lib/persistence';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

function seedBakeryProject() {
  const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
    {
      type: 'deliverable',
      decision: 'Website for my bakery',
      quote: 'website for my bakery',
    },
    {
      type: 'feature',
      decision: 'Customers can order cakes online',
      quote: 'order cakes online',
    },
    {
      type: 'responsibility',
      decision: 'Client will send photos',
      quote: "I'll send the photos",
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
  saveReviewProject(project);
}

describe('FiveQuestions workspace UI & persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('displays top 5 questions and Other questions, edits scores/text, adds/removes custom questions, and persists after refresh', async () => {
    seedBakeryProject();

    const { unmount } = render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Five Questions/i }));
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Five Questions' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Other questions to consider/i }),
    ).toBeInTheDocument();

    // Edit the top question's wording and adjust Effort score
    const firstEditBtn = screen.getAllByRole('button', { name: /^Edit /i })[0];
    fireEvent.click(firstEditBtn);

    const wordingInput = screen.getByLabelText('Question wording');
    fireEvent.change(wordingInput, {
      target: { value: 'Which online payment provider do you prefer?' },
    });
    fireEvent.change(screen.getByLabelText('Effort (E)'), {
      target: { value: '1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save question' }));

    expect(
      screen.getByText('Which online payment provider do you prefer?'),
    ).toBeInTheDocument();
    expect(screen.getByText('Score 9 / 12')).toBeInTheDocument();

    // Add a custom question
    fireEvent.click(screen.getByRole('button', { name: /Add question/i }));
    fireEvent.change(screen.getByLabelText('Question text'), {
      target: { value: 'Do you have a brand logo?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save question' }));
    expect(screen.getByText('Do you have a brand logo?')).toBeInTheDocument();

    // Simulate page refresh
    unmount();
    render(
      <MemoryRouter>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Five Questions/i }));

    expect(
      screen.getByText('Which online payment provider do you prefer?'),
    ).toBeInTheDocument();
    expect(screen.getByText('Do you have a brand logo?')).toBeInTheDocument();

    // Remove the custom question
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Do you have a brand logo?' }),
    );
    expect(
      screen.queryByText('Do you have a brand logo?'),
    ).not.toBeInTheDocument();
  });

  it('copies client-facing questions to clipboard', async () => {
    seedBakeryProject();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Five Questions/i }));
    fireEvent.click(
      await screen.findByRole(
        'button',
        { name: /Copy questions/i },
        { timeout: 5000 },
      ),
    );

    await waitFor(() => {
      expect(screen.getByText(/Copied questions/i)).toBeInTheDocument();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = String(writeText.mock.calls[0][0]);
    expect(copied).toContain('## Five Questions That Matter Most');
    expect(copied).toContain('How should customers pay for their orders?');
  });
});
