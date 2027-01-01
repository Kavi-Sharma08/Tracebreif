import { Suspense, lazy, useCallback, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, BookOpen, FileCheck2, FileText, HelpCircle, LayoutDashboard, Link2, Shield } from 'lucide-react';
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
import { ProductGuideModal } from '../guide/ProductGuideModal';
import type { GuideStepId } from '../guide/guideSteps';
import {
  loadGuideOnboarding,
  saveGuideOnboarding,
  type GuideOnboardingState,
} from '../guide/persistence';
import { WelcomeBanner } from '../guide/WelcomeBanner';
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

export type WorkspaceTabParam =
  | 'overview'
  | 'evidence-review'
  | 'project-brief'
  | 'evidence-ledger'
  | 'five-questions'
  | 'client-link';

const TAB_TO_VIEW: Record<WorkspaceTabParam, WorkspaceView> = {
  overview: 'overview',
  'evidence-review': 'review',
  'project-brief': 'brief',
  'evidence-ledger': 'ledger',
  'five-questions': 'questions',
  'client-link': 'answer-link',
};

const VIEW_TO_TAB: Record<WorkspaceView, WorkspaceTabParam> = {
  overview: 'overview',
  review: 'evidence-review',
  brief: 'project-brief',
  ledger: 'evidence-ledger',
  questions: 'five-questions',
  'answer-link': 'client-link',
};

