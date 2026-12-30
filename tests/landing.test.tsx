import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LandingPage } from '../src/features/landing/LandingPage';

function renderLanding() {
  return render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );
}

describe('LandingPage', () => {
  it('renders all primary sections and CTAs pointing to /app', () => {
    renderLanding();

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Your client's words\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /Most projects don't fail because of code\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /From a vague message to a shared understanding\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /Three principles behind every brief\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /Before you build it, make sure you understand it\./i,
      }),
    ).toBeInTheDocument();

    const workspaceLinks = screen.getAllByRole('link', {
      name: /Open Workspace|Turn a request into a brief|Open TraceBrief/i,
    });
    expect(workspaceLinks.length).toBeGreaterThanOrEqual(3);
    for (const link of workspaceLinks) {
      expect(link).toHaveAttribute('href', '/app');
    }
  });

  it('filters the illustrative request transformation classifications', async () => {
    renderLanding();

    expect(screen.getByText('Website for my bakery')).toBeInTheDocument();
    expect(screen.getByText('Modern design')).toBeInTheDocument();
    expect(screen.getByText('Payment method')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Missing' }));
    expect(screen.getByText('Payment method')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText('Website for my bakery')).not.toBeInTheDocument();
      expect(screen.queryByText('Modern design')).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Confirmed' }));
    expect(screen.getByText('Website for my bakery')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText('Payment method')).not.toBeInTheDocument();
    });
  });

  it('toggles the mobile navigation menu', () => {
    renderLanding();

    const menuButton = screen.getByRole('button', {
      name: /Open navigation menu/i,
    });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(menuButton);
    expect(
      screen.getByRole('button', { name: /Close navigation menu/i }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('navigation', { name: /Mobile navigation/i }),
    ).toBeInTheDocument();
  });
});
