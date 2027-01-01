import { HelpCircle } from 'lucide-react';
import type { GuideStepId } from './guideSteps';

interface ContextualHelpButtonProps {
  stepId: GuideStepId;
  label?: string;
  onOpenGuideStep: (stepId: GuideStepId) => void;
}

export function ContextualHelpButton({
  stepId,
  label = 'How this works',
  onOpenGuideStep,
}: ContextualHelpButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onOpenGuideStep(stepId)}
      className="inline-flex min-h-[32px] items-center gap-1.5 border border-[#D8D2C8] bg-[#F8F6F0] px-2.5 py-1 font-mono text-[11px] text-[#647080] transition-colors hover:border-[#087A68] hover:text-[#087A68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087A68]"
    >
      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
