import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { ContextualHelpButton } from '../guide/ContextualHelpButton';
import type { GuideStepId } from '../guide/guideSteps';
import {
  analyzeLiveRequest,
  type TopicId,
} from '../request-analysis/liveRules';
import { ScopeIcebergPanel } from './ScopeIcebergPanel';
import { MAX_REQUEST_LENGTH } from './validation';

export const BAKERY_EXAMPLE_REQUEST =
  'Hi! I need a modern website for my bakery. Customers should be able to order cakes online. I’ll send the photos. Need it quickly.';

export const GYM_EXAMPLE_REQUEST =
  'Maybe a simple app for my gym. Members pay by UPI and book classes online. Call me on 98765 43210.';

export type AnalysisPipelineStep =
  | 'idle'
  | 'masked'
  | 'extracted'
  | 'verified';

const PROCESSING_STEPS = [
  { id: 'masked', label: '1. Mask contacts' },
  { id: 'extracted', label: '2. Find quotes' },
  { id: 'verified', label: '3. Verify quotes' },
  { id: 'review', label: '4. Your review' },
] as const;

interface RequestInputPanelProps {
  value: string;
  onChange: (nextValue: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  onContinueManually?: () => void;
  onOpenGuideStep?: (stepId: GuideStepId) => void;
  isLoading: boolean;
  analysisStep?: AnalysisPipelineStep;
  validationError: string | null;
  apiError: string | null;
}

export function RequestInputPanel({
  value,
  onChange,
  onClear,
  onSubmit,
  onContinueManually,
  onOpenGuideStep,
  isLoading,
  analysisStep = 'idle',
  validationError,
  apiError,
}: RequestInputPanelProps) {
  const [selectedTopicIds, setSelectedTopicIds] = useState<TopicId[]>([]);

  const liveAnalysis = useMemo(() => analyzeLiveRequest(value), [value]);

  const charCount = value.length;
  const isEmpty = value.trim().length === 0;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;
  const activeError = validationError ?? apiError;

  const handleTextChange = (nextValue: string) => {
    setSelectedTopicIds([]);
    onChange(nextValue);
  };

  const handleSelectExample = (exampleText: string) => {
    if (isLoading) return;
    setSelectedTopicIds([]);
    onChange(exampleText);
  };

  const handleClearClick = () => {
    if (isLoading) return;
    setSelectedTopicIds([]);
    onClear();
  };

  const handleToggleTopicQuestion = (topicId: TopicId) => {
    const topic = liveAnalysis.topics.find((t) => t.id === topicId);
    if (!topic || topic.status === 'heard') {
      return;
    }
    setSelectedTopicIds((prev) => {
      if (prev.includes(topicId)) {
        return prev.filter((id) => id !== topicId);
      }
      if (prev.length >= 5) {
        return prev;
      }
      return [...prev, topicId];
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading) {
      onSubmit();
    }
  };

  const isStepCompleted = (stepId: (typeof PROCESSING_STEPS)[number]['id']) => {
    if (stepId === 'masked') {
      return (
        analysisStep === 'masked' ||
        analysisStep === 'extracted' ||
        analysisStep === 'verified'
      );
    }
    if (stepId === 'extracted') {
      return analysisStep === 'extracted' || analysisStep === 'verified';
    }
    if (stepId === 'verified') {
      return analysisStep === 'verified';
    }
    return false;
  };

  const submitLabel = isLoading
    ? 'Analyzing…'
    : isEmpty
      ? 'Paste a request to begin'
      : `Analyze request · ${liveAnalysis.openPointsCount} ${
          liveAnalysis.openPointsCount === 1 ? 'point' : 'points'
        } open`;

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        aria-labelledby="request-input-heading"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-[1200px] space-y-6"
      >
        {/* Page introduction */}
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#D8D2C8] pb-4">
          <div className="space-y-2">
            <h1
              id="request-input-heading"
              className="font-display text-3xl font-normal leading-[1.1] tracking-tight text-[#24334A] sm:text-4xl"
            >
              What did the client actually say?
            </h1>
            <p className="text-base leading-relaxed text-[#647080]">
              Paste the message and watch what is still under water.
            </p>
          </div>
          {onOpenGuideStep && (
            <ContextualHelpButton
              stepId="new-scope"
              onOpenGuideStep={onOpenGuideStep}
            />
          )}
        </div>

        {/* Two-column workspace */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: Examples, Composer, Live Markup, Analyze, Steps */}
          <div className="space-y-4 lg:col-span-7">
            {/* Example request controls */}
            <div
              role="group"
              aria-label="Example request presets"
              className="flex flex-wrap items-center gap-2.5"
            >
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleSelectExample(BAKERY_EXAMPLE_REQUEST)}
                className={cn(
                  'inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68] disabled:cursor-not-allowed disabled:opacity-50',
                  value === BAKERY_EXAMPLE_REQUEST
                    ? 'border-[#087A68] bg-[#087A68] text-white'
                    : 'border-[#D8D2C8] bg-[#F7F4EC] text-[#24334A] hover:border-[#087A68]',
                )}
              >
                Bakery
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleSelectExample(GYM_EXAMPLE_REQUEST)}
                className={cn(
                  'inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68] disabled:cursor-not-allowed disabled:opacity-50',
                  value === GYM_EXAMPLE_REQUEST
                    ? 'border-[#087A68] bg-[#087A68] text-white'
                    : 'border-[#D8D2C8] bg-[#F7F4EC] text-[#24334A] hover:border-[#087A68]',
                )}
              >
                Gym
              </button>

