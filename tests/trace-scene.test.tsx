import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { TraceScene } from '../src/features/landing/TraceScene';

describe('TraceScene', () => {
  beforeEach(() => {
    // Ensure ResizeObserver exists in jsdom
    if (typeof window.ResizeObserver === 'undefined') {
      window.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  it('renders WebGL fallback text, stage controls, helper text, and caption in jsdom', () => {
    render(<TraceScene />);

    expect(
      screen.getByText('Paste → Trace → Review → Client answers'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Tap a card to see why it got its colour.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Threads lead back to the client's words. A card with no thread was never said.",
      ),
    ).toBeInTheDocument();

    const pasteBtn = screen.getByRole('button', { name: '1 · Paste' });
    const traceBtn = screen.getByRole('button', { name: '2 · Trace' });
    const reviewBtn = screen.getByRole('button', { name: '3 · Review' });
    const answersBtn = screen.getByRole('button', {
      name: '4 · Client answers',
    });

    expect(pasteBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(traceBtn);
    expect(traceBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(reviewBtn);
    expect(reviewBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(answersBtn);
    expect(answersBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('respects prefers-reduced-motion by jumping to the completed final stage', () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    render(<TraceScene />);
    expect(
      screen.getByRole('button', { name: '4 · Client answers' }),
    ).toHaveAttribute('aria-pressed', 'true');

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });
});
