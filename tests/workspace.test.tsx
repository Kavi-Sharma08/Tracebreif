import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BAKERY_EXAMPLE_REQUEST,
  GYM_EXAMPLE_REQUEST,
} from '../src/features/request/RequestInputPanel';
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

  it('initializes with the Bakery example when no draft exists and restores saved drafts', () => {
    const { unmount } = renderWorkspace();

    expect(screen.getByText('NEW SCOPE ANALYSIS · DRAFT')).toBeInTheDocument();
    const textarea = screen.getByLabelText(
      /Client's original message/i,
    ) as HTMLTextAreaElement;
    expect(textarea.value).toBe(BAKERY_EXAMPLE_REQUEST);

    fireEvent.change(textarea, { target: { value: 'Saved custom draft' } });
    unmount();

    renderWorkspace();
    expect(
      (
        screen.getByLabelText(
          /Client's original message/i,
        ) as HTMLTextAreaElement
      ).value,
    ).toBe('Saved custom draft');
  });

  it('supports Bakery, Gym, and Clear example controls and disables submit when empty', () => {
    renderWorkspace();

    const textarea = screen.getByLabelText(
      /Client's original message/i,
    ) as HTMLTextAreaElement;

    fireEvent.click(screen.getByRole('button', { name: 'Gym' }));
    expect(textarea.value).toBe(GYM_EXAMPLE_REQUEST);
    expect(screen.getByTestId('live-markup-preview')).toHaveTextContent(
      '[contact hidden]',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(textarea.value).toBe('');
    const emptySubmit = screen.getByRole('button', {
      name: /Paste a request to begin/i,
    });
    expect(emptySubmit).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Bakery' }));
    expect(textarea.value).toBe(BAKERY_EXAMPLE_REQUEST);
  });

  it('enforces the 5,000-character limit and updates the live counter', () => {
    renderWorkspace();

    const textarea = screen.getByLabelText(/Client's original message/i);
    fireEvent.change(textarea, { target: { value: 'x'.repeat(5001) } });
    expect(screen.getByText('5,001 / 5,000')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Analyze request/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/5,000-character limit/i);
  });

  it('supports selecting and removing up to 5 questions in the Scope Iceberg tray and resets on text change', () => {
    renderWorkspace();

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText('Question tray · 0 / 5')).toBeInTheDocument();

    // Add 5 missing topics
    fireEvent.click(screen.getByRole('button', { name: /Features/i }));
    fireEvent.click(screen.getByRole('button', { name: /Deadline/i }));
    fireEvent.click(screen.getByRole('button', { name: /Payment/i }));
    fireEvent.click(screen.getByRole('button', { name: /Style/i }));
    fireEvent.click(screen.getByRole('button', { name: /Pages/i }));
    expect(screen.getByText('Question tray · 5 / 5')).toBeInTheDocument();
    expect(screen.getByText('Max 5 selected')).toBeInTheDocument();

    // 6th missing topic should be disabled
    expect(screen.getByRole('button', { name: /Content/i })).toBeDisabled();

    // Remove one
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Pages question' }),
    );
    expect(screen.getByText('Question tray · 4 / 5')).toBeInTheDocument();

    // Changing text resets question tray
    const textarea = screen.getByLabelText(/Client's original message/i);
    fireEvent.change(textarea, { target: { value: 'Build a simple site.' } });
    expect(screen.getByText('Question tray · 0 / 5')).toBeInTheDocument();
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
    expect(screen.getByText(/2 contacts masked on send/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Analyze request/i }));

    await waitFor(() => {
      expect(screen.getByText('Annotated Manuscript')).toBeInTheDocument();
    });
    expect(screen.getAllByText('Bakery Website').length).toBeGreaterThanOrEqual(1);

    // Verify only masked text was sent to /api/analyze
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    const sentBody = JSON.parse(String(init?.body)) as { request: string };
    expect(sentBody.request).not.toContain('kavi@example.com');
    expect(sentBody.request).not.toContain('9876543210');
    expect(sentBody.request.length).toBe(original.length);

    // Verify original message is preserved in review panel and quote is verified
    expect(
      screen.getAllByText('Website for bakery').length,
    ).toBeGreaterThanOrEqual(1);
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
    fireEvent.click(screen.getByRole('button', { name: /Analyze request/i }));

    const loadingBtn = screen.getByRole('button', {
      name: /Analyzing…/i,
    });
    expect(loadingBtn).toBeDisabled();

    resolveFetch(
      new Response(
        JSON.stringify({
          ok: false,
          error:
            'AI service rate limit reached. Please wait a moment and try again.',
        }),
        { status: 429 },
      ),
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/rate limit/i);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(screen.getAllByText('Portfolio Site').length).toBeGreaterThanOrEqual(1);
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
    fireEvent.click(screen.getByRole('button', { name: /Analyze request/i }));

    await waitFor(() => {
      expect(screen.getByText('Annotated Manuscript')).toBeInTheDocument();
    });
    expect(screen.getAllByText('Bakery Website').length).toBeGreaterThanOrEqual(1);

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
