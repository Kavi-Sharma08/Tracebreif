import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClientAnswerPage } from '../src/features/answer-link/components/ClientAnswerPage';
import {
  buildShareUrl,
  encodeQuestionSet,
} from '../src/features/answer-link/lib/questionSetCodec';
import { QUESTION_SET_SCHEMA_VERSION } from '../src/features/answer-link/types';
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

describe('ClientAnswerPage & Developer Answer Link UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads /answer from a valid compressed hash, generates and copies reply code', async () => {
    const encoded = encodeQuestionSet({
      v: QUESTION_SET_SCHEMA_VERSION,
      setId: 'qset_ui_1',
      projectTitle: 'Bakery Website',
      questions: [
        {
          id: 'q1',
          text: 'How should customers pay?',
          options: ['Online payment', 'Cash on pickup'],
          category: 'Payments',
        },
        {
          id: 'q2',
          text: 'What is your deadline?',
          options: ['Within 2 weeks'],
          category: 'Timeline',
        },
      ],
    });
    expect(encoded.ok).toBe(true);
    if (!encoded.ok) return;

    const url = buildShareUrl('http://localhost:5173', encoded.encoded);
    const hash = url.slice(url.indexOf('#'));

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    render(
      <MemoryRouter initialEntries={[`/answer${hash}`]}>
        <Routes>
          <Route path="/answer" element={<ClientAnswerPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Bakery Website' }),
    ).toBeInTheDocument();

    // Select option for q1 and Not sure yet for q2
    fireEvent.click(screen.getByLabelText('Online payment'));
    const notSureRadios = screen.getAllByLabelText('Not sure yet');
    fireEvent.click(notSureRadios[1]);

    fireEvent.click(
      screen.getByRole('button', { name: /Generate reply code/i }),
    );

    const codeBox = screen.getByLabelText('Reply code') as HTMLTextAreaElement;
    expect(codeBox.value.startsWith('TB1:')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /Copy reply code/i }));
    await waitFor(() => {
      expect(screen.getByText(/Copied reply code/i)).toBeInTheDocument();
    });
    expect(writeText).toHaveBeenCalledWith(codeBox.value);
  });

  it('shows a clear error for invalid /answer links', () => {
    render(
      <MemoryRouter initialEntries={['/answer#q=invalid-broken-payload']}>
        <Routes>
          <Route path="/answer" element={<ClientAnswerPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      /couldn't load these questions/i,
    );
  });

  it('lets developer generate a link, import a reply code, approve an answer, and detect duplicate imports', async () => {
    seedBakeryProject();

    render(
      <MemoryRouter>
        <RequestWorkspacePage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Client Link/i }));
    fireEvent.click(
      await screen.findByRole(
        'button',
        { name: /Generate shareable link/i },
        { timeout: 5000 },
      ),
    );

    const shareInput = screen.getByLabelText(
      'Shareable client link',
    ) as HTMLInputElement;
    expect(shareInput.value).toContain('/answer#q=');

    // Decode the generated link as a client would, answer Payment, and generate reply code
    const hash = shareInput.value.slice(shareInput.value.indexOf('#'));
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

    // Import reply code back in developer workspace
    fireEvent.change(screen.getByLabelText('Client reply code'), {
      target: { value: replyCode },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Preview client answers/i }),
    );

    expect(
      screen.getByRole('heading', { name: /Proposed Updates/i }),
    ).toBeInTheDocument();

    // Approve the first proposal and apply
    fireEvent.click(screen.getAllByRole('button', { name: 'Approve' })[0]);
    fireEvent.click(
      screen.getByRole('button', { name: /Apply approved changes \(1\)/i }),
    );

    expect(
      screen.getByText(/Applied 1 approved client answer/i),
    ).toBeInTheDocument();

    // Re-importing the same reply code warns about duplicate import
    fireEvent.change(screen.getByLabelText('Client reply code'), {
      target: { value: replyCode },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Preview client answers/i }),
    );
    expect(
      screen.getByText(/This reply code was already imported/i),
    ).toBeInTheDocument();
  });
});
