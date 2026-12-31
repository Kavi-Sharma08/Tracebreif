import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileCheck2, FileText, HelpCircle, Shield } from 'lucide-react';
import { maskContacts } from '../../lib/masking';
import { cn } from '../../lib/utils';
import type { Project } from '../../types';
import { ProjectBrief } from '../brief/components/ProjectBrief';
import {
  buildProjectBrief,
  isBriefOutdated,
  regenerateProjectBrief,
} from '../brief/lib/buildProjectBrief';
import {
  clearProjectBrief,
  loadProjectBrief,
  saveProjectBrief,
} from '../brief/lib/persistence';
import type { ProjectBriefData } from '../brief/types';
import { EvidenceLedger } from '../evidence-ledger/components/EvidenceLedger';
import { FiveQuestions } from '../questions/components/FiveQuestions';
import {
  clearQuestionsWorkspace,
  loadQuestionsWorkspace,
  saveQuestionsWorkspace,
} from '../questions/lib/persistence';
import {
  generateQuestionsWorkspace,
  isQuestionsOutdated,
  regenerateQuestionsWorkspace,
  sortQuestions,
} from '../questions/lib/prioritizeQuestions';
import type { QuestionsWorkspaceData } from '../questions/types';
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

type WorkspaceView = 'review' | 'brief' | 'ledger' | 'questions';

export function RequestWorkspacePage() {
  const [reviewProject, setReviewProject] = useState<Project | null>(() =>
    loadReviewProject(),
  );
  const [briefData, setBriefData] = useState<ProjectBriefData | null>(() =>
    loadProjectBrief(),
  );
  const [questionsData, setQuestionsData] =
    useState<QuestionsWorkspaceData | null>(() => loadQuestionsWorkspace());
  const [activeView, setActiveView] = useState<WorkspaceView>('review');
  const [focusedPointId, setFocusedPointId] = useState<string | null>(null);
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
    setBriefData(null);
    setQuestionsData(null);
    setActiveView('review');
    clearReviewProject();
    clearProjectBrief();
    clearQuestionsWorkspace();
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
    clearProjectBrief();
    clearQuestionsWorkspace();
    setBriefData(null);
    setQuestionsData(null);
    setReviewProject(project);
    setActiveView('review');
  };

  const handleUpdateProject = (nextProject: Project) => {
    setReviewProject(nextProject);
    saveReviewProject(nextProject);
  };

  const handleStartNewRequest = () => {
    clearReviewProject();
    clearProjectBrief();
    clearQuestionsWorkspace();
    setReviewProject(null);
    setBriefData(null);
    setQuestionsData(null);
    setActiveView('review');
  };

  const handleOpenBrief = () => {
    if (!reviewProject) return;
    if (!briefData) {
      const generated = buildProjectBrief(reviewProject);
      saveProjectBrief(generated);
      setBriefData(generated);
    }
    setActiveView('brief');
  };

  const handleUpdateBrief = (nextBrief: ProjectBriefData) => {
    setBriefData(nextBrief);
    saveProjectBrief(nextBrief);
  };

  const handleRegenerateBrief = () => {
    if (!reviewProject) return;
    const nextBrief = briefData
      ? regenerateProjectBrief(briefData, reviewProject)
      : buildProjectBrief(reviewProject);
    saveProjectBrief(nextBrief);
    setBriefData(nextBrief);
  };

  const handleInspectInReview = (pointId: string) => {
    setFocusedPointId(pointId);
    setActiveView('review');
  };

  const handleOpenQuestions = () => {
    if (!reviewProject) return;
    if (!questionsData) {
      const generated = generateQuestionsWorkspace(reviewProject);
      saveQuestionsWorkspace(generated);
      setQuestionsData(generated);
    }
    setActiveView('questions');
  };

  const handleUpdateQuestions = (nextData: QuestionsWorkspaceData) => {
    setQuestionsData(nextData);
    saveQuestionsWorkspace(nextData);
  };

  const handleRefreshQuestions = () => {
    if (!reviewProject) return;
    const next = questionsData
      ? regenerateQuestionsWorkspace(questionsData, reviewProject)
      : generateQuestionsWorkspace(reviewProject);
    saveQuestionsWorkspace(next);
    setQuestionsData(next);
  };

  const handleResetAutomaticRanking = () => {
    if (!questionsData) return;
    const reset: QuestionsWorkspaceData = {
      ...questionsData,
      hasManualOrder: false,
      questions: sortQuestions(
        questionsData.questions.map((q) => ({ ...q, manualOrder: undefined })),
        false,
      ),
      updatedAt: new Date().toISOString(),
    };
    saveQuestionsWorkspace(reset);
    setQuestionsData(reset);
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
              {!reviewProject
                ? 'Workspace'
                : activeView === 'brief'
                  ? 'Project Brief'
                  : activeView === 'ledger'
                    ? 'Evidence Ledger'
                    : activeView === 'questions'
                      ? 'Five Questions'
                      : 'Evidence Review'}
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

        {reviewProject && (
          <div className="border-t border-white/10 bg-navy/80">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-6 py-2">
              <button
                type="button"
                onClick={() => setActiveView('review')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs transition-colors',
                  activeView === 'review'
                    ? 'bg-accent text-white'
                    : 'text-surface/75 hover:bg-white/10 hover:text-surface',
                )}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Evidence Review
              </button>
              <button
                type="button"
                onClick={handleOpenBrief}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs transition-colors',
                  activeView === 'brief'
                    ? 'bg-accent text-white'
                    : 'text-surface/75 hover:bg-white/10 hover:text-surface',
                )}
              >
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                Project Brief
              </button>
              <button
                type="button"
                onClick={() => setActiveView('ledger')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs transition-colors',
                  activeView === 'ledger'
                    ? 'bg-accent text-white'
                    : 'text-surface/75 hover:bg-white/10 hover:text-surface',
                )}
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Evidence Ledger
              </button>
              <button
                type="button"
                onClick={handleOpenQuestions}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs transition-colors',
                  activeView === 'questions'
                    ? 'bg-accent text-white'
                    : 'text-surface/75 hover:bg-white/10 hover:text-surface',
                )}
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Five Questions
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
        {!reviewProject ? (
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
        ) : activeView === 'brief' && briefData ? (
          <ProjectBrief
            project={reviewProject}
            brief={briefData}
            isOutdated={isBriefOutdated(briefData, reviewProject)}
            onUpdateBrief={handleUpdateBrief}
            onRegenerateBrief={handleRegenerateBrief}
            onBackToReview={() => setActiveView('review')}
          />
        ) : activeView === 'ledger' ? (
          <EvidenceLedger
            project={reviewProject}
            brief={briefData}
            onInspectInReview={handleInspectInReview}
            onStartNewRequest={handleStartNewRequest}
          />
        ) : activeView === 'questions' && questionsData ? (
          <FiveQuestions
            project={reviewProject}
            data={questionsData}
            isOutdated={isQuestionsOutdated(questionsData, reviewProject)}
            onUpdateData={handleUpdateQuestions}
            onRefreshQuestions={handleRefreshQuestions}
            onResetAutomaticRanking={handleResetAutomaticRanking}
            onInspectInReview={handleInspectInReview}
          />
        ) : (
          <ReviewWorkspace
            key={focusedPointId ?? 'default'}
            project={reviewProject}
            focusedPointId={focusedPointId}
            onUpdateProject={handleUpdateProject}
            onStartNewRequest={handleStartNewRequest}
          />
        )}
      </main>
    </div>
  );
}
