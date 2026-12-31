import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/app/routes';

describe('AppRoutes', () => {
  it('renders the landing page at /', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Your client's words\./i,
      }),
    ).toBeInTheDocument();
  });

  it('renders the workspace at /app', () => {
    render(
      <MemoryRouter initialEntries={['/app']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: "Start with the client's words." }),
    ).toBeInTheDocument();
  });

  it('renders the client answer page at /answer', () => {
    render(
      <MemoryRouter initialEntries={['/answer']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', {
        name: /We couldn't load these questions/i,
      }),
    ).toBeInTheDocument();
  });

  it('renders a not-found placeholder for unknown routes', () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();
  });
});
