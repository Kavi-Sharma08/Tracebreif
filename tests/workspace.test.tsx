import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RequestWorkspacePage } from '../src/features/request/RequestWorkspacePage';

function renderWorkspace() {
  return render(
    <MemoryRouter>
      <RequestWorkspacePage />
    </MemoryRouter>,
  );
}

describe('RequestWorkspacePage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('enforces the 5,000-character limit and updates the live counter', () => {
    renderWorkspace();

    expect(screen.getByText('New scope analysis')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(screen.getByText('0 / 5,000')).toBeInTheDocument();

    const textarea = screen.getByLabelText(/Client's original message/i);
    fireEvent.change(textarea, { target: { value: 'x'.repeat(5001) } });
    expect(screen.getByText('5,001 / 5,000')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Analyse Request/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/5,000-character limit/i);
  });

  it('shows validation error on empty or whitespace-only submit', () => {
    renderWorkspace();

    fireEvent.click(screen.getByRole('button', { name: /Analyse Request/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please paste a client request before analysing.',
    );

    const textarea = screen.getByLabelText(/Client's original message/i);
    fireEvent.change(textarea, { target: { value: '   \n  ' } });
    fireEvent.click(screen.getByRole('button', { name: /Analyse Request/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please paste a client request before analysing.',
    );
  });

  it('masks contacts before sending to /api/analyze and preserves original message', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          projectType: 'Bakery Website',
          candidates: [
            {
              type: 'deliverable',
              decision: 'Website for bakery',
              quote: 'website for my bakery',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    renderWorkspace();

    const original =
      'Need a website for my bakery. Contact kavi@example.com or 9876543210.';
    const textarea = screen.getByLabelText(
      /Client's original message/i,
    ) as HTMLTextAreaElement;

    fireEvent.change(textarea, { target: { value: original } });
    expect(
      screen.getByText(/2 email\/phone contacts detected/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Analyse Request/i }));

    await waitFor(() => {
      expect(screen.getByText('Bakery Website')).toBeInTheDocument();
    });

    // Verify only masked text was sent to /api/analyze
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    const sentBody = JSON.parse(String(init?.body)) as { request: string };
    expect(sentBody.request).not.toContain('kavi@example.com');
    expect(sentBody.request).not.toContain('9876543210');
    expect(sentBody.request.length).toBe(original.length);

    // Verify original message is preserved in review panel and quote is verified
    expect(screen.getAllByText('Website for bakery').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Verified span/i)).toBeInTheDocument();
  });

  it('shows loading state and handles API error with retry', async () => {
    let resolveFetch!: (value: Response) => void;
    const pendingPromise = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });

    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockReturnValueOnce(pendingPromise)
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            projectType: 'Portfolio Site',
            candidates: [],
          }),
          { status: 200 },
        ),
      );

    renderWorkspace();
    const textarea = screen.getByLabelText(/Client's original message/i);
    fireEvent.change(textarea, { target: { value: 'Build a simple site.' } });
    fireEvent.click(screen.getByRole('button', { name: /Analyse Request/i }));

    const loadingBtn = screen.getByRole('button', {
      name: /Analysing request/i,
    });
    expect(loadingBtn).toBeDisabled();

    resolveFetch(
      new Response(
        JSON.stringify({
          ok: false,
          error: 'AI service rate limit reached. Please wait a moment and try again.',
        }),
        { status: 429 },
      ),
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/rate limit/i);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(screen.getByText('Portfolio Site')).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('clears input, errors, and results when Clear is clicked', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          projectType: 'Bakery Website',
          candidates: [
            {
              type: 'deliverable',
              decision: 'Website for bakery',
              quote: 'website for my bakery',
            },
          ],
        }),
        { status: 200 },
      ),
    );

    renderWorkspace();
    const textarea = screen.getByLabelText(
      /Client's original message/i,
    ) as HTMLTextAreaElement;

    fireEvent.change(textarea, {
      target: { value: 'I need a website for my bakery.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyse Request/i }));

    await waitFor(() => {
      expect(screen.getByText('Bakery Website')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /New request/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm reset/i }));
    const clearTextarea = screen.getByLabelText(
      /Client's original message/i,
    ) as HTMLTextAreaElement;
    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    expect(clearTextarea.value).toBe('');
    expect(screen.queryByText('Bakery Website')).not.toBeInTheDocument();
  });
});
