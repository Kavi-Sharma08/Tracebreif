import type { Project } from '../../../types';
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
}

export function AnswerLinkWorkspace({
  project,
  availableQuestions,
  questionSets,
  importedReplies,
  onCreateQuestionSet,
  onApplyApproved,
}: AnswerLinkWorkspaceProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          Client Answer Link
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-normal text-ink sm:text-4xl">
          Share questions &amp; import client answers
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          Send a no-login link with your prioritized questions, then import and
          approve the client&apos;s reply code before any scope changes apply.
        </p>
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
