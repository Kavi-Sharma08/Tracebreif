import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RequestWorkspacePage } from '../src/features/request/RequestWorkspacePage';
import { buildReviewProject } from '../src/features/review/lib/buildReviewPoints';
import { saveReviewProject } from '../src/features/review/lib/persistence';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

function seedReview() {
  const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
    {
      type: 'deliverable',
      decision: 'Website for the bakery',
      quote: 'website for my bakery',
    },
    {
      type: 'constraint',
      decision: 'Modern design',
      quote: 'modern',
    },
  ]);
  saveReviewProject(project);
}

describe('ProjectBrief workspace UI & persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('persists brief edits and checklist completion across page refresh', async () => {
    seedReview();

    const { unmount } = render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    // Switch to Project Brief view
    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Bakery Website' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    // Edit project summary
    fireEvent.click(screen.getByRole('button', { name: 'Edit project summary' }));
    fireEvent.change(screen.getByLabelText('Project summary'), {
      target: { value: 'Edited brief summary for client.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(
      screen.getByText('Edited brief summary for client.'),
    ).toBeInTheDocument();

    // Toggle first checklist task complete
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).toHaveAttribute('aria-checked', 'true');

    // Simulate page refresh
    unmount();
    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));

    expect(
      screen.getByText('Edited brief summary for client.'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox')[0]).toHaveAttribute(
      'aria-checked',
      'true',
    );
  }, 15000);

  it('supports adding, editing, and removing custom checklist tasks', async () => {
    seedReview();

    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));

    fireEvent.change(
      await screen.findByLabelText('New checklist task', {}, { timeout: 5000 }),
      {
        target: { value: 'Confirm domain name' },
      },
    );
    fireEvent.click(screen.getByRole('button', { name: /Add task/i }));
    expect(screen.getByText('Confirm domain name')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Edit task Confirm domain name' }),
    );
    fireEvent.change(screen.getByLabelText('Edit checklist task'), {
      target: { value: 'Confirm custom domain' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Confirm custom domain')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove task Confirm custom domain' }),
    );
    expect(screen.queryByText('Confirm custom domain')).not.toBeInTheDocument();
  });

  it('copies Markdown brief to clipboard and shows success feedback', async () => {
    seedReview();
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

    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    fireEvent.click(
      await screen.findByRole('button', { name: /Copy brief/i }, { timeout: 5000 }),
    );

    await waitFor(() => {
      expect(screen.getByText(/Copied brief/i)).toBeInTheDocument();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = String(writeText.mock.calls[0][0]);
    expect(copied).toContain('# Bakery Website');
    expect(copied).toContain('## Confirmed Scope');
    expect(copied).toContain('## Items to Be Confirmed');
    expect(copied).toContain('## Exclusions');
    expect(copied).toContain('## Project Checklist');
  });

  it('automatically synchronizes Project Brief when Evidence Review decisions change and preserves manual edits', async () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for the bakery',
        quote: 'website for my bakery',
      },
      {
        type: 'feature',
        decision: 'Online cake ordering',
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
    ]);
    saveReviewProject(project);

    const { unmount } = render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    // 1. Open Project Brief: all 3 Confirmed types appear grouped (Deliverables, Features, Responsibilities)
    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    await screen.findByRole(
      'heading',
      { level: 1, name: 'Bakery Website' },
      { timeout: 5000 },
    );

    expect(screen.getByText('Deliverables')).toBeInTheDocument();
    expect(screen.getByText('Features')).toBeInTheDocument();
    expect(screen.getByText('Responsibilities')).toBeInTheDocument();
    expect(screen.getByText('Website for the bakery')).toBeInTheDocument();
    expect(screen.getByText('Online cake ordering')).toBeInTheDocument();
    expect(screen.getByText('Client will send photos')).toBeInTheDocument();

    // Add a custom brief item to verify manual edits survive auto-sync
    fireEvent.click(
      screen.getAllByRole('button', { name: /Add item/i })[0],
    );
    fireEvent.change(screen.getByLabelText('New item for Confirmed Scope'), {
      target: { value: 'Custom deployment note' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('Custom deployment note')).toBeInTheDocument();

    // 2. Return to Evidence Review:
    //    - Confirm Unclear item ("Modern design")
    //    - Move Confirmed item ("Online cake ordering") -> Unclear
    //    - Dismiss Missing item ("Required pages")
    //    - Add a new requirement ("SSL certificate included")
    //    - Delete "Client will send photos"
    fireEvent.click(screen.getByRole('button', { name: /Evidence Review/i }));

    const modernCard = screen
      .getAllByText('Modern design')
      .map((el) => el.closest('article'))
      .find(Boolean) as HTMLElement;
    fireEvent.click(
      modernCard.querySelector('button') as HTMLButtonElement,
    );

    const orderingCard = screen
      .getAllByText('Online cake ordering')
      .map((el) => el.closest('article'))
      .find(Boolean) as HTMLElement;
    const unclearBtn = Array.from(orderingCard.querySelectorAll('button')).find(
      (b) => b.textContent?.includes('Unclear'),
    ) as HTMLButtonElement;
    fireEvent.click(unclearBtn);

    fireEvent.click(
      screen.getByRole('button', { name: 'Dismiss missing decision Required pages' }),
    );

    fireEvent.click(screen.getByRole('button', { name: /Add requirement/i }));
    fireEvent.change(screen.getByLabelText('Decision'), {
      target: { value: 'SSL certificate included' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save requirement/i }));

    const photosCard = screen
      .getAllByText('Client will send photos')
      .map((el) => el.closest('article'))
      .find(Boolean) as HTMLElement;
    const removePhotosBtn = Array.from(
      photosCard.querySelectorAll('button'),
    ).find((b) => b.textContent?.includes('Remove')) as HTMLButtonElement;
    fireEvent.click(removePhotosBtn);

    // 3. Return to Project Brief -> updates automatically without clicking Regenerate
    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getAllByText('Modern design').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('SSL certificate included').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Custom deployment note').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Client will send photos')).not.toBeInTheDocument();
    expect(screen.queryByText(/Clarify required pages/i)).not.toBeInTheDocument();
    expect(
      screen.getAllByText(/Clarify "order cakes online": Online cake ordering/i).length,
    ).toBeGreaterThanOrEqual(1);

    // 4. Refresh page and reopen Project Brief -> latest synchronized state persists
    unmount();
    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    expect((await screen.findAllByText('Modern design')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('SSL certificate included').length).toBeGreaterThanOrEqual(1);
  }, 20000);

  it('removes Regenerate and exports the latest Project Brief via Download PDF', async () => {
    const project = buildReviewProject(BAKERY_REQUEST, 'Bakery Website', [
      {
        type: 'deliverable',
        decision: 'Website for the bakery',
        quote: 'website for my bakery',
      },
      {
        type: 'responsibility',
        decision: 'Client will send photos',
        quote: "I'll send the photos",
      },
    ]);
    saveReviewProject(project);

    const printTitles: string[] = [];
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {
      printTitles.push(document.title);
    });

    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    await screen.findByRole(
      'heading',
      { level: 1, name: 'Bakery Website' },
      { timeout: 5000 },
    );

    // Regenerate button must not exist
    expect(
      screen.queryByRole('button', { name: /Regenerate/i }),
    ).not.toBeInTheDocument();

    // Trigger Download PDF -> mounts printable view without interactive controls and invokes window.print
    fireEvent.click(screen.getByRole('button', { name: /Download PDF/i }));
    expect(screen.getByText(/Preparing PDF…/i)).toBeInTheDocument();

    const printArticle = screen.getByRole('article', {
      name: /Printable Project Brief/i,
    });
    expect(printArticle).toHaveTextContent('Website for the bakery');
    expect(printArticle).toHaveTextContent('Responsibilities');
    expect(printArticle).toHaveTextContent('Client will send photos');
    expect(printArticle).not.toHaveTextContent('Copy brief');
    expect(printArticle).not.toHaveTextContent('Download PDF');

    await waitFor(() => {
      expect(printSpy).toHaveBeenCalledTimes(1);
    });
    expect(printTitles[0]).toBe('TraceBrief-Bakery-Website');
  });

  it('shows an error alert if PDF print export fails', async () => {
    seedReview();
    vi.spyOn(window, 'print').mockImplementation(() => {
      throw new Error('Print unavailable');
    });

    render(
      <MemoryRouter initialEntries={['/app?tab=evidence-review']}>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    await screen.findByRole(
      'heading',
      { level: 1, name: 'Bakery Website' },
      { timeout: 5000 },
    );

    fireEvent.click(screen.getByRole('button', { name: /Download PDF/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Unable to open the PDF print export/i,
    );
  });
});
