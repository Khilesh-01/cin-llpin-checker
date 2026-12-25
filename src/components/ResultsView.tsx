import { Fragment, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Search,
  XCircle,
} from 'lucide-react';
import type { BatchValidationOutput, ValidationResult } from '../validation/types';
import { SegmentBreakdown } from './SegmentBreakdown';

type FilterKey = 'all' | 'valid' | 'invalid' | 'cin' | 'llp' | 'duplicates' | 'warnings';

interface ResultsViewProps {
  batch: BatchValidationOutput;
  onCopyResults: () => void;
  onDownloadCsv: () => void;
}

export function ResultsView({ batch, onCopyResults, onDownloadCsv }: ResultsViewProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [query, setQuery] = useState('');
  const [expandedKeys, setExpandedKeys] = useState<Set<number>>(new Set());

  const { results, summary } = batch;

  const filteredResults = useMemo(() => {
    const q = query.trim().toUpperCase();
    return results.filter((r) => {
      if (filter === 'valid' && !r.isValid) return false;
      if (filter === 'invalid' && r.isValid) return false;
      if (filter === 'cin' && r.kind !== 'CIN') return false;
      if (filter === 'llp' && r.kind !== 'LLPIN') return false;
      if (filter === 'duplicates' && !r.isDuplicate) return false;
      if (filter === 'warnings' && r.warnings.length === 0) return false;

      if (q.length > 0) {
        const haystack = [
          r.raw,
          r.normalized,
          r.state,
          r.companyType,
          r.yearOfIncorporation,
          r.entityType,
          r.listingStatus,
          ...r.errors.map((e) => e.message),
          ...r.warnings.map((w) => w.message),
        ]
          .join(' ')
          .toUpperCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [results, filter, query]);

  const toggleExpanded = (lineNumber: number) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(lineNumber)) {
        next.delete(lineNumber);
      } else {
        next.add(lineNumber);
      }
      return next;
    });
  };

  const filterPills: { key: FilterKey; label: string; count: number; accent: string }[] = [
    { key: 'all', label: 'All', count: summary.totalChecked, accent: 'slate' },
    { key: 'valid', label: 'Valid', count: summary.validCount, accent: 'emerald' },
    { key: 'invalid', label: 'Invalid', count: summary.invalidCount, accent: 'rose' },
    { key: 'cin', label: 'CIN', count: summary.cinCount, accent: 'indigo' },
    { key: 'llp', label: 'LLP', count: summary.llpinCount, accent: 'sky' },
    { key: 'duplicates', label: 'Duplicates', count: summary.duplicateCount, accent: 'amber' },
    { key: 'warnings', label: 'Warnings', count: summary.warningCount, accent: 'amber' },
  ];

  const getPillClass = (key: FilterKey, accent: string) => {
    const active = filter === key;
    if (active) {
      if (accent === 'emerald') return 'border-emerald-700 bg-emerald-700 text-white';
      if (accent === 'rose') return 'border-rose-700 bg-rose-700 text-white';
      if (accent === 'indigo') return 'border-indigo-700 bg-indigo-700 text-white';
      if (accent === 'sky') return 'border-sky-700 bg-sky-700 text-white';
      if (accent === 'amber') return 'border-amber-600 bg-amber-600 text-white';
      return 'border-slate-900 bg-slate-900 text-white';
    }
    return 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
  };

  return (
    <section aria-label="Validation results" className="space-y-4">
      {batch.truncated && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          Input exceeded the client-side safety limit. Only the first{' '}
          <strong className="tabular-nums">{batch.maxLinesLimit}</strong> lines were processed.
        </div>
      )}

      {/* Summary Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Validation Results
            </h2>
            <p className="text-xs text-slate-600 tabular-nums">
              {summary.totalChecked} identifier{summary.totalChecked === 1 ? '' : 's'} checked
              {summary.blankLinesSkipped > 0
                ? ` · ${summary.blankLinesSkipped} blank line${summary.blankLinesSkipped === 1 ? '' : 's'} skipped`
                : ''}
              {summary.duplicateCount > 0
                ? ` · ${summary.duplicateCount} duplicate${summary.duplicateCount === 1 ? '' : 's'} flagged`
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCopyResults}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy Results
            </button>
            <button
              type="button"
              onClick={onDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download CSV
            </button>
          </div>
        </div>

        {/* Filter pills + search */}
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filter results" className="flex flex-wrap gap-1.5">
            {filterPills.map((pill) => (
              <button
                key={pill.key}
                type="button"
                aria-pressed={filter === pill.key}
                onClick={() => setFilter(pill.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${getPillClass(
                  pill.key,
                  pill.accent,
                )}`}
              >
                <span>{pill.label}</span>
                <span className="tabular-nums opacity-80">{pill.count}</span>
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter results…"
              aria-label="Filter validation results"
              className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Results body */}
      {filteredResults.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-xs">
          No results match the current filter.{' '}
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="font-medium text-indigo-700 underline underline-offset-2 hover:text-indigo-900"
          >
            Show all {summary.totalChecked} rows
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th scope="col" className="w-10 px-3 py-3">
                      <span className="sr-only">Expand</span>
                    </th>
                    <th scope="col" className="min-w-[215px] px-3 py-3">
                      Original Identifier
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Status
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Entity
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Listing
                    </th>
                    <th scope="col" className="px-3 py-3">
                      State
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Year
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Company Type
                    </th>
                    <th scope="col" className="min-w-[240px] px-3 py-3">
                      Validation Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredResults.map((result) => {
                    const isExpanded = expandedKeys.has(result.lineNumber);
                    const hasSegments = result.segments.length > 0;
                    return (
                      <Fragment key={result.lineNumber}>
                        <tr
                          className={`align-top transition-colors ${
                            result.isValid
                              ? 'bg-white hover:bg-slate-50/80'
                              : 'bg-rose-50/30 hover:bg-rose-50/60'
                          }`}
                        >
                          <td className="px-3 py-3.5">
                            {hasSegments ? (
                              <button
                                type="button"
                                onClick={() => toggleExpanded(result.lineNumber)}
                                aria-expanded={isExpanded}
                                aria-label={`${isExpanded ? 'Collapse' : 'Expand'} breakdown for line ${result.lineNumber}`}
                                className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>
                            ) : (
                              <span className="inline-block w-6" />
                            )}
                          </td>
                          <td className="px-3 py-3.5">
                            <div className="flex items-start gap-2">
                              <span className="mt-0.5 text-xs text-slate-400 tabular-nums">
                                {result.lineNumber}.
                              </span>
                              <div className="space-y-1">
                                <code
                                  className={`block font-mono text-xs font-semibold text-slate-900 ${
                                    result.raw.length <= 28
                                      ? 'whitespace-nowrap'
                                      : 'max-w-[240px] break-all'
                                  }`}
                                >
                                  {result.raw}
                                </code>
                                <div className="flex flex-wrap gap-1">
                                  {result.wasNormalized && (
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                      Normalized
                                    </span>
                                  )}
                                  {result.isDuplicate && (
                                    <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                                      Duplicate of #{result.duplicateOfLine}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap">
                            <StatusBadge result={result} />
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap text-slate-800">
                            {result.entityType}
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap">
                            <ListingBadge status={result.listingStatus} />
                          </td>
                          <td className="px-3 py-3.5 text-slate-800">
                            <span
                              className={
                                result.state === 'Not encoded' || result.state === 'Unknown'
                                  ? 'text-slate-500'
                                  : ''
                              }
                            >
                              {result.state}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap tabular-nums">
                            <span
                              className={
                                result.yearOfIncorporation === 'Not encoded' ||
                                result.yearOfIncorporation === 'Unknown'
                                  ? 'text-slate-500'
                                  : 'text-slate-800'
                              }
                            >
                              {result.yearOfIncorporation}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            <span
                              className={
                                result.companyType === 'Not applicable' ||
                                result.companyType === 'Unknown'
                                  ? 'text-slate-500'
                                  : 'text-slate-800'
                              }
                            >
                              {result.companyType}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            <IssuesList result={result} />
                          </td>
                        </tr>
                        {isExpanded && hasSegments && (
                          <tr className="bg-slate-50/90">
                            <td colSpan={9} className="px-6 py-4">
                              <SegmentBreakdown result={result} />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="space-y-3 lg:hidden">
            {filteredResults.map((result) => {
              const isExpanded = expandedKeys.has(result.lineNumber);
              const hasSegments = result.segments.length > 0;
              return (
                <article
                  key={result.lineNumber}
                  className={`rounded-2xl border p-4 shadow-xs ${
                    result.isValid
                      ? 'border-slate-200 bg-white'
                      : 'border-rose-200 bg-rose-50/30'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                        <span>Line {result.lineNumber}</span>
                        {result.wasNormalized && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            Normalized
                          </span>
                        )}
                        {result.isDuplicate && (
                          <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                            Dup of #{result.duplicateOfLine}
                          </span>
                        )}
                      </div>
                      <code className="block break-all font-mono text-sm font-semibold text-slate-900">
                        {result.raw}
                      </code>
                    </div>
                    <StatusBadge result={result} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-200/80 pt-3 text-xs">
                    <div>
                      <dt className="text-slate-500">Entity Type</dt>
                      <dd className="font-medium text-slate-900">{result.entityType}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Listing Status</dt>
                      <dd className="mt-0.5">
                        <ListingBadge status={result.listingStatus} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">State</dt>
                      <dd className="font-medium text-slate-900">{result.state}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Year</dt>
                      <dd className="font-medium text-slate-900 tabular-nums">
                        {result.yearOfIncorporation}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-slate-500">Company Type</dt>
                      <dd className="font-medium text-slate-900">{result.companyType}</dd>
                    </div>
                  </dl>

                  <div className="mt-3 border-t border-slate-200/80 pt-3">
                    <IssuesList result={result} />
                  </div>

                  {hasSegments && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(result.lineNumber)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-900"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isExpanded ? 'Hide' : 'View'} segment breakdown
                      </button>
                      {isExpanded && (
                        <div className="mt-3 rounded-xl bg-slate-50 p-3">
                          <SegmentBreakdown result={result} />
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function StatusBadge({ result }: { result: ValidationResult }) {
  return (
    <div className="flex flex-col items-start gap-1">
      {result.isValid ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Valid
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Invalid
        </span>
      )}
      {result.warnings.length > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          {result.warnings.length} note{result.warnings.length === 1 ? '' : 's'}
        </span>
      )}
    </div>
  );
}

function ListingBadge({ status }: { status: ValidationResult['listingStatus'] }) {
  if (status === 'Listed') {
    return (
      <span
        title="Identifier-encoded status only; verify live exchange listing separately"
        className="inline-flex rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-800"
      >
        Listed
      </span>
    );
  }
  if (status === 'Unlisted') {
    return (
      <span
        title="Identifier-encoded status only; verify live exchange listing separately"
        className="inline-flex rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
      >
        Unlisted
      </span>
    );
  }
  return <span className="text-xs text-slate-500">{status}</span>;
}

function IssuesList({ result }: { result: ValidationResult }) {
  if (result.errors.length === 0 && result.warnings.length === 0) {
    return (
      <p className="text-xs text-emerald-700">
        Structurally valid {result.kind}. Official MCA existence/status not verified.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {result.errors.length > 0 && (
        <ul className="space-y-1">
          {result.errors.map((err, idx) => (
            <li key={`${err.code}-${idx}`} className="flex items-start gap-1.5 text-xs text-rose-800">
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
              <span>{err.message}</span>
            </li>
          ))}
        </ul>
      )}
      {result.warnings.length > 0 && (
        <ul className="space-y-1">
          {result.warnings.map((warn, idx) => (
            <li key={`${warn.code}-${idx}`} className="flex items-start gap-1.5 text-xs text-amber-900">
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <span>{warn.message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
