import type { Project } from '../../../types';
import { ContextualHelpButton } from '../../guide/ContextualHelpButton';
import type { GuideStepId } from '../../guide/guideSteps';
import type { PrioritizedQuestion } from '../../questions/types';
import type {
  ImportedReplyRecord,
  StoredQuestionSetRecord,
} from '../types';
import { ImportClientAnswers } from './ImportClientAnswers';
import { ShareQuestions } from './ShareQuestions';

interface AnswerLinkWorkspaceProps {
  project: Project;
  availableQuestions: PrioritizedQuestion[];
  questionSets: StoredQuestionSetRecord[];
  importedReplies: ImportedReplyRecord[];
  onCreateQuestionSet: (record: StoredQuestionSetRecord) => void;
  onApplyApproved: (
    nextProject: Project,
    record: ImportedReplyRecord,
  ) => void;
  onOpenGuideStep?: (stepId: GuideStepId) => void;
}

export function AnswerLinkWorkspace({
  project,
  availableQuestions,
  questionSets,
  importedReplies,
  onCreateQuestionSet,
  onApplyApproved,
  onOpenGuideStep,
}: AnswerLinkWorkspaceProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#D8D2C8] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0f766e]">
            Share Studio &amp; Reply Reconciliation
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-normal text-[#172338] sm:text-4xl">
            Share questions &amp; import client answers
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#647080]">
            Send a no-login link with your prioritized questions, then import and
            approve the client&apos;s reply code before any scope changes apply.
          </p>
        </div>
        {onOpenGuideStep && (
          <ContextualHelpButton
            stepId="client-link"
            onOpenGuideStep={onOpenGuideStep}
          />
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ShareQuestions
            projectTitle={project.projectType ?? 'Project Clarification'}
            availableQuestions={availableQuestions}
            latestQuestionSet={questionSets[0] ?? null}
            onCreateQuestionSet={onCreateQuestionSet}
          />
        </div>

        <div className="lg:col-span-6">
          <ImportClientAnswers
            project={project}
            questionSets={questionSets}
            importedReplies={importedReplies}
            onApplyApproved={onApplyApproved}
          />
        </div>
      </div>
    </div>
  );
}
