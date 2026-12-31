import { AlertTriangle, Cpu, FileText, UserCheck } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { ProvenanceSourceCategory } from '../types';

const BADGE_CONFIG: Record<
  ProvenanceSourceCategory,
  { label: string; className: string; Icon: typeof FileText }
> = {
  client: {
    label: 'Client evidence',
    className: 'border-teal-700/25 bg-teal-50 text-teal-900',
    Icon: FileText,
  },
  developer: {
    label: 'Developer-added',
    className: 'border-sky-700/25 bg-sky-50 text-sky-900',
    Icon: UserCheck,
  },
  generated: {
    label: 'App-generated clarification',
    className: 'border-amber-700/25 bg-amber-50 text-amber-900',
    Icon: Cpu,
  },
  unlinked: {
    label: 'Source not linked',
    className: 'border-rose-300 bg-rose-50 text-rose-900',
    Icon: AlertTriangle,
  },
};

export function SourceBadge({ category }: { category: ProvenanceSourceCategory }) {
  const { label, className, Icon } = BADGE_CONFIG[category];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-medium',
        className,
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}
