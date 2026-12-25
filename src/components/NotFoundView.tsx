import { ArrowLeft, BookOpen } from 'lucide-react';
import { TextDecode } from './TextDecode';

interface NotFoundViewProps {
  missingPath: string;
  onGoHome: () => void;
  onGoReference: () => void;
}

export function NotFoundView({
  missingPath,
  onGoHome,
  onGoReference,
}: NotFoundViewProps) {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="neo-card rounded-2xl px-6 py-12 text-center sm:px-10 sm:py-16"
    >
      <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-text)]">
        STATUS // UNREGISTERED ROUTE
      </p>
      <h1
        id="not-found-heading"
        className="font-display mt-3 text-[clamp(4.5rem,18vw,9.5rem)] leading-none font-extrabold tracking-tighter text-[var(--fg-primary)]"
      >
        <TextDecode text="404" durationMs={520} triggerKey={missingPath} />
      </h1>
      <h2 className="font-display mt-2 text-xl font-bold text-[var(--fg-primary)] sm:text-2xl">
        Entity not found in this registry.
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
        The route{' '}
        <code className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-mono text-xs text-[var(--fg-primary)]">
          {missingPath || '/unknown'}
        </code>{' '}
        does not exist in CIN &amp; LLPIN Checker. Jump back to the validator or inspect our MCA
        reference tables.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onGoHome}
          className="neo-btn neo-btn-accent rounded-xl px-5 py-2.5 text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Validator
        </button>
        <button
          type="button"
          onClick={onGoReference}
          className="neo-btn neo-btn-surface rounded-xl px-5 py-2.5 text-sm"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Reference Guide
        </button>
      </div>
    </section>
  );
}
