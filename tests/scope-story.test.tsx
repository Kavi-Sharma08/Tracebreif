import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScopeStory } from '../src/features/landing/ScopeStory';

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? matches : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('ScopeStory', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockReducedMotion(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders the section heading and all five chapter tabs', () => {
    render(<ScopeStory />);

    expect(
      screen.getByRole('heading', {
        name: /from scattered words to an approved blueprint\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('tab', { name: /01 — The Request/i }),
    ).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('tab', { name: /02 — The Evidence/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /03 — The Decisions/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /04 — The Blueprint/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /05 — Client Approval/i }),
    ).toBeInTheDocument();
  });

  it('masks the phone number in Chapter 01 after 1.2 seconds', () => {
    render(<ScopeStory />);

    expect(screen.getByTestId('scope-story-phone')).toHaveTextContent(
      '98765 43210',
    );

    act(() => {
      vi.advanceTimersByTime(1200);
    });

    expect(screen.getByTestId('scope-story-phone')).toHaveTextContent(
      '••••• •••••',
    );
  });

  it('cycles evidence highlights in Chapter 02 and responds to chip focus/hover', () => {
    render(<ScopeStory />);

    fireEvent.click(screen.getByRole('tab', { name: /02 — The Evidence/i }));
    act(() => {
      vi.advanceTimersByTime(180);
    });

    const bakeryPhrase = screen.getByText('website for my bakery');
    expect(bakeryPhrase.className).not.toContain('active');

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(bakeryPhrase.className).toContain(
      'scope-story-phrase-active-confirmed',
    );

    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(screen.getByText('order cakes online').className).toContain(
      'scope-story-phrase-active-confirmed',
    );

    const quicklyChip = screen.getByRole('button', { name: '"Quickly" = ?' });
    fireEvent.focus(quicklyChip);
    expect(screen.getByText('quickly').className).toContain(
      'scope-story-phrase-active-unclear',
    );
  });

  it('separates Confirmed, Unclear, and Missing columns in Chapter 03', () => {
    render(<ScopeStory />);

    fireEvent.click(screen.getByRole('tab', { name: /03 — The Decisions/i }));
    act(() => {
      vi.advanceTimersByTime(180);
    });

    expect(screen.getByText('Confirmed')).toBeInTheDocument();
    expect(screen.getByText('Unclear')).toBeInTheDocument();
    expect(screen.getByText('Missing')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    expect(screen.getByText('Payment method?')).toHaveClass(
      'scope-story-decision-visible',
    );
  });

  it('shows To be confirmed defaults in Chapter 04 and updates when Chapter 05 answers change', () => {
    render(<ScopeStory />);

    fireEvent.click(screen.getByRole('tab', { name: /04 — The Blueprint/i }));
    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(screen.getAllByText('To be confirmed')).toHaveLength(3);
    expect(
      screen.getByRole('button', { name: /copy brief/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /05 — Client Approval/i }));
    act(() => {
      vi.advanceTimersByTime(180);
    });
    fireEvent.click(screen.getByRole('button', { name: 'On pickup' }));
    fireEvent.click(screen.getByRole('button', { name: 'This month' }));
    fireEvent.click(screen.getByRole('button', { name: 'Bold and bright' }));

    fireEvent.click(screen.getByRole('tab', { name: /04 — The Blueprint/i }));
    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(screen.getByText('On pickup')).toBeInTheDocument();
    expect(screen.getByText('This month')).toBeInTheDocument();
    expect(screen.getByText('Bold and bright')).toBeInTheDocument();
    expect(screen.queryByText('To be confirmed')).not.toBeInTheDocument();
  });

  it('plays automatic demo answers in Chapter 05 and stops if manually interrupted', () => {
    render(<ScopeStory />);

    fireEvent.click(screen.getByRole('tab', { name: /05 — Client Approval/i }));
    act(() => {
      vi.advanceTimersByTime(180);
    });

    const approveBtn = screen.getByRole('button', { name: /approve scope/i });
    expect(approveBtn).toBeDisabled();

    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByRole('button', { name: 'Online' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    act(() => {
      vi.advanceTimersByTime(2800);
    });
    expect(screen.getByText('✓ SCOPE APPROVED')).toBeInTheDocument();
    expect(approveBtn).toBeEnabled();

    // Selecting "Not sure" disables Approve and clears the stamp
    fireEvent.click(screen.getAllByRole('button', { name: 'Not sure' })[0]);
    expect(approveBtn).toBeDisabled();
    expect(screen.queryByText('✓ SCOPE APPROVED')).not.toBeInTheDocument();
  });

  it('stops automatic playback when user manually selects an option early', () => {
    render(<ScopeStory />);

    fireEvent.click(screen.getByRole('tab', { name: /05 — Client Approval/i }));
    act(() => {
      vi.advanceTimersByTime(180);
    });

    fireEvent.click(screen.getByRole('button', { name: 'On pickup' }));

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(screen.getByRole('button', { name: 'On pickup' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Online' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.queryByText('✓ SCOPE APPROVED')).not.toBeInTheDocument();
  });

  it('respects prefers-reduced-motion', () => {
    mockReducedMotion(true);
    render(<ScopeStory />);

    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(screen.getByTestId('scope-story-phone')).toHaveTextContent(
      '••••• •••••',
    );

    // Switches chapter immediately without exit delay
    fireEvent.click(screen.getByRole('tab', { name: /04 — The Blueprint/i }));
    expect(
      screen.getByRole('tabpanel', { name: /04 — The Blueprint/i }),
    ).toBeInTheDocument();
  });

  it('transitions smoothly from exiting to entering and handles rapid clicks', () => {
    render(<ScopeStory />);

    fireEvent.click(screen.getByRole('tab', { name: /02 — The Evidence/i }));
    const exitingStage = document.querySelector('.scope-story-stage-exiting');
    expect(exitingStage).toBeInTheDocument();

    // Rapidly click Chapter 03 then Chapter 05 before exit completes
    fireEvent.click(screen.getByRole('tab', { name: /03 — The Decisions/i }));
    fireEvent.click(screen.getByRole('tab', { name: /05 — Client Approval/i }));

    act(() => {
      vi.advanceTimersByTime(180);
    });

    expect(
      screen.getByRole('tabpanel', { name: /05 — Client Approval/i }),
    ).toBeInTheDocument();
    expect(
      document.querySelector('.scope-story-stage-entering'),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(240);
    });
    expect(
      document.querySelector('.scope-story-stage-entering'),
    ).not.toBeInTheDocument();
  });
});
