import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eraser,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DisclaimerBanner } from './components/DisclaimerBanner';
import { EmptyState } from './components/EmptyState';
import { Header, type ActiveTab } from './components/Header';
import { ReferenceGuide } from './components/ReferenceGuide';
import { ResultsView } from './components/ResultsView';
import { downloadCsvFile, resultsToTsv } from './utils/export';
import {
  EXAMPLE_IDENTIFIERS,
  validateBatch,
  type BatchValidationOutput,
} from './validation';

const EXAMPLE_TEXT = EXAMPLE_IDENTIFIERS.map((item) => item.value).join('\n');

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('validator');
  const [input, setInput] = useState('');
  const [batch, setBatch] = useState<BatchValidationOutput | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);
  const textareaId = useId();
  const hintId = useId();
  const toastTimerRef = useRef<number | null>(null);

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

  const lineStats = useMemo(() => {
    if (!input) return { total: 0, nonEmpty: 0 };
    const lines = input.split(/\r\n|\n|\r/);
    const nonEmpty = lines.filter((line) => line.trim().length > 0).length;
    return { total: lines.length, nonEmpty };
  }, [input]);

  const handleValidate = useCallback(
    (sourceText?: string) => {
      const textToValidate = sourceText ?? input;
      if (textToValidate.trim().length === 0) {
        setBatch(null);
        showToast('Enter at least one CIN or LLPIN to validate.', 'error');
        return;
      }
      const output = validateBatch(textToValidate);
      setBatch(output);
    },
    [input, showToast],
  );

  const handleClear = useCallback(() => {
    setInput('');
  }, []);

  const handleReset = useCallback(() => {
    setInput('');
    setBatch(null);
    setActiveTab('validator');
  }, []);

  const handleLoadExamples = useCallback(() => {
    setInput(EXAMPLE_TEXT);
    setBatch(validateBatch(EXAMPLE_TEXT));
    showToast(`Loaded ${EXAMPLE_IDENTIFIERS.length} example identifiers.`);
  }, [showToast]);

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
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <DisclaimerBanner />

        {activeTab === 'validator' ? (
          <>
            {/* Input Card */}
            <section
              aria-label="Identifier input"
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
            >
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor={textareaId}
                  className="text-sm font-semibold text-slate-900"
                >
                  Enter CINs and/or LLPINs (one per line)
                </label>
                <span className="text-xs text-slate-500 tabular-nums">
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
                rows={7}
                spellCheck={false}
                autoCapitalize="characters"
                autoComplete="off"
                placeholder={`L22210MH1995PLC084781\nU72900DL2019OPC345678\nAAA-0001\naas-2513`}
                className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-3 font-mono text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />

              <p id={hintId} className="mt-2 text-xs text-slate-500">
                Supports mixed CINs and LLPINs, bulk lists, blank lines, duplicates, lowercase
                input, and leading/trailing spaces. Meaningful internal characters (such as spaces
                or missing hyphens) are preserved and flagged—never silently altered. Press{' '}
                <kbd className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 font-mono text-[10px]">
                  Ctrl
                </kbd>
                +
                <kbd className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 font-mono text-[10px]">
                  Enter
                </kbd>{' '}
                to validate.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleValidate()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Validate
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={input.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Eraser className="h-4 w-4" aria-hidden="true" />
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyResults}
                    disabled={!batch || batch.results.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Results
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLoadExamples}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                    Examples
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={input.length === 0 && batch === null}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>
            </section>

            {/* Results or Empty State */}
            {batch ? (
              <ResultsView
                batch={batch}
                onCopyResults={handleCopyResults}
                onDownloadCsv={handleDownloadCsv}
              />
            ) : (
              <EmptyState onLoadExamples={handleLoadExamples} />
            )}
          </>
        ) : (
          <ReferenceGuide />
        )}
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            CIN &amp; LLPIN Checker · Structural validation based on documented MCA identifier rules.
          </p>
          <p>No data leaves your browser · No backend · No API keys required.</p>
        </div>
      </footer>

      {/* Accessible toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-lg ${
            toast.tone === 'success'
              ? 'border-emerald-200 bg-slate-900 text-white'
              : 'border-rose-300 bg-rose-700 text-white'
          }`}
        >
          {toast.tone === 'success' && <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
