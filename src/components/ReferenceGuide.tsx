import { useMemo, useState } from 'react';
import { ExternalLink, Search, ShieldAlert } from 'lucide-react';
import { COMPANY_TYPES_LIST, STATE_CODES_LIST } from '../validation/constants';
import { TextDecode } from './TextDecode';

const STATUS_BADGE: Record<string, string> = {
  active: 'pill-valid',
  legacy: 'pill-warn',
  alternate: 'pill-accent',
  'sub-roc': 'border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] text-[var(--fg-primary)]',
};

export function ReferenceGuide() {
  const [stateFilter, setStateFilter] = useState('');

  const filteredStates = useMemo(() => {
    const q = stateFilter.trim().toLowerCase();
    if (!q) return STATE_CODES_LIST;
    return STATE_CODES_LIST.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.status.toLowerCase().includes(q) ||
        (s.note ?? '').toLowerCase().includes(q),
    );
  }, [stateFilter]);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Expressive Open Hero */}
      <section className="space-y-5 py-4 sm:py-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.26em] text-[var(--accent-text)]">
          02 // MCA RULEBOOK
        </p>
        <h1 aria-label="Reference Guide" className="hero-mega text-[var(--fg-primary)]">
          <TextDecode text="Reference Guide" durationMs={2450} triggerKey="ref-hero" />
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
          Complete breakdown of documented Ministry of Corporate Affairs (MCA) formats, active and
          legacy state/ROC codes, company classifications, and verification boundaries.
        </p>
        <div className="organic-divider mt-4" aria-hidden="true" />
      </section>

      {/* Format Cards */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="organic-surface space-y-5 p-6 sm:p-9">
          <h2 className="hero-sub text-[var(--fg-primary)]">
            CIN Format
          </h2>
          <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
            21-character alphanumeric identifier allotted by the MCA to companies registered under
            the Companies Act.
          </p>
          <div className="overflow-x-auto">
            <code className="inline-block rounded-full bg-[var(--secondary)] px-5 py-2.5 font-mono text-xs font-bold tracking-wider whitespace-nowrap text-[var(--fg-on-secondary)]">
              [L|U][5-digit NIC][2-letter State][YYYY][3-letter Type][6-digit Seq]
            </code>
          </div>
          <ul className="space-y-2 text-sm text-[var(--fg-primary)]">
            <li>
              <strong className="font-semibold">Pos 1:</strong> Listing status (
              <code className="font-mono text-xs font-bold">L</code> Listed,{' '}
              <code className="font-mono text-xs font-bold">U</code> Unlisted) at MCA allotment.
            </li>
            <li>
              <strong className="font-semibold">Pos 2–6:</strong> 5-digit National Industrial
              Classification (NIC) code.
            </li>
            <li>
              <strong className="font-semibold">Pos 7–8:</strong> 2-letter State, UT, or sub-ROC
              jurisdiction code.
            </li>
            <li>
              <strong className="font-semibold">Pos 9–12:</strong> 4-digit year of incorporation
              (1850 to current year).
            </li>
            <li>
              <strong className="font-semibold">Pos 13–15:</strong> 3-letter company classification
              / ownership code.
            </li>
            <li>
              <strong className="font-semibold">Pos 16–21:</strong> 6-digit sequential ROC
              registration number (<code className="font-mono text-xs font-bold">000001</code>–
              <code className="font-mono text-xs font-bold">999999</code>).
            </li>
          </ul>
        </section>

        <section className="organic-surface space-y-5 p-6 sm:p-9">
          <h2 className="hero-sub text-[var(--fg-primary)]">
            LLPIN Format
          </h2>
          <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
            8-character identifier (including the hyphen) allotted to domestic Limited Liability
            Partnerships under the LLP Act, 2008.
          </p>
          <div>
            <code className="inline-block rounded-full bg-[var(--secondary)] px-5 py-2.5 font-mono text-sm font-bold tracking-widest text-[var(--fg-on-secondary)]">
              AAA-0001
            </code>
          </div>
          <ul className="space-y-2 text-sm text-[var(--fg-primary)]">
            <li>
              <strong className="font-semibold">Pos 1–3:</strong> 3 uppercase ASCII letters
              (sequential series prefix, e.g., <code className="font-mono text-xs font-bold">AAA</code>).
            </li>
            <li>
              <strong className="font-semibold">Pos 4:</strong> Mandatory hyphen separator (
              <code className="font-mono text-xs font-bold">-</code>).
            </li>
            <li>
              <strong className="font-semibold">Pos 5–8:</strong> 4-digit sequential numeric code
              (<code className="font-mono text-xs font-bold">0001</code>–
              <code className="font-mono text-xs font-bold">9999</code>).
            </li>
          </ul>
          <p className="border-l-2 border-[var(--accent)] pl-4 text-xs leading-relaxed text-[var(--fg-muted)]">
            Unlike CINs, LLPINs do <strong>not</strong> encode listing status, state, year of
            incorporation, or company classification. Foreign LLPINs (FLLPIN, e.g.,{' '}
            <code className="font-mono font-semibold">F00001</code>) are outside scope.
          </p>
        </section>
      </div>

      {/* Limitations (open accent bar, no heavy box) */}
      <section className="flex items-start gap-4 border-l-2 border-[var(--status-warn-border)] pl-5 text-sm text-[var(--fg-primary)]">
        <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-[var(--status-warn-fg)]" aria-hidden="true" />
        <div className="space-y-3">
          <h2 className="hero-sub text-[var(--fg-primary)]">
            Known Limitations &amp; Official Verification
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--fg-muted)]">
            <li>
              No public, unauthenticated, CORS-enabled MCA API exists for real-time Master Data
              lookup. This tool performs <strong>client-side structural validation only</strong>.
            </li>
            <li>
              A structurally valid identifier does not guarantee existence, active status, or
              absence of strike-off/amalgamation.
            </li>
            <li>
              CIN listing status (<code className="font-mono text-xs font-semibold">L</code>/
              <code className="font-mono text-xs font-semibold">U</code>) may lag live NSE/BSE
              listing, delisting, or suspension events.
            </li>
            <li>
              Specific NIC industry descriptions are intentionally not inferred across historical
              NIC revisions (1987, 1998, 2004, 2008).
            </li>
          </ul>
          <p className="text-xs text-[var(--fg-muted)]">
            Authoritative lookup:{' '}
            <a
              href="https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-cin.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)] underline underline-offset-4 hover:opacity-80"
            >
              MCA V3 Portal — Find CIN / Company Master Data
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </p>
        </div>
      </section>

      {/* Company Classifications Table */}
      <section className="organic-surface overflow-hidden">
        <div className="border-b border-[var(--border-subtle)] px-6 py-6 sm:px-8">
          <h2 className="hero-sub text-[var(--fg-primary)]">
            CIN Company Classification Codes
          </h2>
          <p className="mt-1 font-mono text-xs text-[var(--fg-muted)]">
            Positions 13–15 · 13 documented codes
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
              <tr>
                <th scope="col" className="px-6 py-3.5 sm:px-8">
                  Code
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Classification
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-6 py-3.5 sm:px-8">
                  Description / Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {COMPANY_TYPES_LIST.map((item) => (
                <tr
                  key={item.code}
                  className="transition-colors duration-[1600ms] hover:bg-[var(--bg-surface-strong)]"
                >
                  <td className="px-6 py-3.5 font-mono text-xs font-extrabold text-[var(--fg-primary)] sm:px-8">
                    {item.code}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-[var(--fg-primary)]">
                    {item.label}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold capitalize ${
                        STATUS_BADGE[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-xs text-[var(--fg-muted)] sm:px-8">
                    {item.note ?? item.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* State & ROC Codes Table */}
      <section className="organic-surface overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="hero-sub text-[var(--fg-primary)]">
              CIN State &amp; ROC Codes
            </h2>
            <p className="mt-1 font-mono text-xs text-[var(--fg-muted)]">
              Positions 7–8 · {STATE_CODES_LIST.length} documented active, legacy, alternate, and sub-ROC codes
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              placeholder="Search state or code…"
              aria-label="Search state codes"
              className="organic-well w-full rounded-full py-2 pr-4 pl-10 text-sm"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
              <tr>
                <th scope="col" className="px-6 py-3.5 sm:px-8">
                  Code
                </th>
                <th scope="col" className="px-6 py-3.5">
                  State / UT / Jurisdiction
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-6 py-3.5 sm:px-8">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredStates.map((item) => (
                <tr
                  key={item.code}
                  className="transition-colors duration-[1600ms] hover:bg-[var(--bg-surface-strong)]"
                >
                  <td className="px-6 py-3.5 font-mono text-xs font-extrabold text-[var(--fg-primary)] sm:px-8">
                    {item.code}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-[var(--fg-primary)]">
                    {item.name}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold capitalize ${
                        STATUS_BADGE[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-xs text-[var(--fg-muted)] sm:px-8">
                    {item.note ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
