import { Suspense, lazy } from 'react';
import { Link, Route, Routes } from 'react-router-dom';

const LandingPage = lazy(() =>
  import('../features/landing/LandingPage').then((m) => ({
    default: m.LandingPage,
  })),
);

const RequestWorkspacePage = lazy(() =>
  import('../features/request/RequestWorkspacePage').then((m) => ({
    default: m.RequestWorkspacePage,
  })),
);

const ClientAnswerPage = lazy(() =>
  import('../features/answer-link/components/ClientAnswerPage').then((m) => ({
    default: m.ClientAnswerPage,
  })),
);

function RouteLoadingFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-subtle">
        Loading TraceBrief…
      </p>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">
        TraceBrief — 404
      </p>
      <h1 className="mt-3 font-display text-4xl font-normal text-ink">
        Page Not Found
      </h1>
      <p className="mt-3 text-base text-ink-muted">
        The requested route does not exist.
      </p>
      <nav
        aria-label="Recovery navigation"
        className="mt-8 flex flex-wrap gap-4 text-sm"
      >
        <Link className="underline underline-offset-4 hover:text-accent" to="/">
          Landing (/)
        </Link>
        <Link
          className="underline underline-offset-4 hover:text-accent"
          to="/app"
        >
          Workspace (/app)
        </Link>
      </nav>
    </main>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<RequestWorkspacePage />} />
        <Route path="/answer" element={<ClientAnswerPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
