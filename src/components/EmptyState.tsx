import { Building2, Hash, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  onLoadExamples: () => void;
}

const CIN_PARTS = [
  { chars: 'L', label: 'Listing', pos: '1', color: 'border-indigo-200 bg-indigo-50 text-indigo-900' },
  { chars: '22210', label: 'NIC Code', pos: '2–6', color: 'border-sky-200 bg-sky-50 text-sky-900' },
  { chars: 'MH', label: 'State/ROC', pos: '7–8', color: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  { chars: '1995', label: 'Year', pos: '9–12', color: 'border-amber-200 bg-amber-50 text-amber-900' },
  { chars: 'PLC', label: 'Type', pos: '13–15', color: 'border-violet-200 bg-violet-50 text-violet-900' },
  { chars: '084781', label: 'Reg. No.', pos: '16–21', color: 'border-slate-300 bg-slate-100 text-slate-900' },
];

const LLPIN_PARTS = [
  { chars: 'AAA', label: 'Series Prefix', pos: '1–3', color: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  { chars: '-', label: 'Hyphen', pos: '4', color: 'border-slate-300 bg-slate-100 text-slate-900' },
  { chars: '0001', label: 'Sequence', pos: '5–8', color: 'border-sky-200 bg-sky-50 text-sky-900' },
];

export function EmptyState({ onLoadExamples }: EmptyStateProps) {
  return (
    <section
      aria-label="Identifier format quick guide"
      className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center shadow-xs sm:p-8"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Ready to validate CINs and LLPINs
          </h2>
          <p className="text-sm text-slate-600">
            Paste one or more identifiers above and click{' '}
            <span className="font-medium text-slate-800">Validate</span>, or try the sample batch to
            explore valid, invalid, legacy, lowercase, and duplicate cases.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 text-left md:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:col-span-3">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <Building2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              CIN Structure (21 characters)
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {CIN_PARTS.map((part) => (
                <div
                  key={part.pos}
                  className={`rounded-md border px-2 py-1.5 text-center ${part.color}`}
                >
                  <div className="font-mono text-xs font-bold">{part.chars}</div>
                  <div className="text-[10px] leading-tight whitespace-nowrap opacity-80">
                    {part.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:col-span-2">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <Hash className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              LLPIN Structure (8 characters incl. hyphen)
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {LLPIN_PARTS.map((part) => (
                <div
                  key={part.pos}
                  className={`rounded-md border px-2 py-1.5 text-center ${part.color}`}
                >
                  <div className="font-mono text-xs font-bold">{part.chars}</div>
                  <div className="text-[10px] leading-tight whitespace-nowrap opacity-80">
                    {part.label}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] text-slate-500">
              Sequential identifier only — does not encode state, year, or listing status.
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onLoadExamples}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            Load &amp; Validate Example Batch
          </button>
        </div>
      </div>
    </section>
  );
}
