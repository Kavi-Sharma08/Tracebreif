import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { RequestWorkspacePage } from '../src/features/request/RequestWorkspacePage';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import { saveReviewProject } from '../src/features/review/lib/persistence';
import { ScopeEngine } from '../src/features/scope-engine/ScopeEngine';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

describe('ScopeEngine & WorkspaceOverview', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders accessible fallback node controls when WebGL is unavailable', () => {
    render(<ScopeEngine chapter="blueprint" />);

    expect(
      screen.getByLabelText('Scope Engine interactive blueprint'),
    ).toBeInTheDocument();

    const cakeNode = screen.getByRole('button', {
      name: /Online cake ordering/i,
    });
    fireEvent.click(cakeNode);
    expect(cakeNode).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/"order cakes online"/i)).toBeInTheDocument();
  });

  it('displays real project metrics in WorkspaceOverview and navigates on node click', async () => {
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
    saveReviewProject(project);

    render(
      <MemoryRouter>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Overview/i }));
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Bakery Website' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    expect(screen.getByText(/Scope resolution/i)).toBeInTheDocument();
    expect(screen.getByText(/Scope Decision Matrix/i)).toBeInTheDocument();
    expect(screen.getAllByText(/\[request\]/i).length).toBeGreaterThanOrEqual(1);

    // Clicking an unresolved item Inspect button navigates back to Evidence Review
    const inspectButtons = screen.getAllByRole('button', { name: 'Inspect' });
    fireEvent.click(inspectButtons[0]);
    expect(screen.getByText(/Confirmed \(1\)/i)).toBeInTheDocument();
  });
});
