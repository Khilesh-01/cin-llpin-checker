import { useCallback, useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { prefersReducedMotion } from '../utils/motion';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'cin-checker-theme';

export function getInitialTheme(): Theme {
  if (typeof document !== 'undefined') {
    const preset = document.documentElement.dataset.theme;
    if (preset === 'dark' || preset === 'light') return preset;
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function applyThemeToDom(next: Theme) {
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', next === 'dark' ? '#2A1E2B' : '#EADBBF');
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
}

interface ThemeToggleProps {
  theme: Theme;
  onThemeChange: (next: Theme) => void;
}

export function ThemeToggle({ theme, onThemeChange }: ThemeToggleProps) {
  const [knobAnim, setKnobAnim] = useState<'idle' | 'to-dark' | 'to-light'>('idle');
  const [fallbackColor, setFallbackColor] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const handleToggle = useCallback(() => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    const reduced = prefersReducedMotion();

    // Calculate radial wipe origin precisely from the toggle button center
    const rect = buttonRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
    const y = rect ? rect.top + rect.height / 2 : 36;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-r', `${maxRadius}px`);

    if (!reduced) {
      setKnobAnim(next === 'dark' ? 'to-dark' : 'to-light');
    } else {
      setKnobAnim('idle');
    }

    if (!reduced && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        applyThemeToDom(next);
        onThemeChange(next);
      });
    } else {
      if (!reduced) {
        setFallbackColor(next === 'dark' ? '#2A1E2B' : '#EADBBF');
        if (fallbackTimerRef.current !== null) {
          window.clearTimeout(fallbackTimerRef.current);
        }
        fallbackTimerRef.current = window.setTimeout(() => {
          setFallbackColor(null);
        }, 2480);
      }
      applyThemeToDom(next);
      onThemeChange(next);
    }
  }, [onThemeChange, theme]);

  const isDark = theme === 'dark';

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        onClick={handleToggle}
        className="theme-toggle-track"
        data-cursor="interactive"
      >
        <span
          className="pointer-events-none absolute left-2 text-[var(--fg-muted)]"
          aria-hidden="true"
        >
          <Sun className="h-3.5 w-3.5" />
        </span>
        <span
          className="pointer-events-none absolute right-2 text-[var(--fg-muted)]"
          aria-hidden="true"
        >
          <Moon className="h-3.5 w-3.5" />
        </span>
        <span
          className="theme-toggle-knob"
          data-state={theme}
          data-anim={knobAnim === 'idle' ? undefined : knobAnim}
          onAnimationEnd={() => setKnobAnim('idle')}
          aria-hidden="true"
        >
          {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </span>
      </button>

      {fallbackColor && (
        <div
          aria-hidden="true"
          className="theme-ink-fallback"
          style={{ backgroundColor: fallbackColor }}
        />
      )}
    </>
  );
}
