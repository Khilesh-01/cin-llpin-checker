import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Copy, Eraser, ShieldCheck, Sparkles } from 'lucide-react';
import { CustomCursor } from './components/CustomCursor';
import { DisclaimerBanner } from './components/DisclaimerBanner';
import { EmptyState } from './components/EmptyState';
import { GlassShatterTransition } from './components/GlassShatterTransition';
import { Header, type ActiveRoute } from './components/Header';
import { HoldToResetButton } from './components/HoldToResetButton';
import { NotFoundView } from './components/NotFoundView';
import { ReferenceGuide } from './components/ReferenceGuide';
import { ResultsView } from './components/ResultsView';
import { TextDecode } from './components/TextDecode';
import {
  ValidationOverlay,
  type ValidationOverlayState,
} from './components/ValidationOverlay';
import { downloadCsvFile, resultsToTsv } from './utils/export';
import { prefersReducedMotion } from './utils/motion';
import {
  EXAMPLE_IDENTIFIERS,
  validateBatch,
  type BatchValidationOutput,
} from './validation';

const EXAMPLE_TEXT = EXAMPLE_IDENTIFIERS.map((item) => item.value).join('\n');

function resolveRouteFromLocation(): { route: ActiveRoute; rawPath: string } {
  if (typeof window === 'undefined') {
    return { route: 'validator', rawPath: '/' };
  }

  const hash = window.location.hash.replace(/^#/, '');
  if (hash === '/reference' || hash === 'reference') {
    return { route: 'reference', rawPath: '#/reference' };
  }
  if (hash && hash !== '/' && hash !== '/validator') {
    return { route: 'not-found', rawPath: `#${hash}` };
  }

  const pathname = window.location.pathname;
  if (pathname === '/' || pathname === '' || pathname === '/index.html' || pathname === '/validator') {
    return { route: 'validator', rawPath: '/' };
  }
  if (pathname === '/reference') {
    return { route: 'reference', rawPath: '/reference' };
  }

  return { route: 'not-found', rawPath: pathname };
}

function setDocumentMeta(title: string, description: string) {
  document.title = title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', description);

  if (typeof window !== 'undefined' && /^https?:/.test(window.location.protocol)) {
    const canonicalHref = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);
  }
}

