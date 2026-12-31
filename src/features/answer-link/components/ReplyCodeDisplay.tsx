import { useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy } from 'lucide-react';

interface ReplyCodeDisplayProps {
  replyCode: string;
  onEditAnswers: () => void;
}

export function ReplyCodeDisplay({
  replyCode,
  onEditAnswers,
}: ReplyCodeDisplayProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>(
    'idle',
  );

  const handleCopy = async () => {
    try {
      if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== 'function'
      ) {
        setCopyStatus('error');
        return;
      }
      await navigator.clipboard.writeText(replyCode);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2500);
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <section
      aria-labelledby="reply-code-heading"
      className="rounded-lg border border-teal-700/30 bg-surface-elevated p-6 sm:p-8"
    >
      <div className="flex items-center gap-2 text-accent">
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        <span className="font-mono text-xs uppercase tracking-[0.16em]">
          Reply Code Ready
        </span>
      </div>

      <h2
        id="reply-code-heading"
        className="mt-2 font-display text-2xl font-normal text-ink sm:text-3xl"
      >
        Your answers are packaged
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        Copy this code and send it back to the person who shared the questions
        with you.
      </p>

      <div className="mt-4">
        <label htmlFor="generated-reply-code" className="sr-only">
          Reply code
        </label>
        <textarea
          id="generated-reply-code"
          readOnly
          rows={4}
          value={replyCode}
          className="w-full rounded-md border border-border bg-surface p-3 font-mono text-xs text-ink"
        />
      </div>

      {copyStatus === 'error' && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <span>Unable to access clipboard. Please select and copy the code manually.</span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-md bg-midnight px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-navy"
        >
          {copyStatus === 'copied' ? (
            <>
              <Check className="h-4 w-4 text-accent-mint" aria-hidden="true" />
              Copied reply code
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy reply code
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onEditAnswers}
          className="rounded-md border border-border px-4 py-2.5 text-sm text-ink-muted hover:bg-surface-muted hover:text-ink"
        >
          Edit answers
        </button>
      </div>
    </section>
  );
}
