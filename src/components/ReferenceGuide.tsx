import { useMemo, useState } from 'react';
import { ExternalLink, Search, ShieldAlert } from 'lucide-react';
import { COMPANY_TYPES_LIST, STATE_CODES_LIST } from '../validation/constants';
import { TextDecode } from './TextDecode';

const STATUS_BADGE: Record<string, string> = {
  active: 'pill-valid',
  legacy: 'pill-warn',
  alternate: 'pill-accent',
  'sub-roc': 'border-[var(--border-strong)] bg-[var(--bg-surface-strong)] text-[var(--fg-primary)]',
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
    <div className="space-y-6">
      {/* Page Hero */}
      <section className="space-y-2 py-2">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-text)]">
          02 // MCA RULEBOOK
        </p>
        <h1 className="hero-title text-[var(--fg-primary)]">
          <TextDecode text="Reference Guide" durationMs={540} triggerKey="ref-hero" />
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
          Complete breakdown of documented Ministry of Corporate Affairs (MCA) formats, active and
          legacy state/ROC codes, company classifications, and verification boundaries.
        </p>
        <div className="editorial-rule mt-4" aria-hidden="true" />
      </section>

      {/* Format Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="neo-card rounded-2xl p-5">
          <h2 className="font-display text-lg font-extrabold text-[var(--fg-primary)]">
            CIN Format (Corporate Identity Number)
          </h2>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            21-character alphanumeric identifier allotted by the MCA to companies registered under
            the Companies Act.
          </p>
          <div className="mt-4 overflow-x-auto">
            <code className="inline-block rounded-lg border-2 border-[var(--border-strong)] bg-[var(--secondary)] px-3 py-2 font-mono text-xs font-bold tracking-wider whitespace-nowrap text-[var(--fg-on-secondary)] sm:text-sm">
              [L|U][5-digit NIC][2-letter State][YYYY][3-letter Type][6-digit Seq]
            </code>
          </div>
          <ul className="mt-4 space-y-1.5 text-sm text-[var(--fg-primary)]">
            <li>
              <strong className="font-bold">Pos 1:</strong> Listing status (
              <code className="font-mono text-xs font-bold">L</code> = Listed,{' '}
              <code className="font-mono text-xs font-bold">U</code> = Unlisted) at MCA
              allotment/update.
            </li>
            <li>
              <strong className="font-bold">Pos 2–6:</strong> 5-digit National Industrial
              Classification (NIC) code.
            </li>
            <li>
              <strong className="font-bold">Pos 7–8:</strong> 2-letter State, UT, or sub-ROC
              jurisdiction code.
            </li>
            <li>
              <strong className="font-bold">Pos 9–12:</strong> 4-digit year of incorporation
              (plausible range: 1850 to current year).
            </li>
            <li>
              <strong className="font-bold">Pos 13–15:</strong> 3-letter company classification /
              ownership code.
            </li>
            <li>
              <strong className="font-bold">Pos 16–21:</strong> 6-digit sequential ROC registration
              number (<code className="font-mono text-xs font-bold">000001</code>–
              <code className="font-mono text-xs font-bold">999999</code>).
            </li>
          </ul>
        </section>

        <section className="neo-card rounded-2xl p-5">
          <h2 className="font-display text-lg font-extrabold text-[var(--fg-primary)]">
            LLPIN Format (LLP Identification Number)
          </h2>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            8-character identifier (including the hyphen) allotted to domestic Limited Liability
            Partnerships under the LLP Act, 2008.
          </p>
          <div className="mt-4">
            <code className="inline-block rounded-lg border-2 border-[var(--border-strong)] bg-[var(--secondary)] px-3.5 py-2 font-mono text-sm font-bold tracking-wider text-[var(--fg-on-secondary)]">
              AAA-0001
            </code>
          </div>
          <ul className="mt-4 space-y-1.5 text-sm text-[var(--fg-primary)]">
            <li>
              <strong className="font-bold">Pos 1–3:</strong> 3 uppercase ASCII letters (sequential
              series prefix, e.g., <code className="font-mono text-xs font-bold">AAA</code>,{' '}
              <code className="font-mono text-xs font-bold">AAB</code>).
            </li>
            <li>
              <strong className="font-bold">Pos 4:</strong> Mandatory hyphen separator (
              <code className="font-mono text-xs font-bold">-</code>).
            </li>
            <li>
              <strong className="font-bold">Pos 5–8:</strong> 4-digit sequential numeric code (
              <code className="font-mono text-xs font-bold">0001</code>–
              <code className="font-mono text-xs font-bold">9999</code>).
            </li>
          </ul>
          <p className="mt-4 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] px-3 py-2.5 text-xs text-[var(--fg-muted)]">
            Unlike CINs, LLPINs do <strong>not</strong> encode listing status, state, year of
            incorporation, or company classification. Foreign LLPINs (FLLPIN, e.g.,{' '}
            <code className="font-mono font-bold">F00001</code>) use a separate format and are not
            validated here.
          </p>
        </section>
      </div>

      {/* Limitations */}
      <section className="rounded-2xl border-2 border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-5 text-[var(--status-warn-fg)]">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="space-y-2 text-sm">
            <h2 className="font-display font-extrabold">
              Known Limitations &amp; Official Verification
            </h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                No public, unauthenticated, CORS-enabled MCA API exists for real-time Master Data
                lookup. This app performs <strong>client-side structural validation only</strong>.
              </li>
              <li>
                A structurally valid CIN or LLPIN does not guarantee the entity exists, is active,
                has not been struck off/amalgamated, or has not changed its name or listing status.
              </li>
              <li>
                CIN listing status (<code className="font-mono text-xs font-bold">L</code>/
                <code className="font-mono text-xs font-bold">U</code>) reflects the MCA-encoded
                value and may lag actual NSE/BSE listing, delisting, or suspension events.
              </li>
              <li>
                Specific NIC industry descriptions are intentionally not inferred because MCA CINs
                span multiple historical NIC revisions (NIC-1987, NIC-1998, NIC-2004, NIC-2008).
              </li>
            </ul>
            <p className="pt-1 text-xs">
              For authoritative live entity verification, consult the official{' '}
              <a
                href="https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-cin.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold underline underline-offset-2 hover:opacity-80"
              >
                MCA V3 Portal — Find CIN / Company Master Data
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Company Classifications Table */}
      <section className="neo-card overflow-hidden rounded-2xl">
        <div className="border-b-2 border-[var(--border-strong)] px-5 py-4">
          <h2 className="font-display text-lg font-extrabold text-[var(--fg-primary)]">
            CIN Company Classification Codes (Positions 13–15)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b-2 border-[var(--border-strong)] bg-[var(--secondary)] font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--fg-on-secondary)]">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Code
                </th>
                <th scope="col" className="px-5 py-3">
                  Classification
                </th>
                <th scope="col" className="px-5 py-3">
                  Status
                </th>
                <th scope="col" className="px-5 py-3">
                  Description / Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[var(--border-subtle)]">
              {COMPANY_TYPES_LIST.map((item) => (
                <tr key={item.code} className="hover:bg-[var(--bg-surface-strong)]">
                  <td className="px-5 py-2.5 font-mono text-xs font-extrabold text-[var(--fg-primary)]">
                    {item.code}
                  </td>
                  <td className="px-5 py-2.5 font-semibold text-[var(--fg-primary)]">
                    {item.label}
                  </td>
                  <td className="px-5 py-2.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold capitalize ${
                        STATUS_BADGE[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-2.5 text-xs text-[var(--fg-muted)]">
                    {item.note ?? item.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* State & ROC Codes Table */}
      <section className="neo-card overflow-hidden rounded-2xl">
        <div className="flex flex-col gap-3 border-b-2 border-[var(--border-strong)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[var(--fg-primary)]">
              CIN State &amp; ROC Jurisdiction Codes (Positions 7–8)
            </h2>
            <p className="font-mono text-xs text-[var(--fg-muted)]">
              {STATE_CODES_LIST.length} documented active, legacy, alternate, and sub-ROC codes.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              placeholder="Search state or code…"
              aria-label="Search state codes"
              className="neo-input w-full rounded-lg py-1.5 pr-3 pl-9 text-sm"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b-2 border-[var(--border-strong)] bg-[var(--secondary)] font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--fg-on-secondary)]">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Code
                </th>
                <th scope="col" className="px-5 py-3">
                  State / UT / Jurisdiction
                </th>
                <th scope="col" className="px-5 py-3">
                  Status
                </th>
                <th scope="col" className="px-5 py-3">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[var(--border-subtle)]">
              {filteredStates.map((item) => (
                <tr key={item.code} className="hover:bg-[var(--bg-surface-strong)]">
                  <td className="px-5 py-2.5 font-mono text-xs font-extrabold text-[var(--fg-primary)]">
                    {item.code}
                  </td>
                  <td className="px-5 py-2.5 font-semibold text-[var(--fg-primary)]">
                    {item.name}
                  </td>
                  <td className="px-5 py-2.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold capitalize ${
                        STATUS_BADGE[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-2.5 text-xs text-[var(--fg-muted)]">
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
