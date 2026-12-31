import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { maskContacts } from '../../lib/masking';
import type { Project } from '../../types';
import { ReviewWorkspace } from '../review/components/ReviewWorkspace';
import { buildReviewProject } from '../review/lib/buildReviewPoints';
import {
  clearReviewProject,
  loadReviewProject,
  saveReviewProject,
} from '../review/lib/persistence';
import { analyzeClientRequest } from './api';
import { RequestInputPanel } from './RequestInputPanel';
import { validateRequestInput } from './validation';

export function RequestWorkspacePage() {
  const [reviewProject, setReviewProject] = useState<Project | null>(() =>
    loadReviewProject(),
  );
  const [originalRequest, setOriginalRequest] = useState<string>(
    () => loadReviewProject()?.request ?? '',
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const detectedContactsCount = useMemo(() => {
    if (!originalRequest) {
      return 0;
    }
    return maskContacts(originalRequest).maskedCount;
  }, [originalRequest]);

  const handleChange = (nextValue: string) => {
    setOriginalRequest(nextValue);
    if (validationError) {
      setValidationError(null);
    }
    if (apiError) {
      setApiError(null);
    }
  };

  const handleClear = () => {
    abortControllerRef.current?.abort();
    setOriginalRequest('');
    setValidationError(null);
    setApiError(null);
    setReviewProject(null);
    clearReviewProject();
  };

  const handleSubmit = async () => {
    if (isLoading) {
      return;
    }

    const validation = validateRequestInput(originalRequest);
    if (!validation.valid) {
      setValidationError(validation.error);
      setApiError(null);
      return;
    }

    setValidationError(null);
    setApiError(null);
    setIsLoading(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const result = await analyzeClientRequest(originalRequest, controller.signal);

    if (controller.signal.aborted) {
      return;
    }

    setIsLoading(false);

    if (!result.ok) {
      setApiError(result.error);
      return;
    }

    const project = buildReviewProject(
      originalRequest,
      result.projectType,
      result.candidates,
    );
    saveReviewProject(project);
    setReviewProject(project);
  };

  const handleUpdateProject = (nextProject: Project) => {
    setReviewProject(nextProject);
    saveReviewProject(nextProject);
  };

  const handleStartNewRequest = () => {
    clearReviewProject();
    setReviewProject(null);
  };

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <header className="border-b border-border bg-midnight text-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-surface transition-colors hover:text-accent-mint focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-mint"
            >
              <span
                aria-hidden="true"
                className="grid h-6 w-6 place-items-center rounded border border-accent-mint/40 bg-navy font-mono text-[11px] font-medium text-accent-mint"
              >
                TB
              </span>
              <span className="font-display text-lg tracking-tight">
                TraceBrief
              </span>
            </Link>
            <span aria-hidden="true" className="text-white/25">
              /
            </span>
            <span className="font-mono text-xs text-surface/70">
              {reviewProject ? 'Evidence Review' : 'Workspace'}
            </span>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-surface/75 transition-colors hover:text-accent-mint"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to overview
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
        {reviewProject ? (
          <ReviewWorkspace
            project={reviewProject}
            onUpdateProject={handleUpdateProject}
            onStartNewRequest={handleStartNewRequest}
          />
        ) : (
          <div className="mx-auto max-w-4xl">
            <RequestInputPanel
              value={originalRequest}
              onChange={handleChange}
              onClear={handleClear}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              validationError={validationError}
              apiError={apiError}
              detectedContactsCount={detectedContactsCount}
            />
          </div>
        )}
      </main>
    </div>
  );
}
