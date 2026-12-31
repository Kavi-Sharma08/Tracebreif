import { fireEvent, render, screen } from '@testing-library/react';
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
        name: /From vague requests/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /Most projects don't fail because of code\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /From scattered words to an approved blueprint\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /Five instruments\. One shared truth\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /Good projects begin with clear decisions\./i,
      }),
    ).toBeInTheDocument();

    const workspaceLinks = screen.getAllByRole('link', {
      name: /Open Workspace|Start with a request|Build your first project brief|Open workspace/i,
    });
    expect(workspaceLinks.length).toBeGreaterThanOrEqual(3);
    for (const link of workspaceLinks) {
      expect(link).toHaveAttribute('href', '/app');
    }
  });

  it('switches chapters in the interactive storytelling section', () => {
    renderLanding();

    const chapterThreeTab = screen.getByRole('tab', {
      name: /03 — The Decisions/i,
    });
    fireEvent.click(chapterThreeTab);
    expect(chapterThreeTab).toHaveAttribute('aria-selected', 'true');
  });

  it('toggles the illustrative bakery breakdown inside the hero', () => {
    renderLanding();

    fireEvent.click(
      screen.getByRole('button', { name: /View bakery breakdown/i }),
    );
    expect(screen.getByText('Website for my bakery')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Missing' }));
    expect(screen.getByText('Payment method')).toBeInTheDocument();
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
