export type CapabilityVisualKind =
  | 'review'
  | 'brief'
  | 'ledger'
  | 'questions'
  | 'answer-link';

export function CapabilityVisual({ kind }: { kind: CapabilityVisualKind }) {
  switch (kind) {
    case 'review':
      return (
        <div
          aria-hidden="true"
          className="rounded-md border border-white/12 bg-[#111A2E] p-4 font-mono text-[11px] text-[#CBD5E1]"
        >
          <div className="mb-2.5 flex items-center justify-between text-[10px] uppercase tracking-wider text-[#5EEAD4]">
            <span>Source Span Verification</span>
            <span>Offsets [20–41]</span>
          </div>
          <p className="leading-relaxed">
            &ldquo;I need a{' '}
            <span className="rounded bg-amber-400/20 px-1 py-0.5 text-amber-300">
              modern
            </span>{' '}
            <span className="rounded bg-[#5EEAD4]/20 px-1 py-0.5 text-[#5EEAD4]">
              website for my bakery
            </span>
            . Need it{' '}
            <span className="rounded bg-rose-400/20 px-1 py-0.5 text-rose-300">
              quickly
            </span>
            .&rdquo;
          </p>
        </div>
      );

    case 'brief':
      return (
        <div
          aria-hidden="true"
          className="rounded-md border border-white/12 bg-[#111A2E] p-4 font-mono text-[11px]"
        >
          <div className="mb-2.5 flex items-center justify-between text-[10px] uppercase tracking-wider text-[#5EEAD4]">
            <span>Project Brief · v1</span>
            <span>Synced</span>
          </div>
          <div className="space-y-2 text-[#CBD5E1]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-xs bg-[#5EEAD4]" />
              <span>Confirmed: Bakery website &amp; ordering</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-xs bg-amber-400" />
              <span>To confirm: Design &amp; target deadline</span>
            </div>
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <span className="h-2 w-2 rounded-xs border border-white/30" />
              <span>Checklist: Confirm payment method</span>
            </div>
          </div>
        </div>
      );

    case 'ledger':
      return (
        <div
          aria-hidden="true"
          className="rounded-md border border-white/12 bg-[#111A2E] p-4"
        >
          <svg viewBox="0 0 260 88" className="h-20 w-full">
            <rect
              x="6"
              y="8"
              width="74"
              height="20"
              rx="3"
              fill="#0B1220"
              stroke="#5EEAD4"
              strokeOpacity="0.6"
            />
            <text x="14" y="21" fill="#5EEAD4" fontSize="9" fontFamily="monospace">
              CLIENT QUOTE
            </text>

            <rect
              x="6"
              y="35"
              width="74"
              height="20"
              rx="3"
              fill="#0B1220"
              stroke="#38BDF8"
              strokeOpacity="0.6"
            />
            <text x="14" y="48" fill="#38BDF8" fontSize="9" fontFamily="monospace">
              DEV ADDED
            </text>

            <rect
              x="6"
              y="62"
              width="74"
              height="20"
              rx="3"
              fill="#0B1220"
              stroke="#F59E0B"
              strokeOpacity="0.6"
            />
            <text x="14" y="75" fill="#F59E0B" fontSize="9" fontFamily="monospace">
              APP GAP
            </text>

            <path
              d="M80 18 C125 18, 125 44, 170 44"
              fill="none"
              stroke="#5EEAD4"
              strokeOpacity="0.6"
              strokeWidth="1.3"
            />
            <path
              d="M80 45 L170 45"
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.6"
              strokeWidth="1.3"
            />
            <path
              d="M80 72 C125 72, 125 46, 170 46"
              fill="none"
              stroke="#F59E0B"
              strokeOpacity="0.6"
              strokeWidth="1.3"
            />

            <rect
              x="170"
              y="26"
              width="84"
              height="36"
              rx="4"
              fill="#0B1220"
              stroke="#F8FAFC"
              strokeOpacity="0.35"
            />
            <text x="182" y="48" fill="#F8FAFC" fontSize="10" fontFamily="monospace">
              BRIEF SCOPE
            </text>
          </svg>
        </div>
      );

    case 'questions':
      return (
        <div
          aria-hidden="true"
          className="space-y-2 rounded-md border border-white/12 bg-[#111A2E] p-4 font-mono text-[10px]"
        >
          {[
            { label: '01 · Payments', score: '11/12', width: '92%', color: 'bg-rose-400' },
            { label: '02 · Pages', score: '7/12', width: '58%', color: 'bg-amber-400' },
            { label: '03 · Deadline', score: '7/12', width: '58%', color: 'bg-amber-400' },
            { label: '04 · Content', score: '6/12', width: '50%', color: 'bg-[#5EEAD4]' },
            { label: '05 · Done criteria', score: '6/12', width: '50%', color: 'bg-[#5EEAD4]' },
          ].map((row) => (
            <div key={row.label} className="grid grid-cols-12 items-center gap-2">
              <span className="col-span-5 truncate text-[#CBD5E1]">{row.label}</span>
              <div className="col-span-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full ${row.color}`} style={{ width: row.width }} />
              </div>
              <span className="col-span-2 text-right text-[#5EEAD4]">{row.score}</span>
            </div>
          ))}
        </div>
      );

    case 'answer-link':
      return (
        <div
          aria-hidden="true"
          className="rounded-md border border-white/12 bg-[#111A2E] p-4 font-mono text-[10px]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 rounded border border-white/15 bg-[#0B1220] p-2.5 text-center">
              <span className="block text-[#5EEAD4]">DEVELOPER</span>
              <span className="mt-0.5 block text-[#CBD5E1]">/app · #q=…</span>
            </div>

            <div className="flex flex-col items-center gap-1 text-[#5EEAD4]">
              <span>───→</span>
              <span>←───</span>
            </div>

            <div className="flex-1 rounded border border-[#5EEAD4]/40 bg-[#0B1220] p-2.5 text-center">
              <span className="block text-[#5EEAD4]">CLIENT</span>
              <span className="mt-0.5 block text-[#CBD5E1]">/answer · TB1:</span>
            </div>
          </div>
        </div>
      );
  }
}
