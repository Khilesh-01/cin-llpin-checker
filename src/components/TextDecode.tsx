import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/-&';

interface TextDecodeProps {
  text: string;
  className?: string;
  /** Duration of the scramble resolve in ms */
  durationMs?: number;
  /** Re-trigger scramble when this key changes */
  triggerKey?: string | number;
}

/**
 * Accessible text-scramble animation.
 * Always renders the exact canonical text inside a `.sr-only` span so screen readers
 * and search crawlers always read the true string with zero distortion.
 */
export function TextDecode({
  text,
  className,
  durationMs = 560,
  triggerKey,
}: TextDecodeProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(text);
      return;
    }

    const totalFrames = Math.max(12, Math.round(durationMs / 32));
    let frame = 0;
    let rafId = 0;
    let lastTick = 0;

    const step = (timestamp: number) => {
      if (timestamp - lastTick >= 28) {
        lastTick = timestamp;
        frame += 1;
        const progress = frame / totalFrames;
        const resolvedCount = Math.floor(progress * text.length);

        let next = '';
        for (let i = 0; i < text.length; i += 1) {
          const ch = text[i] ?? '';
          if (ch === ' ' || ch === '\n' || i < resolvedCount) {
            next += ch;
          } else {
            const glyph =
              SCRAMBLE_GLYPHS[(i * 7 + frame * 11) % SCRAMBLE_GLYPHS.length] ?? ch;
            next += glyph;
          }
        }
        setDisplay(next);
      }

      if (frame < totalFrames) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [text, durationMs, triggerKey]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
