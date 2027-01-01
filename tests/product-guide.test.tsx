import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { RequestWorkspacePage } from '../src/features/request/RequestWorkspacePage';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import { saveReviewProject } from '../src/features/review/lib/persistence';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

function renderWorkspace() {
  return render(
    <MemoryRouter>
      <RequestWorkspacePage />
    </MemoryRouter>,
  );
}

describe('Interactive Product Guide & Onboarding', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows the welcome banner to first-time visitors and persists Skip for now across reload', () => {
    const { unmount } = renderWorkspace();

    expect(screen.getByText('Welcome to TraceBrief')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Take the guided tour/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Skip for now/i }));
    expect(screen.queryByText('Welcome to TraceBrief')).not.toBeInTheDocument();

    unmount();
    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );
    expect(screen.queryByText('Welcome to TraceBrief')).not.toBeInTheDocument();
  });

  it('navigates all 8 guided tour steps, finishes with Start using TraceBrief, and restarts from Guide', () => {
    const { unmount } = renderWorkspace();

    fireEvent.click(
      screen.getByRole('button', { name: /Take the guided tour/i }),
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Create a New Scope' }),
    ).toBeInTheDocument();

    // Advance through all 8 steps
    const expectedTitles = [
      'AI Requirement Extraction',
      'Evidence Review',
      'Project Brief',
      'Traceability Register & Evidence Ledger',
      'Five Questions',
      'Client Link & Client Answers',
      'Final Scope Approval',
    ];
    for (const title of expectedTitles) {
      fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
      expect(
        screen.getByRole('heading', { name: title }),
      ).toBeInTheDocument();
    }

    // Previous works
    fireEvent.click(screen.getByRole('button', { name: /^Previous$/i }));
    expect(
      screen.getByRole('heading', { name: 'Client Link & Client Answers' }),
    ).toBeInTheDocument();

    // Return to final step and finish
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Start using TraceBrief/i }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Welcome to TraceBrief')).not.toBeInTheDocument();

    // Persists across reload and can be restarted from header Guide button
    unmount();
    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );
    expect(screen.queryByText('Welcome to TraceBrief')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Guide/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Create a New Scope' }),
    ).toBeInTheDocument();

    // Escape closes the guide
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens contextual feature explanations directly to the matching step across workspace screens', async () => {
    // 1. New Scope Analysis contextual help
    const firstRender = renderWorkspace();
    fireEvent.click(screen.getByRole('button', { name: /How this works/i }));
    expect(
      screen.getByRole('heading', { name: 'Create a New Scope' }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Exit product guide/i }),
    );
    firstRender.unmount();

    // Seed a project to check Evidence Review, Project Brief, Evidence Ledger, Five Questions, Client Link
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for the bakery',
        quote: 'website for my bakery',
      },
    ]);
    saveReviewProject(project);

    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    // Evidence Review -> Step 03
    fireEvent.click(screen.getByRole('button', { name: /How this works/i }));
    expect(
      screen.getByRole('heading', { name: 'Evidence Review' }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Exit product guide/i }),
    );

    // Project Brief -> Step 04
    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    fireEvent.click(
      await screen.findByRole(
        'button',
        { name: /How this works/i },
        { timeout: 5000 },
      ),
    );
    expect(
      screen.getByRole('heading', { name: 'Project Brief' }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Exit product guide/i }),
    );

    // Evidence Ledger -> Step 05
    fireEvent.click(screen.getByRole('button', { name: /Evidence Ledger/i }));
    await screen.findByText(
      'Provenance of every brief statement',
      {},
      { timeout: 5000 },
    );
    fireEvent.click(screen.getByRole('button', { name: /How this works/i }));
    expect(
      screen.getByRole('heading', {
        name: 'Traceability Register & Evidence Ledger',
      }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Exit product guide/i }),
    );

    // Five Questions -> Step 06
    fireEvent.click(screen.getByRole('button', { name: /Five Questions/i }));
    await screen.findByRole(
      'heading',
      { level: 1, name: 'Five Questions' },
      { timeout: 5000 },
    );
    fireEvent.click(screen.getByRole('button', { name: /How this works/i }));
    expect(
      within(screen.getByRole('dialog')).getByRole('heading', {
        name: 'Five Questions',
      }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Exit product guide/i }),
    );

    // Client Link -> Step 07
    fireEvent.click(screen.getByRole('button', { name: /Client Link/i }));
    await screen.findByText(
      /Share questions & import client answers/i,
      {},
      { timeout: 5000 },
    );
    fireEvent.click(screen.getByRole('button', { name: /How this works/i }));
    expect(
      within(screen.getByRole('dialog')).getByRole('heading', {
        name: 'Client Link & Client Answers',
      }),
    ).toBeInTheDocument();
  }, 30000);
});