export default function App() {
  const initialRoute = useMemo(() => resolveRouteFromLocation(), []);
  const [route, setRoute] = useState<ActiveRoute>(initialRoute.route);
  const [missingPath, setMissingPath] = useState(initialRoute.rawPath);
  const [shatterKey, setShatterKey] = useState(0);

  const [input, setInput] = useState('');
  const [batch, setBatch] = useState<BatchValidationOutput | null>(null);
  const [revealKey, setRevealKey] = useState(0);
  const [overlay, setOverlay] = useState<ValidationOverlayState>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const textareaId = useId();
  const hintId = useId();
  const toastTimerRef = useRef<number | null>(null);
  const copyrightYear = new Date().getFullYear();

  // Dynamic SEO title & meta description per view
  useEffect(() => {
    if (route === 'validator') {
      setDocumentMeta(
        'CIN & LLPIN Checker — Indian Corporate Identifier Validator',
        'Validate and decode Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs) locally in your browser using documented MCA rules.',
      );
    } else if (route === 'reference') {
      setDocumentMeta(
        'Reference Guide — CIN & LLPIN Checker',
        'Complete reference of documented Indian MCA CIN state codes, ROC jurisdictions, company classification codes, and LLPIN format rules.',
      );
    } else {
      setDocumentMeta(
        '404 Not Found — CIN & LLPIN Checker',
        'The requested route was not found in CIN & LLPIN Checker.',
      );
    }
  }, [route]);

  // Listen to browser back/forward and hash navigation
  useEffect(() => {
    const syncRoute = () => {
      const resolved = resolveRouteFromLocation();
      setRoute(resolved.route);
      setMissingPath(resolved.rawPath);
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const navigateTo = useCallback(
    (target: 'validator' | 'reference') => {
      if (target === route) return;
      if (!prefersReducedMotion()) {
        setShatterKey((k) => k + 1);
      }
      const nextHash = target === 'reference' ? '#/reference' : '#/';
      if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      setRoute(target);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    [route],
  );

  const lineStats = useMemo(() => {
    if (!input) return { total: 0, nonEmpty: 0 };
    const lines = input.split(/\r\n|\n|\r/);
    const nonEmpty = lines.filter((line) => line.trim().length > 0).length;
    return { total: lines.length, nonEmpty };
  }, [input]);

  const handleValidate = useCallback(
    (sourceText?: string, showOverlay = true) => {
      const textToValidate = sourceText ?? input;
      if (textToValidate.trim().length === 0) {
        setBatch(null);
        setOverlay(null);
        showToast('Enter at least one CIN or LLPIN to validate.', 'error');
        return;
      }

      // Run actual validation synchronously FIRST
      const output = validateBatch(textToValidate);
      setBatch(output);
      setRevealKey((k) => k + 1);

      const { validCount, invalidCount, totalChecked } = output.summary;

      if (!showOverlay || prefersReducedMotion()) {
        if (invalidCount === 0) {
          showToast(`All ${validCount} identifier(s) structurally valid.`);
        } else if (validCount === 0) {
          showToast(`0 valid · ${invalidCount} invalid identifier(s).`, 'error');
        } else {
          showToast(`${validCount} valid · ${invalidCount} invalid of ${totalChecked}.`);
        }
        return;
      }

      if (invalidCount === 0 && validCount > 0) {
        setOverlay({
          tone: 'success',
          headline: `${validCount} Valid`,
          detail: `All ${totalChecked} identifier${totalChecked === 1 ? '' : 's'} passed structural rules.`,
        });
      } else if (validCount === 0) {
        setOverlay({
          tone: 'error',
          headline: `${invalidCount} Invalid`,
          detail: `0 of ${totalChecked} passed structural rules. Inspect errors below.`,
        });
      } else {
        setOverlay({
          tone: 'partial',
          headline: `${validCount} Valid · ${invalidCount} Invalid`,
          detail: `${totalChecked} checked — review flagged rows below.`,
        });
      }
    },
    [input, showToast],
  );

  const handleClear = useCallback(() => {
    setInput('');
  }, []);

  const handleConfirmReset = useCallback(() => {
    setInput('');
    setBatch(null);
    setOverlay(null);
    showToast('Input and results cleared.');
  }, [showToast]);

  const handleLoadExamples = useCallback(() => {
    setInput(EXAMPLE_TEXT);
    handleValidate(EXAMPLE_TEXT, false);
    showToast(`Loaded ${EXAMPLE_IDENTIFIERS.length} example identifiers.`);
  }, [handleValidate, showToast]);

  const handleCopyResults = useCallback(async () => {
    if (!batch || batch.results.length === 0) {
      showToast('No results to copy yet. Click Validate first.', 'error');
      return;
    }

    const tsv = resultsToTsv(batch.results);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(tsv);
      } else {
        const helper = document.createElement('textarea');
        helper.value = tsv;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(`Copied ${batch.results.length} row(s) to clipboard.`);
    } catch {
      showToast('Could not access clipboard. Try Download CSV instead.', 'error');
    }
  }, [batch, showToast]);

  const handleDownloadCsv = useCallback(() => {
    if (!batch || batch.results.length === 0) {
      showToast('No results to download yet.', 'error');
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(batch.results, `cin-llpin-validation-${stamp}.csv`);
    showToast(`Downloaded CSV with ${batch.results.length} row(s).`);
  }, [batch, showToast]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-main)] text-[var(--fg-primary)] transition-colors duration-200">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <CustomCursor />
      <GlassShatterTransition
        transitionKey={shatterKey}
        onComplete={() => setShatterKey(0)}
      />
      <ValidationOverlay
        state={overlay}
        onDismiss={() => setOverlay(null)}
      />

      <Header activeRoute={route} onNavigate={navigateTo} />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-3.5 py-5 sm:px-6 sm:py-7 lg:px-8"
      >
        <DisclaimerBanner />

        {route === 'validator' && (
          <>
            {/* Expressive Display Hero */}
            <section aria-label="Introduction" className="space-y-3 py-1 sm:py-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                <span className="pill-accent rounded-full px-2.5 py-0.5">
                  01 // MCA STRUCTURAL CHECK
                </span>
                <span className="text-[var(--fg-muted)]">ZERO UPLOAD · CLIENT-SIDE</span>
              </div>
              <h1
                aria-label="CIN & LLPIN Checker"
                className="hero-title text-[var(--fg-primary)]"
              >
                <TextDecode text="CIN & LLPIN" durationMs={560} triggerKey="main-hero" />
                <span className="text-[var(--accent)]">.</span>{' '}
                <span className="block text-[0.58em] font-bold tracking-tight text-[var(--fg-secondary)] sm:inline">
                  CHECKER
                </span>
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
                Bulk-validate and decode Indian Corporate Identity Numbers and LLP Identification
                Numbers instantly with component-level diagnostics and formula-safe CSV export.
              </p>
              <div className="editorial-rule" aria-hidden="true" />
            </section>

            {/* Input Card */}
            <section
              aria-label="Identifier input"
              className="neo-card rounded-2xl p-4 sm:p-6"
            >
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor={textareaId}
                  className="text-sm font-bold text-[var(--fg-primary)]"
                >
                  Enter CINs and/or LLPINs (one per line)
                </label>
                <span className="font-mono text-xs font-semibold text-[var(--fg-muted)] tabular-nums">
                  {lineStats.nonEmpty} identifier{lineStats.nonEmpty === 1 ? '' : 's'}
                  {lineStats.total > lineStats.nonEmpty
                    ? ` · ${lineStats.total - lineStats.nonEmpty} blank line${
                        lineStats.total - lineStats.nonEmpty === 1 ? '' : 's'
                      }`
                    : ''}
                </span>
              </div>

              <textarea
                id={textareaId}
                aria-describedby={hintId}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleValidate();
                  }
                }}
                rows={6}
                spellCheck={false}
                autoCapitalize="characters"
                autoComplete="off"
                placeholder={`L22210MH1995PLC084781\nU72900DL2019OPC345678\nAAA-0001\naas-2513`}
                className="neo-input w-full resize-y rounded-xl px-3.5 py-3 font-mono text-sm leading-relaxed"
              />

              <p id={hintId} className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                Supports mixed CINs and LLPINs, bulk lists, blank lines, duplicates, lowercase
                input, and leading/trailing spaces. Meaningful internal characters (spaces, missing
                hyphens) are preserved and flagged. Shortcut:{' '}
                <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--fg-primary)]">
                  Ctrl
                </kbd>
                +
                <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--fg-primary)]">
                  Enter
                </kbd>
                .
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleValidate()}
                    className="neo-btn neo-btn-accent rounded-xl px-5 py-2.5 text-sm"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Validate
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={input.length === 0}
                    className="neo-btn neo-btn-surface rounded-xl px-3.5 py-2 text-xs sm:text-sm"
                  >
                    <Eraser className="h-4 w-4" aria-hidden="true" />
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyResults}
                    disabled={!batch || batch.results.length === 0}
                    className="neo-btn neo-btn-surface rounded-xl px-3.5 py-2 text-xs sm:text-sm"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Results
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLoadExamples}
                    className="neo-btn neo-btn-secondary rounded-xl px-3.5 py-2 text-xs sm:text-sm"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Examples
                  </button>
                  <HoldToResetButton
                    disabled={input.length === 0 && batch === null}
                    onConfirmReset={handleConfirmReset}
                  />
                </div>
              </div>
            </section>

            {/* Results or Empty State */}
            {batch ? (
              <ResultsView
                batch={batch}
                revealKey={revealKey}
                onCopyResults={handleCopyResults}
                onDownloadCsv={handleDownloadCsv}
              />
            ) : (
              <EmptyState onLoadExamples={handleLoadExamples} />
            )}
          </>
        )}

        {route === 'reference' && <ReferenceGuide />}

        {route === 'not-found' && (
          <NotFoundView
            missingPath={missingPath}
            onGoHome={() => navigateTo('validator')}
            onGoReference={() => navigateTo('reference')}
          />
        )}
      </main>

      <footer className="mt-10 border-t-2 border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3.5 py-5 text-xs text-[var(--fg-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium">
            &copy; {copyrightYear}{' '}
            <strong className="font-bold text-[var(--fg-primary)]">CIN &amp; LLPIN Checker</strong> ·
            Structural validation based on documented MCA rules.
          </p>
          <p className="font-mono text-[11px]">
            No data leaves your browser · No backend · No API keys
          </p>
        </div>
      </footer>

      {/* Accessible toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-bold shadow-[4px_4px_0_0_var(--shadow-color)] ${
            toast.tone === 'success'
              ? 'border-[var(--border-strong)] bg-[var(--secondary)] text-[var(--fg-on-secondary)]'
              : 'border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] text-[var(--status-invalid-fg)]'
          }`}
        >
          {toast.tone === 'success' && (
            <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
