import type { MouseEvent } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import type { ImpactOrigin } from './Header';
import { TextDecode } from './TextDecode';

interface NotFoundViewProps {
  missingPath: string;
  onGoHome: (origin?: ImpactOrigin) => void;
  onGoReference: (origin?: ImpactOrigin) => void;
}

function getOrigin(event: MouseEvent<HTMLElement>): ImpactOrigin {
  if (typeof window === 'undefined' || (event.clientX === 0 && event.clientY === 0)) {
    return { x: 50, y: 55 };
  }
  return {
    x: Math.round((event.clientX / Math.max(1, window.innerWidth)) * 1000) / 10,
    y: Math.round((event.clientY / Math.max(1, window.innerHeight)) * 1000) / 10,
  };
}

export function NotFoundView({
  missingPath,
  onGoHome,
  onGoReference,
}: NotFoundViewProps) {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="py-12 text-center sm:py-20"
    >
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.26em] text-[var(--accent-text)]">
        Status // Unregistered Route
      </p>
      <h1
        id="not-found-heading"
        aria-label="404"
        className="font-display mt-4 text-[clamp(5rem,20vw,12rem)] leading-none font-black tracking-tighter text-[var(--fg-primary)]"
      >
        <TextDecode text="404" durationMs={2200} triggerKey={missingPath} />
      </h1>
      <h2 className="hero-sub mt-3 text-[var(--fg-primary)]">
        Entity not found in this registry.
      </h2>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
        The route{' '}
        <code className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 font-mono text-xs text-[var(--fg-primary)]">
          {missingPath || '/unknown'}
        </code>{' '}
        does not exist in CIN &amp; LLPIN Checker.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={(e) => onGoHome(getOrigin(e))}
          className="cin-btn cin-btn-accent px-6 py-3"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Validator
        </button>
        <button
          type="button"
          onClick={(e) => onGoReference(getOrigin(e))}
          className="cin-btn cin-btn-soft px-6 py-3"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Reference Guide
        </button>
      </div>
    </section>
  );
}
