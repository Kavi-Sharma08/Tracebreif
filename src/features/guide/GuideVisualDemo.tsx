import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import type { GuideStepId } from './guideSteps';

interface GuideVisualDemoProps {
  stepId: GuideStepId;
}

export function GuideVisualDemo({ stepId }: GuideVisualDemoProps) {
  if (stepId === 'new-scope') {
    return (
      <div className="border border-[#D8D2C8] bg-[#F1EEE6] p-4 text-xs text-[#24334A]">
        <div className="flex items-center justify-between border-b border-[#D8D2C8] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#647080]">
          <span>Illustrative Request Preview</span>
          <span className="text-[#087A68]">Browser-only masking</span>
        </div>
        <p className="mt-3 leading-relaxed">
          &ldquo;Maybe a simple app for my gym. Members{' '}
          <mark className="bg-[#DDF2E9] px-1 py-0.5 text-[#24334A] underline decoration-[#087A68]">
            pay by UPI
          </mark>{' '}
          and{' '}
          <mark className="bg-[#DDF2E9] px-1 py-0.5 text-[#24334A] underline decoration-[#087A68]">
            book classes online
          </mark>
          . Call me on{' '}
          <span className="bg-[#EEEBE2] px-1.5 py-0.5 font-mono text-[11px]">
            [contact hidden]
          </span>
          .&rdquo;
        </p>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-[#D8D2C8] pt-2.5 font-mono text-[10px]">
          <span className="border border-[#087A68]/35 bg-[#DDF2E9] px-2 py-0.5 text-[#087A68]">
            Features · Heard
          </span>
          <span className="border border-[#087A68]/35 bg-[#DDF2E9] px-2 py-0.5 text-[#087A68]">
            Payment · Heard
          </span>
          <span className="border border-dashed border-[#D8D2C8] bg-[#FBE5E1]/70 px-2 py-0.5 text-[#be123c]">
            Deadline · Still Hidden
          </span>
        </div>
      </div>
    );
  }

  if (stepId === 'ai-extraction') {
    return (
      <div className="border border-[#D8D2C8] bg-[#F1EEE6] p-4 text-xs text-[#24334A]">
        <div className="flex items-center justify-between border-b border-[#D8D2C8] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#647080]">
          <span>Masked Request → Verified Candidate</span>
          <ShieldCheck className="h-3.5 w-3.5 text-[#087A68]" aria-hidden="true" />
        </div>
        <div className="mt-3 space-y-2.5">
          <div className="flex items-center justify-between border border-[#087A68]/30 bg-[#DDF2E9]/70 px-3 py-2">
            <div>
              <span className="font-mono text-[10px] uppercase text-[#087A68]">
                Feature · Quote Verified [38–49]
              </span>
              <p className="mt-0.5 font-medium">Members pay by UPI</p>
            </div>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#087A68]" aria-hidden="true" />
          </div>
          <div className="flex items-center justify-between border border-[#b45309]/30 bg-[#F8EBCB]/70 px-3 py-2">
            <div>
              <span className="font-mono text-[10px] uppercase text-[#92400e]">
                Unverified Quote → Flagged for Review
              </span>
              <p className="mt-0.5 font-medium">No matching span in request</p>
            </div>
            <span className="font-mono text-[10px] text-[#92400e]">Blocked</span>
          </div>
        </div>
      </div>
    );
  }

  if (stepId === 'evidence-review') {
    return (
      <div className="border border-[#D8D2C8] bg-[#F1EEE6] p-4 text-xs text-[#24334A]">
        <p className="border-b border-[#D8D2C8] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#647080]">
          Three Classification Statuses
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="border border-[#087A68]/35 bg-[#DDF2E9] p-2.5">
            <span className="font-mono text-[10px] font-semibold uppercase text-[#087A68]">
              Confirmed
            </span>
            <p className="mt-1 font-medium">Online cake orders</p>
            <p className="mt-1 text-[11px] text-[#647080]">
              Quote: &ldquo;order cakes online&rdquo;
            </p>
          </div>
          <div className="border border-[#b45309]/35 bg-[#F8EBCB] p-2.5">
            <span className="font-mono text-[10px] font-semibold uppercase text-[#92400e]">
              Unclear
            </span>
            <p className="mt-1 font-medium">Modern visual style</p>
            <p className="mt-1 text-[11px] text-[#647080]">
              Vague adjective: &ldquo;modern&rdquo;
            </p>
          </div>
          <div className="border border-dashed border-[#be123c]/40 bg-[#FBE5E1] p-2.5">
            <span className="font-mono text-[10px] font-semibold uppercase text-[#be123c]">
              Missing
            </span>
            <p className="mt-1 font-medium">Required pages</p>
            <p className="mt-1 text-[11px] text-[#647080]">
              Not mentioned by client
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (stepId === 'project-brief') {
    return (
      <div className="border border-[#D8D2C8] bg-[#F1EEE6] p-4 text-xs text-[#24334A]">
        <div className="flex items-center justify-between border-b border-[#D8D2C8] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#647080]">
          <span>Living Scope Document</span>
          <span className="text-[#087A68]">Auto-synced · A4 PDF ready</span>
        </div>
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between border-b border-[#D8D2C8] pb-1.5">
            <span className="font-medium">Features · Online cake ordering</span>
            <span className="bg-[#DDF2E9] px-1.5 py-0.5 font-mono text-[10px] text-[#087A68]">
              Confirmed Scope
            </span>
          </div>
          <div className="flex items-center justify-between border-b border-[#D8D2C8] pb-1.5">
            <span className="font-medium">Responsibilities · Client sends photos</span>
            <span className="bg-[#DDF2E9] px-1.5 py-0.5 font-mono text-[10px] text-[#087A68]">
              Responsibilities
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#647080]">Clarify payment arrangements</span>
            <span className="bg-[#F8EBCB] px-1.5 py-0.5 font-mono text-[10px] text-[#92400e]">
              To Be Confirmed
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (stepId === 'evidence-ledger') {
    return (
      <div className="border border-[#D8D2C8] bg-[#F1EEE6] p-4 text-xs text-[#24334A]">
        <p className="border-b border-[#D8D2C8] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#647080]">
          Traceability Chain Example
        </p>
        <div className="mt-3 space-y-2.5">
          <div className="grid grid-cols-1 items-center gap-2 border border-[#D8D2C8] bg-[#F8F6F0] p-2.5 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <span className="block font-mono text-[10px] text-[#087A68]">
                REQ_2_ACFEE098
              </span>
              <span>&ldquo;Members pay by UPI&rdquo;</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium sm:col-span-5">
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#647080]" aria-hidden="true" />
              <span>Members can pay using UPI</span>
            </div>
            <div className="sm:col-span-3 sm:text-right">
              <span className="inline-block border border-[#087A68]/30 bg-[#DDF2E9] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#087A68]">
                Confirmed Scope
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-2 border border-dashed border-[#D8D2C8] bg-[#F8F6F0] p-2.5 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <span className="block font-mono text-[10px] text-[#b45309]">
                MISSING_DEADLINE
              </span>
              <span className="text-[#647080]">App clarification</span>
            </div>
            <div className="flex items-center gap-1.5 sm:col-span-5">
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#647080]" aria-hidden="true" />
              <span>Clarify target launch date</span>
            </div>
            <div className="sm:col-span-3 sm:text-right">
              <span className="inline-block border border-[#b45309]/30 bg-[#F8EBCB] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#92400e]">
                To Be Confirmed
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stepId === 'five-questions') {
    const sampleRanks = [
      { rank: '01', label: 'How will customers pay?', score: 11, tone: 'bg-[#be123c]' },
      { rank: '02', label: 'When must the project launch?', score: 9, tone: 'bg-[#be123c]' },
      { rank: '03', label: 'Which pages are required?', score: 8, tone: 'bg-[#b45309]' },
    ];
    return (
      <div className="border border-[#D8D2C8] bg-[#F1EEE6] p-4 text-xs text-[#24334A]">
        <div className="flex items-center justify-between border-b border-[#D8D2C8] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#647080]">
          <span>Ranked Decision Queue</span>
          <span>E + T + C + D (0–12)</span>
        </div>
        <ol className="mt-2.5 divide-y divide-[#D8D2C8]">
          {sampleRanks.map((row) => (
            <li key={row.rank} className="flex items-center justify-between gap-3 py-2">
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-[#087A68]">
                  {row.rank}
                </span>
                <span className="font-medium">{row.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-16 bg-[#D8D2C8]">
                  <div
                    className={`h-full ${row.tone}`}
                    style={{ width: `${Math.round((row.score / 12) * 100)}%` }}
                  />
                </div>
                <span className="font-mono font-semibold">{row.score}/12</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (stepId === 'client-link') {
    return (
      <div className="border border-[#D8D2C8] bg-[#F1EEE6] p-4 text-xs text-[#24334A]">
        <div className="flex items-center justify-between border-b border-[#D8D2C8] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#647080]">
          <span>No-Login Client Clarification</span>
          <Lock className="h-3.5 w-3.5 text-[#087A68]" aria-hidden="true" />
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="border border-[#D8D2C8] bg-[#F8F6F0] px-3 py-2">
            <span className="font-mono text-[10px] text-[#087A68]">1. Share Link</span>
            <p className="mt-0.5 font-medium">/answer#compressed-questions</p>
          </div>
          <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#647080] sm:block" aria-hidden="true" />
          <div className="border border-[#D8D2C8] bg-[#F8F6F0] px-3 py-2">
            <span className="font-mono text-[10px] text-[#087A68]">2. Reply Code</span>
            <p className="mt-0.5 font-medium">Preview → Developer approves</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-[#D8D2C8] bg-[#F1EEE6] p-4 text-xs text-[#24334A]">
      <p className="border-b border-[#D8D2C8] pb-2 font-mono text-[10px] uppercase tracking-wider text-[#647080]">
        Complete Human-in-the-Loop Workflow
      </p>
      <ol className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <li className="border border-[#D8D2C8] bg-[#F8F6F0] px-3 py-2">
          <span className="font-mono text-[10px] text-[#087A68]">01 · Review</span>
          <p className="mt-0.5 font-medium">Verify quotes in manuscript</p>
        </li>
        <li className="border border-[#D8D2C8] bg-[#F8F6F0] px-3 py-2">
          <span className="font-mono text-[10px] text-[#087A68]">02 · Clarify</span>
          <p className="mt-0.5 font-medium">Resolve top 5 open decisions</p>
        </li>
        <li className="border border-[#D8D2C8] bg-[#F8F6F0] px-3 py-2">
          <span className="font-mono text-[10px] text-[#087A68]">03 · Approve</span>
          <p className="mt-0.5 font-medium">Accept client reply updates</p>
        </li>
        <li className="border border-[#D8D2C8] bg-[#F8F6F0] px-3 py-2">
          <span className="font-mono text-[10px] text-[#087A68]">04 · Export</span>
          <p className="mt-0.5 font-medium">Copy Markdown or A4 PDF</p>
        </li>
      </ol>
    </div>
  );
}
