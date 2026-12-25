import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../utils/motion';

/**
 * Subtle custom cursor ring accent rendered only on fine-pointer desktop devices
 * when reduced motion is not requested. Preserves the native OS cursor so
 * usability and accessibility are never impaired.
 */
export function CustomCursor() {
  const reduced = usePrefersReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reduced || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    setEnabled(finePointer);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return;

    let x = -100;
    let y = -100;
    let targetX = -100;
    let targetY = -100;
    let rafId = 0;

    const ring = ringRef.current;

    const animate = () => {
      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;
      if (ring) {
        const size = ring.getAttribute('data-active') === 'true' ? 22 : ring.getAttribute('data-pressed') === 'true' ? 11 : 14;
        ring.style.transform = `translate3d(${x - size}px, ${y - size}px, 0)`;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (ring) {
        ring.setAttribute('data-visible', 'true');
        const interactive = (e.target as HTMLElement | null)?.closest(
          'button, a, textarea, input, [role="switch"], [data-cursor="interactive"]',
        );
        ring.setAttribute('data-active', interactive ? 'true' : 'false');
      }
    };

    const onLeave = () => {
      ring?.setAttribute('data-visible', 'false');
    };

    const onDown = () => ring?.setAttribute('data-pressed', 'true');
    const onUp = () => ring?.setAttribute('data-pressed', 'false');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <div ref={ringRef} aria-hidden="true" className="custom-cursor-ring" />;
}
