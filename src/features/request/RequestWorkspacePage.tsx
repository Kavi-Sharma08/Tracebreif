import { Suspense, lazy, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, FileCheck2, FileText, HelpCircle, LayoutDashboard, Link2, Shield } from 'lucide-react';
import { maskContacts } from '../../lib/masking';
import { cn } from '../../lib/utils';
import type { Project } from '../../types';
import {
  clearAnswerLinkState,
  loadAnswerLinkState,
  saveAnswerLinkState,
  type AnswerLinkStorageState,
} from '../answer-link/lib/persistence';
import type {
  ImportedReplyRecord,
  StoredQuestionSetRecord,
} from '../answer-link/types';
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
import { readStorage, writeStorage } from '../../lib/storage';
import { analyzeClientRequest } from './api';
import {
  BAKERY_EXAMPLE_REQUEST,
  RequestInputPanel,
  type AnalysisPipelineStep,
} from './RequestInputPanel';
import { validateRequestInput } from './validation';

const DRAFT_STORAGE_KEY = 'tracebrief.request.draft.v1';

function loadRequestDraft(): string | null {
  const raw = readStorage<unknown>(DRAFT_STORAGE_KEY, null);
  return typeof raw === 'string' ? raw : null;
}

function saveRequestDraft(draft: string): void {
  writeStorage(DRAFT_STORAGE_KEY, draft);
}

const ProjectBrief = lazy(() =>
  import('../brief/components/ProjectBrief').then((m) => ({
    default: m.ProjectBrief,
  })),
);

const EvidenceLedger = lazy(() =>
  import('../evidence-ledger/components/EvidenceLedger').then((m) => ({
    default: m.EvidenceLedger,
  })),
);

const FiveQuestions = lazy(() =>
  import('../questions/components/FiveQuestions').then((m) => ({
    default: m.FiveQuestions,
  })),
);

const AnswerLinkWorkspace = lazy(() =>
  import('../answer-link/components/AnswerLinkWorkspace').then((m) => ({
    default: m.AnswerLinkWorkspace,
  })),
);

const WorkspaceOverview = lazy(() =>
  import('./WorkspaceOverview').then((m) => ({
    default: m.WorkspaceOverview,
  })),
);

type WorkspaceView =
  | 'overview'
  | 'review'
  | 'brief'
  | 'ledger'
  | 'questions'
  | 'answer-link';

