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
  revealKey: number;
  onCopyResults: () => void;
  onDownloadCsv: () => void;
}

export function ResultsView({
  batch,
  revealKey,
  onCopyResults,
  onDownloadCsv,
}: ResultsViewProps) {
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

  const filterPills: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: summary.totalChecked },
    { key: 'valid', label: 'Valid', count: summary.validCount },
    { key: 'invalid', label: 'Invalid', count: summary.invalidCount },
    { key: 'cin', label: 'CIN', count: summary.cinCount },
    { key: 'llp', label: 'LLP', count: summary.llpinCount },
    { key: 'duplicates', label: 'Duplicates', count: summary.duplicateCount },
    { key: 'warnings', label: 'Warnings', count: summary.warningCount },
  ];

  return (
    <section
      key={revealKey}
      aria-label="Validation results"
      className="results-reveal space-y-4"
    >
      {batch.truncated && (
        <div
          role="alert"
          className="rounded-xl border-2 border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] px-4 py-3 text-sm text-[var(--status-warn-fg)]"
        >
          Input exceeded the client-side safety limit. Only the first{' '}
          <strong className="tabular-nums">{batch.maxLinesLimit}</strong> lines were processed.
        </div>
      )}

      {/* Summary & Filters Card */}
      <div className="neo-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-[var(--fg-primary)] sm:text-xl">
              Validation Results
            </h2>
            <p className="font-mono text-xs text-[var(--fg-muted)] tabular-nums">
              {summary.totalChecked} identifier{summary.totalChecked === 1 ? '' : 's'} checked
              {summary.blankLinesSkipped > 0
                ? ` · ${summary.blankLinesSkipped} blank line${summary.blankLinesSkipped === 1 ? '' : 's'} skipped`
                : ''}
              {summary.duplicateCount > 0
                ? ` · ${summary.duplicateCount} duplicate${summary.duplicateCount === 1 ? '' : 's'} flagged`
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onCopyResults}
              className="neo-btn neo-btn-surface rounded-lg px-3 py-1.5 text-xs sm:text-sm"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy Results
            </button>
            <button
              type="button"
              onClick={onDownloadCsv}
              className="neo-btn neo-btn-secondary rounded-lg px-3.5 py-1.5 text-xs sm:text-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filter results" className="flex flex-wrap gap-1.5">
            {filterPills.map((pill) => {
              const active = filter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(pill.key)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1 font-mono text-xs font-bold transition-all ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--accent)] text-[var(--fg-on-accent)] shadow-[2px_2px_0_0_var(--shadow-color)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface-strong)] text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span className="tabular-nums opacity-85">{pill.count}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter results…"
              aria-label="Filter validation results"
              className="neo-input w-full rounded-lg py-1.5 pr-3 pl-9 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Results body */}
      {filteredResults.length === 0 ? (
        <div className="neo-card rounded-2xl p-8 text-center text-sm text-[var(--fg-muted)]">
          No results match the current filter.{' '}
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="cursor-pointer font-bold text-[var(--accent-text)] underline underline-offset-2"
          >
            Show all {summary.totalChecked} rows
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="neo-card hidden overflow-hidden rounded-2xl lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b-2 border-[var(--border-strong)] bg-[var(--secondary)] font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--fg-on-secondary)]">
                  <tr>
                    <th scope="col" className="w-10 px-3 py-3">
                      <span className="sr-only">Expand</span>
                    </th>
                    <th scope="col" className="min-w-[220px] px-3 py-3">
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
                    <th scope="col" className="min-w-[230px] px-3 py-3">
                      Validation Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[var(--border-subtle)]">
                  {filteredResults.map((result) => {
                    const isExpanded = expandedKeys.has(result.lineNumber);
                    const hasSegments = result.segments.length > 0;
                    return (
                      <Fragment key={result.lineNumber}>
                        <tr
                          className="align-top transition-colors"
                          style={{
                            backgroundColor: result.isValid
                              ? 'var(--bg-surface)'
                              : 'var(--status-invalid-bg)',
                          }}
                        >
                          <td className="px-3 py-3.5">
                            {hasSegments ? (
                              <button
                                type="button"
                                onClick={() => toggleExpanded(result.lineNumber)}
                                aria-expanded={isExpanded}
                                aria-label={`${isExpanded ? 'Collapse' : 'Expand'} breakdown for line ${result.lineNumber}`}
                                className="cursor-pointer rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-strong)] p-1 text-[var(--fg-primary)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--fg-on-accent)]"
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
                              <span className="mt-0.5 font-mono text-xs font-bold text-[var(--fg-muted)] tabular-nums">
                                {result.lineNumber}.
                              </span>
                              <div className="space-y-1">
                                <code
                                  className={`block font-mono text-xs font-bold text-[var(--fg-primary)] ${
                                    result.raw.length <= 28
                                      ? 'whitespace-nowrap'
                                      : 'max-w-[240px] break-all'
                                  }`}
                                >
                                  {result.raw}
                                </code>
                                <div className="flex flex-wrap gap-1">
                                  {result.wasNormalized && (
                                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--fg-primary)]">
                                      Normalized
                                    </span>
                                  )}
                                  {result.isDuplicate && (
                                    <span className="pill-warn rounded px-1.5 py-0.5 font-mono text-[10px] font-bold">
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
                          <td className="px-3 py-3.5 font-medium whitespace-nowrap text-[var(--fg-primary)]">
                            {result.entityType}
                          </td>
                          <td className="px-3 py-3.5 whitespace-nowrap">
                            <ListingBadge status={result.listingStatus} />
                          </td>
                          <td className="px-3 py-3.5 font-medium text-[var(--fg-primary)]">
                            <span
                              className={
                                result.state === 'Not encoded' || result.state === 'Unknown'
                                  ? 'text-[var(--fg-muted)]'
                                  : ''
                              }
                            >
                              {result.state}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 font-mono font-semibold whitespace-nowrap tabular-nums">
                            <span
                              className={
                                result.yearOfIncorporation === 'Not encoded' ||
                                result.yearOfIncorporation === 'Unknown'
                                  ? 'text-[var(--fg-muted)]'
                                  : 'text-[var(--fg-primary)]'
                              }
                            >
                              {result.yearOfIncorporation}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 font-medium">
                            <span
                              className={
                                result.companyType === 'Not applicable' ||
                                result.companyType === 'Unknown'
                                  ? 'text-[var(--fg-muted)]'
                                  : 'text-[var(--fg-primary)]'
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
                          <tr className="bg-[var(--bg-surface-muted)]">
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
                  className="neo-card rounded-2xl p-4"
                  style={{
                    backgroundColor: result.isValid
                      ? 'var(--bg-surface)'
                      : 'var(--status-invalid-bg)',
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--fg-muted)] tabular-nums">
                        <span>Line {result.lineNumber}</span>
                        {result.wasNormalized && (
                          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--fg-primary)]">
                            Normalized
                          </span>
                        )}
                        {result.isDuplicate && (
                          <span className="pill-warn rounded px-1.5 py-0.5 text-[10px] font-bold">
                            Dup of #{result.duplicateOfLine}
                          </span>
                        )}
                      </div>
                      <code className="block break-all font-mono text-sm font-bold text-[var(--fg-primary)]">
                        {result.raw}
                      </code>
                    </div>
                    <StatusBadge result={result} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t-2 border-[var(--border-subtle)] pt-3 text-xs">
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                        Entity Type
                      </dt>
                      <dd className="font-bold text-[var(--fg-primary)]">{result.entityType}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                        Listing
                      </dt>
                      <dd className="mt-0.5">
                        <ListingBadge status={result.listingStatus} />
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                        State
                      </dt>
                      <dd className="font-bold text-[var(--fg-primary)]">{result.state}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                        Year
                      </dt>
                      <dd className="font-mono font-bold text-[var(--fg-primary)] tabular-nums">
                        {result.yearOfIncorporation}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                        Company Type
                      </dt>
                      <dd className="font-bold text-[var(--fg-primary)]">{result.companyType}</dd>
                    </div>
                  </dl>

                  <div className="mt-3 border-t-2 border-[var(--border-subtle)] pt-3">
                    <IssuesList result={result} />
                  </div>

                  {hasSegments && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(result.lineNumber)}
                        aria-expanded={isExpanded}
                        className="inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-bold text-[var(--accent-text)] hover:underline"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isExpanded ? 'Hide' : 'View'} segment breakdown
                      </button>
                      {isExpanded && (
                        <div className="mt-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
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
        <span className="pill-valid inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Valid
        </span>
      ) : (
        <span className="pill-invalid inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Invalid
        </span>
      )}
      {result.warnings.length > 0 && (
        <span className="pill-warn inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold">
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
        className="pill-accent inline-flex rounded-md px-2 py-0.5 font-mono text-xs font-bold"
      >
        Listed
      </span>
    );
  }
  if (status === 'Unlisted') {
    return (
      <span
        title="Identifier-encoded status only; verify live exchange listing separately"
        className="inline-flex rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-strong)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--fg-primary)]"
      >
        Unlisted
      </span>
    );
  }
  return <span className="text-xs font-medium text-[var(--fg-muted)]">{status}</span>;
}

function IssuesList({ result }: { result: ValidationResult }) {
  if (result.errors.length === 0 && result.warnings.length === 0) {
    return (
      <p className="text-xs font-semibold text-[var(--status-valid-fg)]">
        Structurally valid {result.kind}. Official MCA existence/status not verified.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {result.errors.length > 0 && (
        <ul className="space-y-1">
          {result.errors.map((err, idx) => (
            <li
              key={`${err.code}-${idx}`}
              className="flex items-start gap-1.5 text-xs font-semibold text-[var(--status-invalid-fg)]"
            >
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{err.message}</span>
            </li>
          ))}
        </ul>
      )}
      {result.warnings.length > 0 && (
        <ul className="space-y-1">
          {result.warnings.map((warn, idx) => (
            <li
              key={`${warn.code}-${idx}`}
              className="flex items-start gap-1.5 text-xs font-semibold text-[var(--status-warn-fg)]"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{warn.message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
