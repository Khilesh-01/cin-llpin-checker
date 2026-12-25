import { useEffect } from 'react';

export type ValidationOverlayState = {
  tone: 'success' | 'partial' | 'error';
  headline: string;
  detail: string;
} | null;

interface ValidationOverlayProps {
  state: ValidationOverlayState;
  onDismiss: () => void;
}

/**
 * Brief, translucent, blurred feedback overlay displayed right after real validation runs.
 * - `success`: all checked identifiers valid -> animated drawn & filled checkmark
 * - `partial`: mix of valid & invalid -> animated warning badge (never misleading success!)
 * - `error`: 0 valid -> animated drawn & filled X mark
 */
export function ValidationOverlay({ state, onDismiss }: ValidationOverlayProps) {
  useEffect(() => {
    if (!state) return;

    const timer = window.setTimeout(() => {
      onDismiss();
    }, 820);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [state, onDismiss]);

  if (!state) return null;

  const palette =
    state.tone === 'success'
      ? {
          ring: 'var(--status-valid-border)',
          fill: 'var(--status-valid-bg)',
          stroke: 'var(--status-valid-fg)',
          label: 'Validation Passed',
        }
      : state.tone === 'partial'
        ? {
            ring: 'var(--status-warn-border)',
            fill: 'var(--status-warn-bg)',
            stroke: 'var(--status-warn-fg)',
            label: 'Partial Results',
          }
        : {
            ring: 'var(--status-invalid-border)',
            fill: 'var(--status-invalid-bg)',
            stroke: 'var(--status-invalid-fg)',
            label: 'Validation Failed',
          };

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onDismiss}
      className="val-overlay"
    >
      <div className="val-overlay-card neo-card flex max-w-xs flex-col items-center rounded-2xl px-8 py-6 text-center">
        <svg
          width="88"
          height="88"
          viewBox="0 0 88 88"
          fill="none"
          aria-hidden="true"
          className="mb-3"
        >
          <circle
            cx="44"
            cy="44"
            r="36"
            fill={palette.fill}
            className="val-fill-pop"
          />
          <circle
            cx="44"
            cy="44"
            r="36"
            stroke={palette.ring}
            strokeWidth="4.5"
            strokeLinecap="round"
            className="val-ring-draw"
          />
          {state.tone === 'success' && (
            <path
              d="M28 45.5L39 56.5L60 33.5"
              stroke={palette.stroke}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="val-mark-draw"
            />
          )}
          {state.tone === 'partial' && (
            <path
              d="M44 27V49M44 59.5V60"
              stroke={palette.stroke}
              strokeWidth="6"
              strokeLinecap="round"
              className="val-mark-draw"
            />
          )}
          {state.tone === 'error' && (
            <path
              d="M31 31L57 57M57 31L31 57"
              stroke={palette.stroke}
              strokeWidth="5.5"
              strokeLinecap="round"
              className="val-mark-draw"
            />
          )}
        </svg>

        <p
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: palette.stroke }}
        >
          {palette.label}
        </p>
        <p className="font-display mt-1 text-xl font-extrabold text-[var(--fg-primary)]">
          {state.headline}
        </p>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">{state.detail}</p>
      </div>
    </div>
  );
}
