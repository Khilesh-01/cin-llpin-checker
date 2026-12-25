import type { McaVerificationResult } from '../mca/types';
import type { ValidationResult } from '../validation/types';

interface SegmentBreakdownProps {
  result: ValidationResult;
  mca?: McaVerificationResult;
}

const STATUS_CLASS = {
  valid: 'pill-valid',
  invalid: 'pill-invalid',
  warning: 'pill-warn',
  neutral: 'border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] text-[var(--fg-primary)]',
} as const;

export function SegmentBreakdown({ result, mca }: SegmentBreakdownProps) {
  if (result.segments.length === 0 && !mca) {
    return null;
  }

  return (
    <div className="space-y-6">
      {result.segments.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]">
              Decoded Identifier Info · {result.kind}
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
      )}

      {mca && (
        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
          <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]">
            Official MCA Verification Details
          </h4>
          {mca.status === 'verified' && mca.entity ? (
            <dl className="grid grid-cols-1 gap-3 rounded-2xl bg-[var(--status-valid-bg)] p-4 text-xs text-[var(--status-valid-fg)] sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="font-mono text-[10px] uppercase opacity-75">Legal Name</dt>
                <dd className="mt-0.5 font-semibold">{mca.entity.companyName ?? 'Not provided'}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase opacity-75">Registry Status</dt>
                <dd className="mt-0.5 font-semibold">
                  {mca.entity.registrationStatus ?? 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase opacity-75">Registration Date</dt>
                <dd className="mt-0.5 font-mono font-semibold">
                  {mca.entity.registrationDate ?? 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase opacity-75">Category / Class</dt>
                <dd className="mt-0.5 font-semibold">
                  {[mca.entity.companyCategory, mca.entity.companyClass]
                    .filter(Boolean)
                    .join(' · ') || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase opacity-75">ROC / State</dt>
                <dd className="mt-0.5 font-semibold">
                  {[mca.entity.rocCode, mca.entity.state].filter(Boolean).join(' · ') ||
                    'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase opacity-75">Registered Address</dt>
                <dd className="mt-0.5">{mca.entity.registeredAddress ?? 'Not provided'}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-xs leading-relaxed text-[var(--fg-muted)]">{mca.message}</p>
          )}
        </div>
      )}
    </div>
  );
}
