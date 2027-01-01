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

  const selectedQuestions = selectedTopicIds
    .map((id) => topics.find((t) => t.id === id))
    .filter((t): t is TopicMatch => Boolean(t));

  return (
    <MotionConfig reducedMotion="user">
      <aside
        aria-label="Scope Iceberg preview"
        className="flex flex-col rounded-lg border border-slate-700/80 bg-[#0b132b] p-5 text-slate-100 shadow-sm sm:p-6"
      >
        {/* Above Water */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#5eead4]">
              ABOVE WATER · {aboveWaterCount} of {topics.length} mentioned
            </h2>
          </div>

          {aboveWaterTopics.length === 0 ? (
            <p className="mt-3 rounded-md border border-white/10 bg-white/5 px-3.5 py-3 text-xs text-slate-300">
              No scope topics detected yet. Paste a client request to see what
              is explicitly mentioned or vague.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {aboveWaterTopics.map((topic, index) => {
                const isHeard = topic.status === 'heard';
                const isSelected = selectedTopicIds.includes(topic.id);
                const canAdd = !isHeard && (isSelected || !trayFull);

                return isHeard ? (
                  <motion.div
                    key={topic.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.04 }}
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-md border border-[#5eead4]/50 bg-[#0f766e] px-3.5 py-2.5 text-white"
                  >
                    <span className="text-sm font-medium">{topic.label}</span>
                    <span className="rounded bg-black/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#5eead4]">
                      Heard
                    </span>
                  </motion.div>
                ) : (
                  <motion.button
                    key={topic.id}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.04 }}
                    onClick={() => onToggleTopicQuestion(topic.id)}
                    disabled={!canAdd}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4] disabled:cursor-not-allowed disabled:opacity-50',
                      isSelected
                        ? 'border-[#5eead4] bg-amber-950/90 text-amber-100'
                        : 'border-amber-400/60 bg-amber-950/55 text-amber-200 hover:border-amber-300',
                    )}
                  >
                    <span className="text-sm font-medium">{topic.label}</span>
                    <span className="inline-flex items-center gap-1 rounded bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-200">
                      {isSelected ? (
                        <Check className="h-3 w-3 text-[#5eead4]" aria-hidden="true" />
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

        {/* Waterline visual */}
        <div
          aria-hidden="true"
          className="relative my-6 flex items-center gap-3"
        >
          <div className="h-px flex-1 bg-gradient-to-r from-[#5eead4]/20 via-[#5eead4]/75 to-[#5eead4]/20" />
          <span className="rounded-full border border-[#5eead4]/40 bg-[#0b132b] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#5eead4]">
            Waterline
          </span>
          <div className="h-px flex-1 bg-gradient-to-r from-[#5eead4]/20 via-[#5eead4]/75 to-[#5eead4]/20" />
        </div>

        {/* Still Hidden */}
        <div>
          <h2 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-slate-300">
            STILL HIDDEN · tap to ask the client
          </h2>

          {hiddenTopics.length === 0 ? (
            <p className="mt-3 rounded-md border border-dashed border-slate-600 px-3.5 py-3 text-xs text-slate-300">
              All 7 topics were mentioned above water. Review vague items or
              run Gemini analysis to verify exact quotes.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
                      'flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md border border-dashed px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4] disabled:cursor-not-allowed disabled:opacity-45',
                      isSelected
                        ? 'border-[#5eead4] bg-[#0f766e]/25 text-white'
                        : 'border-slate-500/70 bg-slate-900/60 text-slate-200 hover:border-[#5eead4]/70 hover:text-white',
                    )}
                  >
                    <span className="text-sm font-medium">{topic.label}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                      {isSelected ? (
                        <>
                          <Check className="h-3 w-3 text-[#5eead4]" aria-hidden="true" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" aria-hidden="true" />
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
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#5eead4]">
              Question tray · {selectedTopicIds.length} / {MAX_QUESTION_TRAY}
            </span>
            {trayFull && (
              <span className="font-mono text-[10px] text-amber-300">
                Max 5 selected
              </span>
            )}
          </div>

          {selectedQuestions.length === 0 ? (
            <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
              Tap any Vague or Missing topic above to stage clarification
              questions for the client.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {selectedQuestions.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-2 rounded-md border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-200"
                >
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#5eead4]">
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
                    className="grid min-h-[28px] min-w-[28px] shrink-0 place-items-center rounded text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4]"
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
