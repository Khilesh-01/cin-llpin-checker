import type { ValidationResult } from '../validation/types';

interface SegmentBreakdownProps {
  result: ValidationResult;
}

const STATUS_CLASS = {
  valid: 'pill-valid',
  invalid: 'pill-invalid',
  warning: 'pill-warn',
  neutral: 'border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] text-[var(--fg-primary)]',
} as const;

export function SegmentBreakdown({ result }: SegmentBreakdownProps) {
  if (result.segments.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]">
          Component Breakdown · {result.kind}
        </h4>
        {result.wasNormalized && (
          <span className="text-xs text-[var(--fg-muted)]">
            Normalized:{' '}
            <code className="rounded-full bg-[var(--bg-surface-strong)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--fg-primary)]">
              {result.normalized}
            </code>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {result.segments.map((segment) => (
          <div
            key={`${segment.label}-${segment.position}`}
            className={`rounded-2xl p-4 ${STATUS_CLASS[segment.status]}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider opacity-80">
                {segment.label} · Pos {segment.position}
              </span>
              <code className="font-mono text-sm font-extrabold">{segment.value}</code>
            </div>
            <p className="mt-1.5 text-xs font-semibold">{segment.decoded}</p>
            {segment.note && (
              <p className="mt-1 text-[11px] leading-relaxed opacity-85">{segment.note}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