export function RequestWorkspacePage() {
  const [reviewProject, setReviewProject] = useState<Project | null>(() =>
    loadReviewProject(),
  );
  const [briefData, setBriefData] = useState<ProjectBriefData | null>(() => {
    const project = loadReviewProject();
    const storedBrief = loadProjectBrief();
    if (project && storedBrief && isBriefOutdated(storedBrief, project)) {
      const synced = regenerateProjectBrief(storedBrief, project);
      saveProjectBrief(synced);
      return synced;
    }
    return storedBrief;
  });
  const [questionsData, setQuestionsData] =
    useState<QuestionsWorkspaceData | null>(() => loadQuestionsWorkspace());
  const [answerLinkState, setAnswerLinkState] =
    useState<AnswerLinkStorageState>(() => loadAnswerLinkState());
  const [activeView, setActiveView] = useState<WorkspaceView>('review');
  const [focusedPointId, setFocusedPointId] = useState<string | null>(null);
  const [originalRequest, setOriginalRequest] = useState<string>(
    () =>
      loadReviewProject()?.request ??
      loadRequestDraft() ??
      BAKERY_EXAMPLE_REQUEST,
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisStep, setAnalysisStep] =
    useState<AnalysisPipelineStep>('idle');
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleChange = (nextValue: string) => {
    setOriginalRequest(nextValue);
    saveRequestDraft(nextValue);
    if (validationError) {
      setValidationError(null);
    }
    if (apiError) {
      setApiError(null);
    }
    if (analysisStep !== 'idle') {
      setAnalysisStep('idle');
    }
  };

  const handleClear = () => {
    abortControllerRef.current?.abort();
    setOriginalRequest('');
    saveRequestDraft('');
    setValidationError(null);
    setApiError(null);
    setAnalysisStep('idle');
    setReviewProject(null);
    setBriefData(null);
    setQuestionsData(null);
    setAnswerLinkState({ questionSets: [], importedReplies: [] });
    setActiveView('review');
    clearReviewProject();
    clearProjectBrief();
    clearQuestionsWorkspace();
    clearAnswerLinkState();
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
    maskContacts(originalRequest);
    setAnalysisStep('masked');

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const result = await analyzeClientRequest(originalRequest, controller.signal);

    if (controller.signal.aborted) {
      return;
    }

    if (!result.ok) {
      setIsLoading(false);
      setAnalysisStep('idle');
      setApiError(result.error);
      return;
    }

    setAnalysisStep('extracted');

    const persistSafe = (ok: boolean) => {
      if (!ok) {
        setStorageWarning(
          'Unable to save changes to browser storage. Your work remains active in memory for this session.',
        );
      } else if (storageWarning) {
        setStorageWarning(null);
      }
    };

    const project = buildReviewProject(
      originalRequest,
      result.projectType,
      result.candidates,
    );
    setAnalysisStep('verified');
    setIsLoading(false);
    persistSafe(saveReviewProject(project));
    clearProjectBrief();
    clearQuestionsWorkspace();
    clearAnswerLinkState();
    setBriefData(null);
    setQuestionsData(null);
    setAnswerLinkState({ questionSets: [], importedReplies: [] });
    setReviewProject(project);
    setActiveView('review');
  };

  const handleUpdateProject = (nextProject: Project) => {
    setReviewProject(nextProject);
    if (!saveReviewProject(nextProject)) {
      setStorageWarning(
        'Unable to save changes to browser storage. Your work remains active in memory for this session.',
      );
    }
    if (briefData) {
      const syncedBrief = regenerateProjectBrief(briefData, nextProject);
      setBriefData(syncedBrief);
      saveProjectBrief(syncedBrief);
    }
  };

  const handleContinueManually = () => {
    const validation = validateRequestInput(originalRequest);
    if (!validation.valid) {
      setValidationError(validation.error);
      return;
    }
    const manualProject = buildReviewProject(
      originalRequest,
      'Manual Project Review',
      [],
    );
    if (!saveReviewProject(manualProject)) {
      setStorageWarning(
        'Unable to save changes to browser storage. Your work remains active in memory for this session.',
      );
    }
    setApiError(null);
    setReviewProject(manualProject);
    setActiveView('review');
  };

  const handleStartNewRequest = () => {
    clearReviewProject();
    clearProjectBrief();
    clearQuestionsWorkspace();
    clearAnswerLinkState();
    setReviewProject(null);
    setBriefData(null);
    setQuestionsData(null);
    setAnswerLinkState({ questionSets: [], importedReplies: [] });
    setActiveView('review');
  };

  const handleOpenBrief = () => {
    if (!reviewProject) return;
    if (!briefData) {
      const generated = buildProjectBrief(reviewProject);
      saveProjectBrief(generated);
      setBriefData(generated);
    } else if (isBriefOutdated(briefData, reviewProject)) {
      const synced = regenerateProjectBrief(briefData, reviewProject);
      saveProjectBrief(synced);
      setBriefData(synced);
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

  const handleOpenAnswerLink = () => {
    if (!reviewProject) return;
    if (!questionsData) {
      const generated = generateQuestionsWorkspace(reviewProject);
      saveQuestionsWorkspace(generated);
      setQuestionsData(generated);
    }
    setActiveView('answer-link');
  };

  const handleCreateQuestionSet = (record: StoredQuestionSetRecord) => {
    const nextState: AnswerLinkStorageState = {
      ...answerLinkState,
      questionSets: [record, ...answerLinkState.questionSets],
    };
    setAnswerLinkState(nextState);
    saveAnswerLinkState(nextState);
  };

  const handleApplyApprovedClientAnswers = (
    nextProject: Project,
    record: ImportedReplyRecord,
  ) => {
    setReviewProject(nextProject);
    saveReviewProject(nextProject);

    if (briefData) {
      const syncedBrief = regenerateProjectBrief(briefData, nextProject);
      setBriefData(syncedBrief);
      saveProjectBrief(syncedBrief);
    }

    if (questionsData) {
      const syncedQuestions = regenerateQuestionsWorkspace(
        questionsData,
        nextProject,
      );
      setQuestionsData(syncedQuestions);
      saveQuestionsWorkspace(syncedQuestions);
    }

    const nextLinkState: AnswerLinkStorageState = {
      ...answerLinkState,
      importedReplies: [record, ...answerLinkState.importedReplies],
    };
    setAnswerLinkState(nextLinkState);
    saveAnswerLinkState(nextLinkState);
  };

  return (
    <div className="min-h-dvh bg-[#f9f8f4] text-[#0b132b]">
      <header className="border-b border-[#cbd5e1] bg-[#0b132b] text-[#f9f8f4]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-surface transition-colors hover:text-[#5eead4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5eead4]"
            >
              <span
                aria-hidden="true"
                className="grid h-6 w-6 place-items-center rounded border border-[#5eead4]/40 bg-navy font-mono text-[11px] font-medium text-[#5eead4]"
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
            <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#5eead4]">
              {!reviewProject
                ? 'NEW SCOPE ANALYSIS · DRAFT'
                : activeView === 'overview'
                  ? 'Overview'
                  : activeView === 'brief'
                    ? 'Project Brief'
                    : activeView === 'ledger'
                      ? 'Evidence Ledger'
                      : activeView === 'questions'
                        ? 'Five Questions'
                        : activeView === 'answer-link'
                          ? 'Client Link'
                          : 'Evidence Review'}
            </span>
          </div>

          <Link
            to="/"
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-surface/80 transition-colors hover:text-[#5eead4]"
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
                onClick={() => setActiveView('overview')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs transition-colors',
                  activeView === 'overview'
                    ? 'bg-accent text-white'
                    : 'text-surface/75 hover:bg-white/10 hover:text-surface',
                )}
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Overview
              </button>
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
              <button
                type="button"
                onClick={handleOpenAnswerLink}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs transition-colors',
                  activeView === 'answer-link'
                    ? 'bg-accent text-white'
                    : 'text-surface/75 hover:bg-white/10 hover:text-surface',
                )}
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                Client Link
              </button>
            </div>
          </div>
        )}
      </header>

      <main
        className={cn(
          'mx-auto px-4 py-8 sm:px-6 sm:py-10',
          !reviewProject ? 'max-w-[1200px]' : 'max-w-6xl',
        )}
      >
        {storageWarning && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{storageWarning}</span>
            </div>
            <button
              type="button"
              onClick={() => setStorageWarning(null)}
              className="font-mono text-xs underline underline-offset-4"
            >
              Dismiss
            </button>
          </div>
        )}
        {!reviewProject ? (
          <RequestInputPanel
            value={originalRequest}
            onChange={handleChange}
            onClear={handleClear}
            onSubmit={handleSubmit}
            onContinueManually={handleContinueManually}
            isLoading={isLoading}
            analysisStep={analysisStep}
            validationError={validationError}
            apiError={apiError}
          />
        ) : activeView === 'overview' ? (
          <Suspense fallback={<p className="font-mono text-xs text-ink-subtle">Loading overview…</p>}>
            <WorkspaceOverview
              project={reviewProject}
              onNavigate={(view) => {
                if (view === 'brief') handleOpenBrief();
                else if (view === 'questions') handleOpenQuestions();
                else if (view === 'answer-link') handleOpenAnswerLink();
                else setActiveView(view);
              }}
              onInspectInReview={handleInspectInReview}
            />
          </Suspense>
        ) : activeView === 'brief' && briefData ? (
          <Suspense fallback={<p className="font-mono text-xs text-ink-subtle">Loading brief…</p>}>
            <ProjectBrief
              project={reviewProject}
              brief={briefData}
              isOutdated={isBriefOutdated(briefData, reviewProject)}
              onUpdateBrief={handleUpdateBrief}
              onRegenerateBrief={handleRegenerateBrief}
              onBackToReview={() => setActiveView('review')}
            />
          </Suspense>
        ) : activeView === 'ledger' ? (
          <Suspense fallback={<p className="font-mono text-xs text-ink-subtle">Loading ledger…</p>}>
            <EvidenceLedger
              project={reviewProject}
              brief={briefData}
              onInspectInReview={handleInspectInReview}
              onStartNewRequest={handleStartNewRequest}
            />
          </Suspense>
        ) : activeView === 'questions' && questionsData ? (
          <Suspense fallback={<p className="font-mono text-xs text-ink-subtle">Loading questions…</p>}>
            <FiveQuestions
              project={reviewProject}
              data={questionsData}
              isOutdated={isQuestionsOutdated(questionsData, reviewProject)}
              onUpdateData={handleUpdateQuestions}
              onRefreshQuestions={handleRefreshQuestions}
              onResetAutomaticRanking={handleResetAutomaticRanking}
              onInspectInReview={handleInspectInReview}
            />
          </Suspense>
        ) : activeView === 'answer-link' ? (
          <Suspense fallback={<p className="font-mono text-xs text-ink-subtle">Loading client link…</p>}>
            <AnswerLinkWorkspace
              project={reviewProject}
              availableQuestions={
                questionsData?.questions ??
                generateQuestionsWorkspace(reviewProject).questions
              }
              questionSets={answerLinkState.questionSets}
              importedReplies={answerLinkState.importedReplies}
              onCreateQuestionSet={handleCreateQuestionSet}
              onApplyApproved={handleApplyApprovedClientAnswers}
            />
          </Suspense>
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
