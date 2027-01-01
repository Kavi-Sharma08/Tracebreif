import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClientAnswerPage } from '../src/features/answer-link/components/ClientAnswerPage';
import { RequestWorkspacePage } from '../src/features/request/RequestWorkspacePage';

const BAKERY_REQUEST =
  "Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I'll send the photos. Need it quickly.";

describe('Phase 8 End-to-End Bakery Acceptance & Reliability', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('completes the full bakery workflow from request submission to client reply approval and refresh persistence', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          projectType: 'Bakery Website',
          candidates: [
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
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const { unmount } = render(
      <MemoryRouter>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    // 1. Paste request & submit
    fireEvent.change(screen.getByLabelText(/Client's original message/i), {
      target: { value: BAKERY_REQUEST },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze request/i }));

    // 2. Evidence Review loads with Confirmed, Unclear, and Missing
    expect(
      await screen.findByText('Confirmed (3)', {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Unclear (2)')).toBeInTheDocument();

    // 3. Project Brief
    fireEvent.click(screen.getByRole('button', { name: /Project Brief/i }));
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Bakery Website' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    // 4. Evidence Ledger
    fireEvent.click(screen.getByRole('button', { name: /Evidence Ledger/i }));
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /Provenance of every brief statement/i },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();

    // 5. Five Questions
    fireEvent.click(screen.getByRole('button', { name: /Five Questions/i }));
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Five Questions' },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();

    // 6. Client Link -> Generate shareable link
    fireEvent.click(screen.getByRole('button', { name: /Client Link/i }));
    fireEvent.click(
      await screen.findByRole(
        'button',
        { name: /Generate shareable link/i },
        { timeout: 5000 },
      ),
    );
    const shareUrl = (
      screen.getByLabelText('Shareable client link') as HTMLInputElement
    ).value;
    const hash = shareUrl.slice(shareUrl.indexOf('#'));

    // 7. Client opens /answer in fresh session, answers Payment, rejects/leaves others
    const clientView = render(
      <MemoryRouter initialEntries={[`/answer${hash}`]}>
        <Routes>
          <Route path="/answer" element={<ClientAnswerPage />} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(clientView.getByLabelText('Online payment'));
    fireEvent.click(
      clientView.getByRole('button', { name: /Generate reply code/i }),
    );
    const replyCode = (
      clientView.getByLabelText('Reply code') as HTMLTextAreaElement
    ).value;
    clientView.unmount();

    // 8. Developer imports reply code, approves first answer, rejects second
    fireEvent.change(screen.getByLabelText('Client reply code'), {
      target: { value: replyCode },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Preview client answers/i }),
    );

    const approveButtons = screen.getAllByRole('button', { name: 'Approve' });
    const rejectButtons = screen.getAllByRole('button', { name: 'Reject' });
    fireEvent.click(approveButtons[0]);
    if (rejectButtons[1]) {
      fireEvent.click(rejectButtons[1]);
    }
    fireEvent.click(
      screen.getByRole('button', { name: /Apply approved changes \(1\)/i }),
    );

    expect(
      screen.getByText(/Applied 1 approved client answer/i),
    ).toBeInTheDocument();

    // 9. Refresh application and verify persistence
    unmount();
    render(
      <MemoryRouter>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );
    expect(
      screen.getAllByText(/Online payment/i).length,
    ).toBeGreaterThanOrEqual(1);
  }, 30000);

  it('surfaces a non-blocking warning on localStorage quota errors and allows manual continuation when AI fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network down'));

    render(
      <MemoryRouter>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/Client's original message/i), {
      target: { value: BAKERY_REQUEST },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze request/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Network error/i);
    });

    // Simulate quota error during manual continuation
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Continue manually/i }),
    );

    expect(
      await screen.findByText(/Unable to save changes to browser storage/i),
    ).toBeInTheDocument();
    expect(screen.getByText(BAKERY_REQUEST)).toBeInTheDocument();
  });
});
