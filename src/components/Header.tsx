import { BookOpen, Building2, ShieldCheck } from 'lucide-react';

export type ActiveTab = 'validator' | 'reference';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                CIN &amp; LLPIN Checker
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Client-side
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Structural validator &amp; decoder for Indian MCA company and LLP identifiers
            </p>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onTabChange('validator')}
            aria-current={activeTab === 'validator' ? 'page' : undefined}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
              activeTab === 'validator'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            Validator
          </button>
          <button
            type="button"
            onClick={() => onTabChange('reference')}
            aria-current={activeTab === 'reference' ? 'page' : undefined}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
              activeTab === 'reference'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Reference Guide
          </button>
        </nav>
      </div>
    </header>
  );
}
