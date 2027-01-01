import { Check, Plus, X } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { cn } from '../../lib/utils';
import type { TopicId, TopicMatch } from '../request-analysis/liveRules';

const MAX_QUESTION_TRAY = 5;

interface ScopeIcebergPanelProps {
  topics: TopicMatch[];
  aboveWaterCount: number;
  selectedTopicIds: TopicId[];
  onToggleTopicQuestion: (topicId: TopicId) => void;
}

export function ScopeIcebergPanel({
  topics,
  aboveWaterCount,
  selectedTopicIds,
  onToggleTopicQuestion,
}: ScopeIcebergPanelProps) {
  const aboveWaterTopics = topics.filter((t) => t.status !== 'missing');
  const hiddenTopics = topics.filter((t) => t.status === 'missing');
  const trayFull = selectedTopicIds.length >= MAX_QUESTION_TRAY;
  const openCount = topics.filter((t) => t.status !== 'heard').length;

  const selectedQuestions = selectedTopicIds
    .map((id) => topics.find((t) => t.id === id))
    .filter((t): t is TopicMatch => Boolean(t));

  return (
    <MotionConfig reducedMotion="user">
      <aside
        aria-label="Scope Horizon preview"
        className="flex flex-col border border-[#D8D2C8] bg-[#F7F4EC] p-5 text-[#24334A] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#D8D2C8] pb-3">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#087A68]">
            Scope Horizon
          </span>
          <span className="font-mono text-[11px] text-[#647080]">
            {aboveWaterCount} mentioned · {openCount} open
          </span>
        </div>

        {/* A. Above the Horizon — In the Message */}
        <div>
          <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#24334A]">
            ABOVE WATER · {aboveWaterCount} of {topics.length} mentioned
          </h2>

          {aboveWaterTopics.length === 0 ? (
            <p className="mt-3 border border-dashed border-[#D8D2C8] bg-[#EEEBE2]/60 px-3.5 py-3 text-xs text-[#647080]">
              No scope topics detected yet. Paste a client request to see what
              is explicitly mentioned or vague.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {aboveWaterTopics.map((topic, index) => {
                const isHeard = topic.status === 'heard';
                const isSelected = selectedTopicIds.includes(topic.id);
                const canAdd = !isHeard && (isSelected || !trayFull);

                return isHeard ? (
                  <motion.div
                    key={topic.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.04 }}
                    className="flex min-h-[44px] items-center justify-between gap-2 border border-[#087A68]/35 bg-[#DDF2E9] px-3 py-2 text-[#24334A]"
                  >
                    <span className="text-sm font-medium">{topic.label}</span>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#087A68]">
                      Heard
                    </span>
                  </motion.div>
                ) : (
                  <motion.button
                    key={topic.id}
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.04 }}
                    onClick={() => onToggleTopicQuestion(topic.id)}
                    disabled={!canAdd}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex min-h-[44px] w-full items-center justify-between gap-2 border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68] disabled:cursor-not-allowed disabled:opacity-50',
                      isSelected
                        ? 'border-[#087A68] bg-[#DDF2E9] text-[#24334A]'
                        : 'border-[#b45309]/40 bg-[#F8EBCB] text-[#24334A] hover:border-[#b45309]',
                    )}
                  >
                    <span className="text-sm font-medium">{topic.label}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#92400e]">
                      {isSelected ? (
                        <Check className="h-3 w-3 text-[#087A68]" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      )}
                      Vague
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* B. The Horizon */}
        <div
          aria-hidden="true"
          className="relative my-5 flex items-center gap-3"
        >
          <div className="h-px flex-1 bg-[#D8D2C8]" />
          <span className="border border-[#D8D2C8] bg-[#EEEBE2] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#087A68]">
            Horizon
          </span>
          <div className="h-px flex-1 bg-[#D8D2C8]" />
        </div>

        {/* C. Below the Horizon — Still Hidden */}
        <div>
          <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#647080]">
            STILL HIDDEN · tap to ask the client
          </h2>

          {hiddenTopics.length === 0 ? (
            <p className="mt-3 border border-dashed border-[#D8D2C8] bg-[#EEEBE2]/60 px-3.5 py-3 text-xs text-[#647080]">
              All 7 topics were mentioned above the horizon. Review vague items
              or run Gemini analysis to verify exact quotes.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {hiddenTopics.map((topic) => {
                const isSelected = selectedTopicIds.includes(topic.id);
                const disabled = !isSelected && trayFull;

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onToggleTopicQuestion(topic.id)}
                    disabled={disabled}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex min-h-[44px] w-full items-center justify-between gap-2 border border-dashed px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68] disabled:cursor-not-allowed disabled:opacity-45',
                      isSelected
                        ? 'border-solid border-[#087A68] bg-[#DDF2E9] text-[#24334A]'
                        : 'border-[#D8D2C8] bg-[#FBE5E1]/55 text-[#24334A] hover:border-[#be123c]/50 hover:bg-[#FBE5E1]',
                    )}
                  >
                    <span className="text-sm font-medium">{topic.label}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#647080]">
                      {isSelected ? (
                        <>
                          <Check className="h-3 w-3 text-[#087A68]" aria-hidden="true" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3 text-[#be123c]" aria-hidden="true" />
                          Missing
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Question Tray */}
        <div className="mt-6 border-t border-[#D8D2C8] pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#087A68]">
              Question tray · {selectedTopicIds.length} / {MAX_QUESTION_TRAY}
            </span>
            {trayFull && (
              <span className="font-mono text-[10px] font-medium text-[#92400e]">
                Max 5 selected
              </span>
            )}
          </div>

          {selectedQuestions.length === 0 ? (
            <p className="mt-2 text-xs leading-relaxed text-[#647080]">
              Tap any Vague or Missing topic above to stage clarification
              questions for the client.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#D8D2C8] border-y border-[#D8D2C8] bg-[#EEEBE2]/60">
              {selectedQuestions.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-2 px-3 py-2.5 text-xs text-[#24334A]"
                >
                  <div>
                    <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#087A68]">
                      {item.label}
                    </span>
                    <p className="mt-0.5 leading-snug">
                      {item.suggestedQuestion}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.label} question`}
                    onClick={() => onToggleTopicQuestion(item.id)}
                    className="grid min-h-[28px] min-w-[28px] shrink-0 place-items-center text-[#647080] transition-colors hover:text-[#24334A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </MotionConfig>
  );
}
