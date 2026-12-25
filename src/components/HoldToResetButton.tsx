import { useCallback, useEffect, useRef, useState } from 'react';
import { MoreHorizontal, RotateCcw } from 'lucide-react';
import { prefersReducedMotion } from '../utils/motion';

const HOLD_DURATION_MS = 1050;

interface HoldToResetButtonProps {
  disabled: boolean;
  onConfirmReset: () => void;
}

/**
 * Hold-to-confirm Reset control.
 * - Mouse, touch, and keyboard (hold Space/Enter) fill the progress bar to 100%.
 * - Releasing early smoothly drains progress back to zero without resetting.
 * - Accessible one-click confirm popover alternative for users who cannot hold a control.
 */
export function HoldToResetButton({ disabled, onConfirmReset }: HoldToResetButtonProps) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [altMenuOpen, setAltMenuOpen] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const cancelFrame = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const drainBack = useCallback(() => {
    cancelFrame();
    const startVal = progressRef.current;
    if (startVal <= 0) return;

    if (prefersReducedMotion()) {
      progressRef.current = 0;
      setProgress(0);
      return;
    }

    const drainStart = performance.now();
    const drainDuration = Math.max(120, startVal * 260);

    const tick = (now: number) => {
      const elapsed = now - drainStart;
      const next = Math.max(0, startVal * (1 - elapsed / drainDuration));
      progressRef.current = next;
      setProgress(next);
      if (next > 0.001) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        progressRef.current = 0;
        setProgress(0);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [cancelFrame]);

  const startHold = useCallback(() => {
    if (disabled || holding) return;
    cancelFrame();
    completedRef.current = false;
    setHolding(true);
    setAltMenuOpen(false);
    startTimeRef.current = performance.now() - progressRef.current * HOLD_DURATION_MS;

    const tick = (now: number) => {
      const next = Math.min(1, (now - startTimeRef.current) / HOLD_DURATION_MS);
      progressRef.current = next;
      setProgress(next);

      if (next >= 1) {
        completedRef.current = true;
        setHolding(false);
        progressRef.current = 0;
        setProgress(0);
        rafRef.current = null;
        onConfirmReset();
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [cancelFrame, disabled, holding, onConfirmReset]);

  const endHold = useCallback(() => {
    if (!holding && !completedRef.current) {
      drainBack();
      return;
    }
    setHolding(false);
    if (!completedRef.current) {
      drainBack();
    }
  }, [drainBack, holding]);

  useEffect(() => {
    return () => cancelFrame();
  }, [cancelFrame]);

  useEffect(() => {
    if (!altMenuOpen) return;
    const onDocClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setAltMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAltMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [altMenuOpen]);

  const pct = Math.round(progress * 100);

  return (
    <div ref={menuRef} className="relative inline-flex items-stretch">
      <button
        type="button"
        disabled={disabled}
        aria-label="Hold to reset input and results"
        aria-describedby="hold-reset-hint"
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          startHold();
        }}
        onPointerUp={endHold}
        onPointerLeave={() => {
          if (holding) endHold();
        }}
        onPointerCancel={endHold}
        onKeyDown={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            startHold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            endHold();
          }
        }}
        onBlur={() => {
          if (holding) endHold();
        }}
        className="neo-btn neo-btn-surface relative overflow-hidden rounded-l-lg rounded-r-none border-r-0 px-3.5 py-2 text-xs sm:text-sm"
        data-cursor="interactive"
      >
        {/* Sweeping progress fill */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 transition-none"
          style={{
            width: `${pct}%`,
            backgroundColor: 'var(--accent)',
            opacity: 0.92,
          }}
        />
        <span
          className="relative z-10 inline-flex items-center gap-1.5"
          style={{
            color: pct > 45 ? 'var(--fg-on-accent)' : 'var(--fg-primary)',
          }}
        >
          <RotateCcw
            className={`h-4 w-4 transition-transform ${holding ? '-rotate-180 duration-500' : ''}`}
            aria-hidden="true"
          />
          <span>{holding ? `Hold… ${pct}%` : 'Hold to Reset'}</span>
        </span>
      </button>

      {/* Accessible single-click confirmation alternative (for users unable to hold controls) */}
      <button
        type="button"
        disabled={disabled}
        aria-expanded={altMenuOpen}
        aria-haspopup="dialog"
        aria-label="Alternative reset confirmation"
        title="Alternative reset confirmation (no hold required)"
        onClick={() => setAltMenuOpen((open) => !open)}
        className="neo-btn neo-btn-surface rounded-l-none rounded-r-lg px-2 py-2"
        data-cursor="interactive"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>

      <span id="hold-reset-hint" className="sr-only">
        Press and hold for 1 second to reset input and results, or use the adjacent button for a single-click confirmation dialog.
      </span>

      {altMenuOpen && !disabled && (
        <div
          role="dialog"
          aria-label="Confirm reset"
          className="neo-card absolute right-0 bottom-full z-30 mb-2 w-60 rounded-xl p-3.5"
        >
          <p className="text-xs font-semibold text-[var(--fg-primary)]">
            Reset input &amp; validation results?
          </p>
          <p className="mt-1 text-[11px] text-[var(--fg-muted)]">
            Single-click accessible alternative to holding the button.
          </p>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAltMenuOpen(false)}
              className="neo-btn neo-btn-surface rounded-md px-2.5 py-1 text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setAltMenuOpen(false);
                onConfirmReset();
              }}
              className="neo-btn neo-btn-accent rounded-md px-2.5 py-1 text-xs"
            >
              Confirm Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
