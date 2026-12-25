import { useEffect, useState, type MouseEvent } from 'react';
import { BookOpen, Building2 } from 'lucide-react';
import { applyThemeToDom, getInitialTheme, ThemeToggle, type Theme } from './ThemeToggle';

export type ActiveRoute = 'validator' | 'reference' | 'not-found';

export interface ImpactOrigin {
  x: number;
  y: number;
}

interface HeaderProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: 'validator' | 'reference', origin?: ImpactOrigin) => void;
}

function getOrigin(event: MouseEvent<HTMLElement>): ImpactOrigin {
  if (typeof window === 'undefined' || (event.clientX === 0 && event.clientY === 0)) {
    return { x: 50, y: 12 };
  }
  return {
    x: Math.round((event.clientX / Math.max(1, window.innerWidth)) * 1000) / 10,
    y: Math.round((event.clientY / Math.max(1, window.innerHeight)) * 1000) / 10,
  };
}

export function Header({ activeRoute, onNavigate }: HeaderProps) {
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/80 backdrop-blur-xl transition-colors duration-[2400ms]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-3.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-4 lg:px-10">
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('validator', getOrigin(e));
            }}
            className="group flex min-w-0 items-center gap-2.5 rounded-full pr-2 transition-transform duration-[1400ms] hover:scale-[1.02] sm:gap-3"
            aria-label="CIN & LLPIN Checker — Go to homepage"
          >
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-[var(--fg-on-secondary)] shadow-[0_8px_20px_-10px_var(--shadow-deep)] transition-transform duration-[1800ms] group-hover:rotate-6 sm:h-10 sm:w-10">
              <Building2 className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
              <span
                className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-2 ring-[var(--bg-main)] sm:h-3 sm:w-3"
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0">
              <div className="font-display truncate text-sm leading-snug font-normal tracking-tight text-[var(--fg-primary)] sm:text-lg">
                CIN &amp; LLPIN
              </div>
              <div className="mt-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--fg-muted)] sm:text-[10px]">
                Checker · Local
              </div>
            </div>
          </a>

          <div className="sm:hidden">
            <ThemeToggle theme={theme} onThemeChange={setTheme} />
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <nav
            aria-label="Primary navigation"
            className="flex w-full min-w-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1 backdrop-blur-md sm:w-auto"
          >
            <button
              type="button"
              onClick={(e) => onNavigate('validator', getOrigin(e))}
              aria-current={activeRoute === 'validator' ? 'page' : undefined}
              className={`cin-btn min-w-0 flex-1 whitespace-nowrap px-2.5 py-2 text-[10px] shadow-none sm:flex-none sm:px-4 sm:text-[11px] ${
                activeRoute === 'validator'
                  ? 'bg-[var(--secondary)] text-[var(--fg-on-secondary)]'
                  : 'border-transparent bg-transparent text-[var(--fg-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Validator</span>
            </button>
            <button
              type="button"
              onClick={(e) => onNavigate('reference', getOrigin(e))}
              aria-current={activeRoute === 'reference' ? 'page' : undefined}
              aria-label="Reference Guide"
              className={`cin-btn min-w-0 flex-1 whitespace-nowrap px-2.5 py-2 text-[10px] shadow-none sm:flex-none sm:px-4 sm:text-[11px] ${
                activeRoute === 'reference'
                  ? 'bg-[var(--secondary)] text-[var(--fg-on-secondary)]'
                  : 'border-transparent bg-transparent text-[var(--fg-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Reference<span className="hidden sm:inline"> Guide</span>
              </span>
            </button>
          </nav>

          <div className="hidden sm:block">
            <ThemeToggle theme={theme} onThemeChange={setTheme} />
          </div>
        </div>
      </div>
    </header>
  );
}
