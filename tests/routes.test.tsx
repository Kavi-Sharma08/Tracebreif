import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/app/routes';

describe('AppRoutes', () => {
  it('renders the landing page at /', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /From vague requests/i,
        },
        { timeout: 15000 },
      ),
    ).toBeInTheDocument();
  }, 20000);

  it('renders the workspace at /app', async () => {
    render(
      <MemoryRouter initialEntries={['/app']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole(
        'heading',
        { name: 'What did the client actually say?' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it('renders the client answer page at /answer', async () => {
    render(
      <MemoryRouter initialEntries={['/answer']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', {
        name: /We couldn't load these questions/i,
      }),
    ).toBeInTheDocument();
  });

  it('renders a not-found placeholder for unknown routes', async () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Page Not Found' }),
    ).toBeInTheDocument();
  });
});
