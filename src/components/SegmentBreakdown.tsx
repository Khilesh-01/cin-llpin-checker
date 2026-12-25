import type { ValidationResult } from '../validation/types';

interface SegmentBreakdownProps {
  result: ValidationResult;
}

const STATUS_STYLES = {
  valid: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  invalid: 'border-rose-200 bg-rose-50 text-rose-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  neutral: 'border-slate-200 bg-slate-50 text-slate-800',
} as const;

const VALUE_STYLES = {
  valid: 'text-emerald-700',
  invalid: 'text-rose-700',
  warning: 'text-amber-800',
  neutral: 'text-slate-700',
} as const;

export function SegmentBreakdown({ result }: SegmentBreakdownProps) {
  if (result.segments.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Component Breakdown ({result.kind})
        </h4>
        {result.wasNormalized && (
          <span className="text-xs text-slate-600">
            Normalized:{' '}
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[11px] text-slate-800">
              {result.normalized}
            </code>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {result.segments.map((segment) => (
          <div
            key={`${segment.label}-${segment.position}`}
            className={`rounded-lg border p-2.5 ${STATUS_STYLES[segment.status]}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium opacity-80">
                {segment.label} · Pos {segment.position}
              </span>
              <code className={`font-mono text-sm font-bold ${VALUE_STYLES[segment.status]}`}>
                {segment.value}
              </code>
            </div>
            <p className="mt-1 text-xs font-medium">{segment.decoded}</p>
            {segment.note && <p className="mt-1 text-[11px] leading-snug opacity-80">{segment.note}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
