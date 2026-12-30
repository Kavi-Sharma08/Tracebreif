import { Link, Route, Routes } from 'react-router-dom';

function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">
        TraceBrief — Phase 0 Placeholder
      </p>
      <h1 className="mt-3 text-4xl font-medium text-ink">{title}</h1>
      <p className="mt-3 text-base text-ink-muted">{description}</p>
      <nav aria-label="Placeholder navigation" className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link className="underline underline-offset-4 hover:text-accent" to="/">
          Landing (/)
        </Link>
        <Link className="underline underline-offset-4 hover:text-accent" to="/app">
          Workspace (/app)
        </Link>
        <Link className="underline underline-offset-4 hover:text-accent" to="/answer">
          Client Answer (/answer)
        </Link>
      </nav>
    </main>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PlaceholderPage
            title="TraceBrief"
            description="Nothing invented. Nothing dropped. Nothing silently assumed."
          />
        }
      />
      <Route
        path="/app"
        element={
          <PlaceholderPage
            title="Workspace"
            description="Main TraceBrief workspace placeholder."
          />
        }
      />
      <Route
        path="/answer"
        element={
          <PlaceholderPage
            title="Client Answer"
            description="Client Answer Link placeholder."
          />
        }
      />
      <Route
        path="*"
        element={
          <PlaceholderPage
            title="Page Not Found"
            description="The requested route does not exist."
          />
        }
      />
    </Routes>
  );
}
