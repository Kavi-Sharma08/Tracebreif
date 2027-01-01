import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { QuestionEditor } from '../src/features/questions/components/QuestionEditor';
import type { PrioritizedQuestion } from '../src/features/questions/types';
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
      type: 'date',
      decision: 'Quickly',
      quote: 'quickly',
    },
  ]);
  saveReviewProject(project);
}

function LocationProbe() {
  const loc = useLocation();
  return (
    <span data-testid="location-probe">
      {loc.pathname}
      {loc.search}
    </span>
  );
}

describe('Workspace query-parameter tab navigation & QuestionEditor options', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults missing or invalid ?tab= to Overview and updates ?tab= across all six tabs', async () => {
    seedBakeryProject();

    render(
      <MemoryRouter initialEntries={['/app?tab=invalid-tab']}>
        <RequestWorkspacePage />
        <LocationProbe />
      </MemoryRouter>,
    );

    // Invalid tab falls back to Overview
    expect(
      await screen.findByText('Scope Map', {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    // Click each of the six tabs and verify ?tab= updates
    const tabNav = screen.getByRole('navigation', { name: 'Workspace tabs' });
    fireEvent.click(within(tabNav).getByRole('button', { name: 'Evidence Review' }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent(
      '/app?tab=evidence-review',
    );
    expect(screen.getByText('Annotated Manuscript')).toBeInTheDocument();

    fireEvent.click(within(tabNav).getByRole('button', { name: 'Project Brief' }));
    expect(screen.getByTestId('location-probe')).toHaveTextContent(
      '/app?tab=project-brief',
    );
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Bakery Website' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    fireEvent.click(within(tabNav).getByRole('button', { name: 'Evidence Ledger' }));
    await waitFor(() => {
      expect(screen.getByTestId('location-probe')).toHaveTextContent(
        '/app?tab=evidence-ledger',
      );
    });
    expect(
      await screen.findByText(
        'Provenance of every brief statement',
        {},
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    fireEvent.click(within(tabNav).getByRole('button', { name: 'Five Questions' }));
    await waitFor(() => {
      expect(screen.getByTestId('location-probe')).toHaveTextContent(
        '/app?tab=five-questions',
      );
    });
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Five Questions' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    fireEvent.click(within(tabNav).getByRole('button', { name: 'Client Link' }));
    await waitFor(() => {
      expect(screen.getByTestId('location-probe')).toHaveTextContent(
        '/app?tab=client-link',
      );
    });
    expect(
      await screen.findByText(
        /Share questions & import client answers/i,
        {},
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    // Unnecessary technical warning text is removed from Client Link
    expect(
      screen.queryByText(/Anyone who possesses the shareable link/i),
    ).not.toBeInTheDocument();

    fireEvent.click(within(tabNav).getByRole('button', { name: 'Overview' }));
    await waitFor(() => {
      expect(screen.getByTestId('location-probe')).toHaveTextContent(
        '/app?tab=overview',
      );
    });
    expect(screen.getByText('Scope Map')).toBeInTheDocument();
  });

  it('opens directly to ?tab=project-brief and ?tab=five-questions on initial load', async () => {
    seedBakeryProject();

    const first = render(
      <MemoryRouter initialEntries={['/app?tab=project-brief']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Bakery Website' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    first.unmount();

    render(
      <MemoryRouter initialEntries={['/app?tab=five-questions']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Five Questions' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it('renders separate option inputs in QuestionEditor, supports add/remove/edit, and filters empty or duplicate options', () => {
    const sampleQuestion: PrioritizedQuestion = {
      id: 'q_test_1',
      decision: 'Payment method',
      text: 'How should customers pay?',
      options: ['UPI', 'Card'],
      why: 'Determines checkout integration.',
      status: 'Missing',
      category: 'Payments',
      scores: { effort: 2, timeline: 1, cost: 2, dependency: 2 },
      totalScore: 7,
      rationale: 'Payment gateway affects effort and cost.',
      isEdited: false,
      origin: 'generated',
    };

    let savedOptions: string[] = [];
    render(
      <QuestionEditor
        question={sampleQuestion}
        onSave={(updates) => {
          savedOptions = updates.options;
        }}
        onCancel={() => {}}
      />,
    );

    // Individual inputs exist for Option 1 and Option 2
    const opt1 = screen.getByLabelText('Option 1') as HTMLInputElement;
    const opt2 = screen.getByLabelText('Option 2') as HTMLInputElement;
    expect(opt1.value).toBe('UPI');
    expect(opt2.value).toBe('Card');

    // Editing Option 1 does not modify Option 2
    fireEvent.change(opt1, { target: { value: 'UPI / QR' } });
    expect(opt2.value).toBe('Card');

    // Add Option 3 and Option 4 (duplicate + empty)
    fireEvent.click(screen.getByRole('button', { name: /Add option/i }));
    fireEvent.change(screen.getByLabelText('Option 3'), {
      target: { value: 'Cash on Delivery' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add option/i }));
    fireEvent.change(screen.getByLabelText('Option 4'), {
      target: { value: 'card' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add option/i }));

    // Remove Option 2 ("Card")
    fireEvent.click(screen.getByRole('button', { name: 'Remove option 2' }));

    fireEvent.click(screen.getByRole('button', { name: /Save question/i }));
    expect(savedOptions).toEqual(['UPI / QR', 'Cash on Delivery', 'card']);
  });
});
