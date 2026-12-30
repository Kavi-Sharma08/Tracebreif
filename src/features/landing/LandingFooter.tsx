import { Link } from 'react-router-dom';

export function LandingFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-midnight text-surface">
      <div className="mx-auto max-w-6xl px-6 py-14 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid h-7 w-7 place-items-center rounded border border-accent-mint/40 bg-navy font-mono text-xs font-medium text-accent-mint"
              >
                TB
              </span>
              <span className="font-display text-xl text-surface">
                TraceBrief
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-surface/70">
              Turn vague client requests into evidence-backed project briefs.
              Nothing invented. Nothing dropped. Nothing silently assumed.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-surface/75"
          >
            <a className="transition-colors hover:text-accent-mint" href="#product">
              Product
            </a>
            <a
              className="transition-colors hover:text-accent-mint"
              href="#how-it-works"
            >
              How it works
            </a>
            <a
              className="transition-colors hover:text-accent-mint"
              href="#why-tracebrief"
            >
              Why TraceBrief
            </a>
            <Link className="transition-colors hover:text-accent-mint" to="/app">
              Open Workspace
            </Link>
          </nav>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="font-mono text-xs text-surface/50">
            &copy; {currentYear} TraceBrief. Built for clear project scopes.
          </p>
        </div>
      </div>
    </footer>
  );
}
