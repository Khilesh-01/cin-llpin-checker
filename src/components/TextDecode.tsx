import { useEffect, useMemo, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&#/*';

interface TextDecodeProps {
  text: string;
  className?: string;
  /** Total cinematic reveal duration in ms (default ~2500ms) */
  durationMs?: number;
  /** Re-trigger scramble when this key changes */
  triggerKey?: string | number;
}

interface CharState {
  char: string;
  state: 'hidden' | 'scrambling' | 'settled';
}

/**
 * Sequential one-by-one + per-letter scramble reveal animation (~2.5s cinematic settle).
 * Always keeps the true canonical text inside `.sr-only` for screen readers & SEO,
 * with zero layout shifts and an immediate static render under prefers-reduced-motion.
 */
export function TextDecode({
  text,
  className,
  durationMs = 2500,
  triggerKey,
}: TextDecodeProps) {
  const initialChars = useMemo<CharState[]>(
    () => text.split('').map((ch) => ({ char: ch, state: 'settled' })),
    [text],
  );
  const [chars, setChars] = useState<CharState[]>(initialChars);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setChars(text.split('').map((ch) => ({ char: ch, state: 'settled' })));
      return;
    }

    const letters = text.split('');
    const len = Math.max(1, letters.length);
    const staggerWindow = durationMs * 0.72;
    const perCharScramble = Math.max(260, durationMs * 0.28);
    const startTime = performance.now();
    let rafId = 0;
    let lastTick = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (now - lastTick >= 46 || elapsed >= durationMs) {
        lastTick = now;

        const next: CharState[] = letters.map((target, idx) => {
          if (target === ' ' || target === '\n') {
            return { char: target, state: 'settled' };
          }

          const appearAt = (idx / len) * staggerWindow;
          const settleAt = appearAt + perCharScramble;

          if (elapsed < appearAt) {
            return { char: target, state: 'hidden' };
          }
          if (elapsed < settleAt) {
            const seed = Math.floor(elapsed / 48) * 13 + idx * 7;
            const glyph = SCRAMBLE_GLYPHS[seed % SCRAMBLE_GLYPHS.length] ?? target;
            return { char: glyph, state: 'scrambling' };
          }
          return { char: target, state: 'settled' };
        });

        setChars(next);
      }

      if (elapsed < durationMs + 60) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setChars(letters.map((ch) => ({ char: ch, state: 'settled' })));
      }
    };

    // Start hidden/scrambling cleanly on trigger
    setChars(
      letters.map((ch) => ({
        char: ch,
        state: ch === ' ' || ch === '\n' ? 'settled' : 'hidden',
      })),
    );
    rafId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(rafId);
  }, [text, durationMs, triggerKey]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars.map((item, idx) =>
          item.char === ' ' ? (
            <span key={idx}>&nbsp;</span>
          ) : (
            <span key={idx} className="decode-char" data-state={item.state}>
              {item.char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
