import { BookOpen, Building2 } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export type ActiveRoute = 'validator' | 'reference' | 'not-found';

interface HeaderProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: 'validator' | 'reference') => void;
}

export function Header({ activeRoute, onNavigate }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-[var(--border-strong)] bg-[var(--bg-main)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          {/* Clickable Brand Logo -> Homepage (Validator) */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('validator');
            }}
            className="group flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-2"
            aria-label="CIN & LLPIN Checker — Go to homepage"
          >
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--border-strong)] bg-[var(--secondary)] text-[var(--fg-on-secondary)] shadow-[2px_2px_0_0_var(--shadow-color)] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
              <Building2 className="h-5 w-5" aria-hidden="true" />
              <span
                className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--border-strong)] bg-[var(--accent)]"
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0">
              <div className="font-display truncate text-base font-extrabold tracking-tight text-[var(--fg-primary)] sm:text-lg">
                CIN &amp; LLPIN
              </div>
              <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-[var(--fg-muted)]">
                Checker // Local
              </div>
            </div>
          </a>

          {/* Mobile Theme Toggle sits right across from logo */}
          <div className="sm:hidden">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <nav
            aria-label="Primary navigation"
            className="flex w-full items-center gap-1.5 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface-muted)] p-1 sm:w-auto"
          >
            <button
              type="button"
              onClick={() => onNavigate('validator')}
              aria-current={activeRoute === 'validator' ? 'page' : undefined}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all sm:flex-none sm:text-sm ${
                activeRoute === 'validator'
                  ? 'border-2 border-[var(--border-strong)] bg-[var(--secondary)] text-[var(--fg-on-secondary)] shadow-[2px_2px_0_0_var(--accent)]'
                  : 'border-2 border-transparent text-[var(--fg-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <Building2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              Validator
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reference')}
              aria-current={activeRoute === 'reference' ? 'page' : undefined}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all sm:flex-none sm:text-sm ${
                activeRoute === 'reference'
                  ? 'border-2 border-[var(--border-strong)] bg-[var(--secondary)] text-[var(--fg-on-secondary)] shadow-[2px_2px_0_0_var(--accent)]'
                  : 'border-2 border-transparent text-[var(--fg-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              Reference Guide
            </button>
          </nav>

          {/* Desktop Theme Toggle */}
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
