import { useCallback, useEffect, useRef, useState } from 'react';
import { MoreHorizontal, RotateCcw } from 'lucide-react';
import { prefersReducedMotion } from '../utils/motion';

const HOLD_DURATION_MS = 1150;

interface HoldToResetButtonProps {
  disabled: boolean;
  onConfirmReset: () => void;
}

/**
 * Hold-to-confirm Reset control with organic pill styling, smooth sweeping
 * progress fill, drain-back animation when released early, keyboard hold
 * support, and a single-click accessible confirmation popover alternative.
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
    const drainDuration = Math.max(240, startVal * 950);

    const tick = (now: number) => {
      const elapsed = now - drainStart;
      const eased = 1 - Math.pow(1 - Math.min(1, elapsed / drainDuration), 3);
      const next = Math.max(0, startVal * (1 - eased));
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
    <div ref={menuRef} className="relative inline-flex items-center gap-1.5">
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
        className="cin-btn cin-btn-soft relative overflow-hidden px-4 py-2.5"
        data-cursor="interactive"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 rounded-full"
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
            className={`h-3.5 w-3.5 transition-transform duration-1000 ${holding ? '-rotate-180' : ''}`}
            aria-hidden="true"
          />
          <span>{holding ? `Hold… ${pct}%` : 'Hold to Reset'}</span>
        </span>
      </button>

      <button
        type="button"
        disabled={disabled}
        aria-expanded={altMenuOpen}
        aria-haspopup="dialog"
        aria-label="Alternative reset confirmation"
        title="Alternative reset confirmation (no hold required)"
        onClick={() => setAltMenuOpen((open) => !open)}
        className="cin-btn cin-btn-soft px-2.5 py-2.5"
        data-cursor="interactive"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>

      <span id="hold-reset-hint" className="sr-only">
        Press and hold for just over 1 second to reset input and results, or use the adjacent button for a single-click confirmation dialog.
      </span>

      {altMenuOpen && !disabled && (
        <div
          role="dialog"
          aria-label="Confirm reset"
          className="organic-surface absolute right-0 bottom-full z-30 mb-3 w-64 p-5"
        >
          <p className="text-sm font-semibold text-[var(--fg-primary)]">
            Reset input &amp; results?
          </p>
          <p className="mt-1.5 text-xs text-[var(--fg-muted)]">
            Single-click accessible alternative to holding the reset button.
          </p>
          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAltMenuOpen(false)}
              className="cin-btn cin-btn-soft px-3 py-1.5 text-[11px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setAltMenuOpen(false);
                onConfirmReset();
              }}
              className="cin-btn cin-btn-accent px-3.5 py-1.5 text-[11px]"
            >
              Confirm Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