              <button
                type="button"
                disabled={isLoading || value.length === 0}
                onClick={handleClearClick}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#D8D2C8] bg-[#F7F4EC] px-4 py-2 text-sm font-medium text-[#647080] transition-colors hover:border-[#24334A] hover:text-[#24334A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear
              </button>
            </div>

            {/* Request composer */}
            <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
              <div
                className={cn(
                  'border bg-[#F7F4EC] p-4 transition-colors sm:p-5',
                  isOverLimit || validationError
                    ? 'border-rose-500'
                    : 'border-[#087A68]/60',
                )}
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="client-request-textarea"
                    className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#087A68]"
                  >
                    CLIENT REQUEST ·{' '}
                    <span
                      className={cn(
                        isOverLimit ? 'font-semibold text-rose-600' : '',
                      )}
                    >
                      {charCount.toLocaleString()} /{' '}
                      {MAX_REQUEST_LENGTH.toLocaleString()}
                    </span>
                  </label>

                  {liveAnalysis.detectedContactsCount > 0 && (
                    <span className="font-mono text-[11px] text-[#647080]">
                      {liveAnalysis.detectedContactsCount}{' '}
                      {liveAnalysis.detectedContactsCount === 1
                        ? 'contact'
                        : 'contacts'}{' '}
                      masked on send
                    </span>
                  )}
                </div>

                <textarea
                  id="client-request-textarea"
                  name="clientRequest"
                  aria-label="Client's original message"
                  rows={6}
                  value={value}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder={BAKERY_EXAMPLE_REQUEST}
                  disabled={isLoading}
                  aria-invalid={Boolean(activeError)}
                  aria-describedby="request-privacy-notice request-error-message"
                  className="w-full resize-y border border-[#D8D2C8] bg-[#FFFDF8] px-3.5 py-3 text-base leading-relaxed text-[#24334A] placeholder:text-[#647080]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68] disabled:cursor-not-allowed disabled:opacity-65"
                />
              </div>