function parseTabParam(raw: string | null): WorkspaceTabParam {
  if (raw && raw in TAB_TO_VIEW) {
    return raw as WorkspaceTabParam;
  }
  return 'overview';
}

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
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTabParam = parseTabParam(searchParams.get('tab'));
  const activeView = TAB_TO_VIEW[activeTabParam];

  const setActiveView = useCallback(
    (nextView: WorkspaceView, replace = false) => {
      const nextTab = VIEW_TO_TAB[nextView];
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('tab', nextTab);
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  const [focusedPointId, setFocusedPointId] = useState<string | null>(null);
  const [reviewFilterOverride, setReviewFilterOverride] = useState<
    'All' | 'Confirmed' | 'Unclear' | 'Missing' | null
  >(null);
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
  const [onboarding, setOnboarding] = useState<GuideOnboardingState>(() =>
    loadGuideOnboarding(),
  );
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideStepId, setGuideStepId] = useState<GuideStepId>('new-scope');
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleOpenGuideStep = (stepId: GuideStepId) => {
    setGuideStepId(stepId);
    setGuideOpen(true);
  };

  const handleStartTour = () => {
    setGuideStepId('new-scope');
    setGuideOpen(true);
  };

  const handleSkipTour = () => {
    saveGuideOnboarding('skipped');
    setOnboarding({ status: 'skipped' });
    setGuideOpen(false);
  };

  const handleFinishTour = () => {
    saveGuideOnboarding('completed');
    setOnboarding({ status: 'completed' });
    setGuideOpen(false);
  };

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

  const effectiveBriefData =
    briefData ??
    (reviewProject && activeView === 'brief'
      ? buildProjectBrief(reviewProject)
      : null);

  const effectiveQuestionsData =
    questionsData ??
    (reviewProject && activeView === 'questions'
      ? generateQuestionsWorkspace(reviewProject)
      : null);

  const confirmedRibbonCount = reviewProject
    ? reviewProject.points.filter(
        (p) => p.status === 'Confirmed' && !p.tags.includes('Excluded'),
      ).length
    : 0;
  const unclearRibbonCount = reviewProject
    ? reviewProject.points.filter(
        (p) => p.status === 'Unclear' && !p.tags.includes('Excluded'),
      ).length
    : 0;
  const missingRibbonCount = reviewProject
    ? reviewProject.points.filter((p) => p.status === 'Missing').length
    : 0;
  const excludedRibbonCount = reviewProject
    ? reviewProject.points.filter((p) => p.tags.includes('Excluded')).length
    : 0;
  const checklistDoneCount = briefData
    ? briefData.checklist.filter((t) => t.completed).length
    : 0;
  const checklistTotalCount = briefData ? briefData.checklist.length : 0;

  return (
    <div
      className={cn(
        'min-h-dvh',
        reviewProject
          ? 'bg-[#F1EEE6] text-[#172338]'
          : 'bg-[#f9f8f4] text-[#0b132b]',
      )}
    >
      <header
        className={cn(
          'tb-no-print',
          reviewProject
            ? 'border-b border-[#1E2E48] bg-[#10192B] text-[#F8F6F0]'
            : 'border-b border-[#cbd5e1] bg-[#0b132b] text-[#f9f8f4]',
        )}
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[#F8F6F0] transition-colors hover:text-[#70D9BA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#70D9BA]"
            >
              <span
                aria-hidden="true"
                className="grid h-6 w-6 place-items-center rounded border border-[#70D9BA]/45 bg-[#17243A] font-mono text-[11px] font-medium text-[#70D9BA]"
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
            {!reviewProject ? (
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#5eead4]">
                NEW SCOPE ANALYSIS · DRAFT
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-display text-base text-[#F8F6F0]">
                  {reviewProject.projectType || 'Project Scope'}
                </span>
                <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-[#70D9BA] sm:inline">
                  ·{' '}
                  {activeView === 'overview'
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
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleStartTour}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-xs text-[#F8F6F0] transition-colors hover:border-[#70D9BA] hover:text-[#70D9BA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70D9BA]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#70D9BA]" aria-hidden="true" />
              <span>Guide</span>
            </button>

            <Link
              to="/"
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-[#9AA8BC] transition-colors hover:text-[#70D9BA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to overview
            </Link>
          </div>
        </div>

        {reviewProject && (
          <nav
            aria-label="Workspace tabs"
            className="border-t border-white/10 bg-[#17243A]"
          >
            <div className="mx-auto flex max-w-[1200px] items-center gap-1 overflow-x-auto px-4 sm:px-6">
              <button
                type="button"
                onClick={() => setActiveView('overview')}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 font-mono text-xs transition-colors',
                  activeView === 'overview'
                    ? 'border-[#70D9BA] text-[#F8F6F0]'
                    : 'border-transparent text-[#9AA8BC] hover:text-[#F8F6F0]',
                )}
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Overview
              </button>
              <button
                type="button"
                onClick={() => {
                  setReviewFilterOverride(null);
                  setActiveView('review');
                }}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 font-mono text-xs transition-colors',
                  activeView === 'review'
                    ? 'border-[#70D9BA] text-[#F8F6F0]'
                    : 'border-transparent text-[#9AA8BC] hover:text-[#F8F6F0]',
                )}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Evidence Review
              </button>
              <button
                type="button"
                onClick={handleOpenBrief}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 font-mono text-xs transition-colors',
                  activeView === 'brief'
                    ? 'border-[#70D9BA] text-[#F8F6F0]'
                    : 'border-transparent text-[#9AA8BC] hover:text-[#F8F6F0]',
                )}
              >
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                Project Brief
              </button>
              <button
                type="button"
                onClick={() => setActiveView('ledger')}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 font-mono text-xs transition-colors',
                  activeView === 'ledger'
                    ? 'border-[#70D9BA] text-[#F8F6F0]'
                    : 'border-transparent text-[#9AA8BC] hover:text-[#F8F6F0]',
                )}
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Evidence Ledger
              </button>
              <button
                type="button"
                onClick={handleOpenQuestions}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 font-mono text-xs transition-colors',
                  activeView === 'questions'
                    ? 'border-[#70D9BA] text-[#F8F6F0]'
                    : 'border-transparent text-[#9AA8BC] hover:text-[#F8F6F0]',
                )}
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Five Questions
              </button>
              <button
                type="button"
                onClick={handleOpenAnswerLink}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 font-mono text-xs transition-colors',
                  activeView === 'answer-link'
                    ? 'border-[#70D9BA] text-[#F8F6F0]'
                    : 'border-transparent text-[#9AA8BC] hover:text-[#F8F6F0]',
                )}
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                Client Link
              </button>
            </div>
          </nav>
        )}
      </header>

      {reviewProject && (
        <div
          aria-label="Global scope status ribbon"
          className="tb-no-print border-b border-[#D8D2C8] bg-[#F8F6F0]"
        >
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 font-mono text-[11px] text-[#647080] sm:px-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <button
                type="button"
                onClick={() => {
                  setReviewFilterOverride('Confirmed');
                  setActiveView('review');
                }}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#172338]"
              >
                <span className="h-2 w-2 rounded-full bg-[#70D9BA]" aria-hidden="true" />
                <span>Confirmed</span>
                <strong className="font-semibold text-[#172338]">
                  {confirmedRibbonCount}
                </strong>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReviewFilterOverride('Unclear');
                  setActiveView('review');
                }}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#172338]"
              >
                <span className="h-2 w-2 rounded-full bg-[#F4C16B]" aria-hidden="true" />
                <span>Unclear</span>
                <strong className="font-semibold text-[#172338]">
                  {unclearRibbonCount}
                </strong>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReviewFilterOverride('Missing');
                  setActiveView('review');
                }}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#172338]"
              >
                <span className="h-2 w-2 rounded-full bg-[#F18D83]" aria-hidden="true" />
                <span>Missing</span>
                <strong className="font-semibold text-[#172338]">
                  {missingRibbonCount}
                </strong>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReviewFilterOverride('All');
                  setActiveView('review');
                }}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#172338]"
              >
                <span className="h-2 w-2 rounded-full bg-[#B7A6ED]" aria-hidden="true" />
                <span>Excluded</span>
                <strong className="font-semibold text-[#172338]">
                  {excludedRibbonCount}
                </strong>
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenBrief}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#172338]"
            >
              <span>Checklist</span>
              <strong className="font-semibold text-[#172338]">
                {briefData ? `${checklistDoneCount}/${checklistTotalCount}` : 'Ready'}
              </strong>
            </button>
          </div>
        </div>
      )}

      <main
        className={cn(
          'mx-auto px-4 py-8 sm:px-6 sm:py-10',
          !reviewProject ? 'max-w-[1200px]' : 'max-w-6xl',
        )}
      >
        {onboarding.status === 'pending' && (
          <WelcomeBanner onStartTour={handleStartTour} onSkip={handleSkipTour} />
        )}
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
            onOpenGuideStep={handleOpenGuideStep}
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
        ) : activeView === 'brief' && effectiveBriefData ? (
          <Suspense fallback={<p className="font-mono text-xs text-ink-subtle">Loading brief…</p>}>
            <ProjectBrief
              project={reviewProject}
              brief={effectiveBriefData}
              onUpdateBrief={handleUpdateBrief}
              onBackToReview={() => setActiveView('review')}
              onOpenGuideStep={handleOpenGuideStep}
            />
          </Suspense>
        ) : activeView === 'ledger' ? (
          <Suspense fallback={<p className="font-mono text-xs text-ink-subtle">Loading ledger…</p>}>
            <EvidenceLedger
              project={reviewProject}
              brief={briefData}
              onInspectInReview={handleInspectInReview}
              onStartNewRequest={handleStartNewRequest}
              onOpenGuideStep={handleOpenGuideStep}
            />
          </Suspense>
        ) : activeView === 'questions' && effectiveQuestionsData ? (
          <Suspense fallback={<p className="font-mono text-xs text-ink-subtle">Loading questions…</p>}>
            <FiveQuestions
              project={reviewProject}
              data={effectiveQuestionsData}
              isOutdated={isQuestionsOutdated(effectiveQuestionsData, reviewProject)}
              onUpdateData={handleUpdateQuestions}
              onRefreshQuestions={handleRefreshQuestions}
              onResetAutomaticRanking={handleResetAutomaticRanking}
              onInspectInReview={handleInspectInReview}
              onOpenGuideStep={handleOpenGuideStep}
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
              onOpenGuideStep={handleOpenGuideStep}
            />
          </Suspense>
        ) : (
          <ReviewWorkspace
            key={`${focusedPointId ?? 'default'}-${reviewFilterOverride ?? 'none'}`}
            project={reviewProject}
            focusedPointId={focusedPointId}
            initialFilter={reviewFilterOverride}
            onUpdateProject={handleUpdateProject}
            onStartNewRequest={handleStartNewRequest}
            onOpenGuideStep={handleOpenGuideStep}
          />
        )}
      </main>

      <ProductGuideModal
        isOpen={guideOpen}
        activeStepId={guideStepId}
        onSelectStep={setGuideStepId}
        onFinish={handleFinishTour}
        onSkip={handleSkipTour}
        onClose={() => setGuideOpen(false)}
      />
    </div>
  );
}
