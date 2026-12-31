import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, Send, ShieldCheck } from 'lucide-react';
import { decodeQuestionSetFromHash } from '../lib/questionSetCodec';
import { encodeReplyCode } from '../lib/replyCodeCodec';
import {
  REPLY_CODE_SCHEMA_VERSION,
  type ClientAnswerEntry,
} from '../types';
import { ClientProgressVisual } from './ClientProgressVisual';
import { ClientQuestionCard } from './ClientQuestionCard';
import { ReplyCodeDisplay } from './ReplyCodeDisplay';

export function ClientAnswerPage() {
  const location = useLocation();
  const decoded = useMemo(
    () => decodeQuestionSetFromHash(location.hash),
    [location.hash],
  );

  const [answers, setAnswers] = useState<Record<string, ClientAnswerEntry>>({});
  const [replyCode, setReplyCode] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleAnswerChange = (questionId: string, entry: ClientAnswerEntry) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: entry,
    }));
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decoded.ok) return;

    const normalizedAnswers: Record<string, ClientAnswerEntry> = {};
    for (const q of decoded.payload.questions) {
      const current = answers[q.id];
      if (!current) {
        normalizedAnswers[q.id] = { kind: 'empty', value: '' };
      } else if (current.kind === 'custom' && !current.value.trim()) {
        normalizedAnswers[q.id] = { kind: 'empty', value: '' };
      } else {
        normalizedAnswers[q.id] = current;
      }
    }

    const encoded = encodeReplyCode({
      v: REPLY_CODE_SCHEMA_VERSION,
      setId: decoded.payload.setId,
      answers: normalizedAnswers,
    });

    if (!encoded.ok) {
      setSubmitError(encoded.error);
      return;
    }

    setSubmitError(null);
    setReplyCode(encoded.code);
  };

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <header className="border-b border-border bg-midnight text-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-surface hover:text-accent-mint"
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
          <span className="font-mono text-xs text-surface/70">
            Client Clarification
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
        {!decoded.ok ? (
          <section
            role="alert"
            className="rounded-lg border border-rose-300 bg-surface-elevated p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-rose-800">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <span className="font-mono text-xs uppercase tracking-wider">
                Invalid Answer Link
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-normal text-ink sm:text-3xl">
              We couldn&apos;t load these questions
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {decoded.error}
            </p>
            <p className="mt-4 text-xs text-ink-subtle">
              TraceBrief links store questions directly in the URL fragment —
              ask your developer to send the complete link again.
            </p>
          </section>
        ) : replyCode ? (
          <ReplyCodeDisplay
            replyCode={replyCode}
            onEditAnswers={() => setReplyCode(null)}
          />
        ) : (
          <div className="space-y-6">
            <section className="rounded-lg border border-border bg-surface-elevated p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
                  Project Questions
                </p>
                <span className="font-mono text-xs text-ink-subtle">
                  {
                    decoded.payload.questions.filter((q) => {
                      const ans = answers[q.id];
                      return ans && ans.kind !== 'empty' && ans.value.trim().length > 0;
                    }).length
                  }{' '}
                  / {decoded.payload.questions.length} answered
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-3xl font-normal text-ink sm:text-4xl">
                {decoded.payload.projectTitle}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                {decoded.payload.intro ||
                  'Please answer whichever questions you know right now. If something is still undecided, choose "Not sure yet" or leave it blank.'}
              </p>

              <ClientProgressVisual
                questions={decoded.payload.questions}
                answers={answers}
              />

              <div className="mt-4 flex items-start gap-2 rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs text-ink-muted">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>
                  No account required. Submitting creates a reply code in your
                  browser that you copy and send back to your developer.
                </span>
              </div>
            </section>

            <form onSubmit={handleSubmit} className="space-y-5">
              {decoded.payload.questions.map((question, index) => (
                <ClientQuestionCard
                  key={question.id}
                  index={index}
                  question={question}
                  answer={
                    answers[question.id] ?? { kind: 'empty', value: '' }
                  }
                  onChange={(entry) => handleAnswerChange(question.id, entry)}
                />
              ))}

              {submitError && (
                <div
                  role="alert"
                  className="rounded-md border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
                >
                  {submitError}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent/90"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Generate reply code
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