              {/* LIVE MARKUP card */}
              <div className="border border-[#D8D2C8] bg-[#EEEBE2]/55 p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D2C8] pb-2.5">
                  <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#24334A]">
                    LIVE MARKUP
                  </span>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#647080]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 border border-[#087A68] bg-[#DDF2E9]" />
                      Heard
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 border border-[#b45309] bg-[#F8EBCB]" />
                      Vague
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 border border-[#647080] bg-[#EEEBE2]" />
                      Contacts
                    </span>
                  </div>
                </div>

                {isEmpty ? (
                  <p className="text-sm italic text-[#647080]">
                    Type or paste a client request above to see live keyword
                    highlights and masked contact tokens.
                  </p>
                ) : (
                  <p
                    data-testid="live-markup-preview"
                    className="whitespace-pre-wrap text-sm leading-7 text-[#24334A] sm:text-base"
                  >
                    {liveAnalysis.segments.map((seg, idx) => {
                      if (seg.kind === 'heard') {
                        return (
                          <mark
                            key={idx}
                            className="bg-[#DDF2E9] px-1 py-0.5 text-[#24334A] underline decoration-[#087A68] decoration-2 underline-offset-4"
                          >
                            {seg.text}
                          </mark>
                        );
                      }
                      if (seg.kind === 'vague') {
                        return (
                          <mark
                            key={idx}
                            className="bg-[#F8EBCB] px-1 py-0.5 text-[#24334A] underline decoration-[#b45309] decoration-2 underline-offset-4"
                          >
                            {seg.text}
                          </mark>
                        );
                      }
                      if (seg.kind === 'contact') {
                        return (
                          <span
                            key={idx}
                            className="bg-[#EEEBE2] px-1.5 py-0.5 font-mono text-[0.85em] text-[#24334A]"
                          >
                            {seg.text}
                          </span>
                        );
                      }
                      return <span key={idx}>{seg.text}</span>;
                    })}
                  </p>
                )}
              </div>

              {/* Error banner */}
              {activeError && (
                <div
                  id="request-error-message"
                  role="alert"
                  className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-rose-700"
                      aria-hidden="true"
                    />
                    <span>{activeError}</span>
                  </div>
                  {apiError && !isLoading && (
                    <div className="flex shrink-0 items-center gap-3">
                      {onContinueManually && !isEmpty && (
                        <button
                          type="button"
                          onClick={onContinueManually}
                          className="min-h-[36px] font-mono text-xs font-medium text-rose-900 underline underline-offset-4 hover:text-rose-950"
                        >
                          Continue manually
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onSubmit}
                        className="min-h-[36px] font-mono text-xs font-medium text-rose-800 underline underline-offset-4 hover:text-rose-950"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Primary Analyze CTA */}
              <button
                type="submit"
                disabled={isLoading || isEmpty}
                aria-busy={isLoading}
                className="group flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#087A68] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#066354] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24334A] disabled:cursor-not-allowed disabled:bg-[#D8D2C8] disabled:text-[#647080]"
              >
                {isLoading ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin text-[#5eead4]"
                      aria-hidden="true"
                    />
                    <span>{submitLabel}</span>
                  </>
                ) : (
                  <>
                    <span>{submitLabel}</span>
                    {!isEmpty && (
                      <ArrowRight
                        className="h-4 w-4 text-[#5eead4] transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </button>

              {/* Processing steps */}
              <ol
                aria-label="Analysis pipeline steps"
                aria-live="polite"
                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {PROCESSING_STEPS.map((step) => {
                  const done = isStepCompleted(step.id);
                  const active =
                    isLoading &&
                    ((step.id === 'extracted' && analysisStep === 'masked') ||
                      (step.id === 'verified' && analysisStep === 'extracted'));
                  return (
                    <li
                      key={step.id}
                      className={cn(
                        'flex items-center gap-1.5 rounded-md border px-2.5 py-2 font-mono text-[11px] transition-colors',
                        done
                          ? 'border-[#0f766e] bg-[#ccfbf1]/50 text-[#0b132b]'
                          : active
                            ? 'border-[#0f766e]/60 bg-white text-[#0f766e]'
                            : 'border-[#cbd5e1] bg-white/60 text-[#475569]',
                      )}
                    >
                      <CheckCircle2
                        className={cn(
                          'h-3.5 w-3.5 shrink-0',
                          done
                            ? 'text-[#0f766e]'
                            : active
                              ? 'text-[#0f766e]/70'
                              : 'text-slate-300',
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate">{step.label}</span>
                    </li>
                  );
                })}
              </ol>
            </form>
          </div>

          {/* RIGHT COLUMN: Interactive Scope Iceberg */}
          <div className="lg:col-span-5">
            <ScopeIcebergPanel
              topics={liveAnalysis.topics}
              aboveWaterCount={liveAnalysis.aboveWaterCount}
              selectedTopicIds={selectedTopicIds}
              onToggleTopicQuestion={handleToggleTopicQuestion}
            />
          </div>
        </div>

        {/* Privacy notice */}
        <p
          id="request-privacy-notice"
          className="border-t border-[#cbd5e1] pt-4 text-xs leading-relaxed text-[#475569]"
        >
          Live hints are keyword rules running in your browser. Nothing is
          confirmed until the quote is checked and you approve it.
        </p>
      </motion.section>
    </MotionConfig>
  );
}
