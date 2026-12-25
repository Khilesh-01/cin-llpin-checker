import { useMemo, useState } from 'react';
import { ExternalLink, Search, ShieldAlert } from 'lucide-react';
import { COMPANY_TYPES_LIST, STATE_CODES_LIST } from '../validation/constants';

const STATUS_BADGE: Record<string, string> = {
  active: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  legacy: 'border-amber-200 bg-amber-50 text-amber-800',
  alternate: 'border-sky-200 bg-sky-50 text-sky-800',
  'sub-roc': 'border-violet-200 bg-violet-50 text-violet-800',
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
      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            CIN Format (Corporate Identity Number)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            21-character alphanumeric identifier allotted by the Ministry of Corporate Affairs (MCA)
            to companies registered under the Companies Act.
          </p>
          <div className="mt-4 overflow-x-auto">
            <code className="inline-block rounded-lg bg-slate-900 px-3 py-2 font-mono text-sm tracking-wider text-white">
              [L|U][5-digit NIC][2-letter State][YYYY][3-letter Type][6-digit Seq]
            </code>
          </div>
          <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
            <li>
              <strong className="font-medium text-slate-900">Pos 1:</strong> Listing status (
              <code className="font-mono text-xs">L</code> = Listed,{' '}
              <code className="font-mono text-xs">U</code> = Unlisted) at MCA allotment/update.
            </li>
            <li>
              <strong className="font-medium text-slate-900">Pos 2–6:</strong> 5-digit National
              Industrial Classification (NIC) code.
            </li>
            <li>
              <strong className="font-medium text-slate-900">Pos 7–8:</strong> 2-letter State, UT,
              or sub-ROC jurisdiction code.
            </li>
            <li>
              <strong className="font-medium text-slate-900">Pos 9–12:</strong> 4-digit year of
              incorporation (plausible range: 1850 to current year).
            </li>
            <li>
              <strong className="font-medium text-slate-900">Pos 13–15:</strong> 3-letter company
              classification / ownership code.
            </li>
            <li>
              <strong className="font-medium text-slate-900">Pos 16–21:</strong> 6-digit sequential
              ROC registration number (<code className="font-mono text-xs">000001</code>–
              <code className="font-mono text-xs">999999</code>).
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">
            LLPIN Format (LLP Identification Number)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            8-character identifier (including the hyphen) allotted to domestic Limited Liability
            Partnerships under the LLP Act, 2008.
          </p>
          <div className="mt-4">
            <code className="inline-block rounded-lg bg-slate-900 px-3 py-2 font-mono text-sm tracking-wider text-white">
              AAA-0001
            </code>
          </div>
          <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
            <li>
              <strong className="font-medium text-slate-900">Pos 1–3:</strong> 3 uppercase ASCII
              letters (sequential series prefix, e.g., <code className="font-mono text-xs">AAA</code>,{' '}
              <code className="font-mono text-xs">AAB</code>).
            </li>
            <li>
              <strong className="font-medium text-slate-900">Pos 4:</strong> Mandatory hyphen
              separator (<code className="font-mono text-xs">-</code>).
            </li>
            <li>
              <strong className="font-medium text-slate-900">Pos 5–8:</strong> 4-digit sequential
              numeric code (<code className="font-mono text-xs">0001</code>–
              <code className="font-mono text-xs">9999</code>).
            </li>
          </ul>
          <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Unlike CINs, LLPINs do <strong>not</strong> encode listing status, state, year of
            incorporation, or company classification. Foreign LLPINs (FLLPIN, e.g.,{' '}
            <code className="font-mono">F00001</code>) use a separate format and are not validated
            here.
          </p>
        </section>
      </div>

      {/* Limitations */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-2 text-sm text-amber-950">
            <h2 className="font-semibold">Known Limitations &amp; Official Verification</h2>
            <ul className="list-disc space-y-1 pl-5 text-amber-900">
              <li>
                No public, unauthenticated, CORS-enabled MCA API exists for real-time Master Data
                lookup. This app performs <strong>client-side structural validation only</strong>.
              </li>
              <li>
                A structurally valid CIN or LLPIN does not guarantee the entity exists, is active,
                has not been struck off/amalgamated, or has not changed its name or listing status.
              </li>
              <li>
                CIN listing status (<code className="font-mono text-xs">L</code>/
                <code className="font-mono text-xs">U</code>) reflects the MCA-encoded value and may
                lag actual NSE/BSE listing, delisting, or suspension events.
              </li>
              <li>
                Specific NIC industry descriptions are intentionally not inferred because MCA CINs
                span multiple historical NIC revisions (e.g., NIC-1987, NIC-1998, NIC-2004,
                NIC-2008).
              </li>
            </ul>
            <p className="pt-1 text-xs">
              For authoritative live entity verification, consult the official{' '}
              <a
                href="https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-cin.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-amber-950 underline underline-offset-2 hover:text-amber-800"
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
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            CIN Company Classification Codes (Positions 13–15)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-5 py-2.5">
                  Code
                </th>
                <th scope="col" className="px-5 py-2.5">
                  Classification
                </th>
                <th scope="col" className="px-5 py-2.5">
                  Status
                </th>
                <th scope="col" className="px-5 py-2.5">
                  Description / Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {COMPANY_TYPES_LIST.map((item) => (
                <tr key={item.code} className="hover:bg-slate-50/70">
                  <td className="px-5 py-2.5 font-mono text-xs font-bold text-slate-900">
                    {item.code}
                  </td>
                  <td className="px-5 py-2.5 font-medium text-slate-900">{item.label}</td>
                  <td className="px-5 py-2.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${
                        STATUS_BADGE[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-2.5 text-xs text-slate-600">
                    {item.note ?? item.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* State & ROC Codes Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              CIN State &amp; ROC Jurisdiction Codes (Positions 7–8)
            </h2>
            <p className="text-xs text-slate-600">
              {STATE_CODES_LIST.length} documented active, legacy, alternate, and sub-ROC codes.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              placeholder="Search state or code…"
              aria-label="Search state codes"
              className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-5 py-2.5">
                  Code
                </th>
                <th scope="col" className="px-5 py-2.5">
                  State / UT / Jurisdiction
                </th>
                <th scope="col" className="px-5 py-2.5">
                  Status
                </th>
                <th scope="col" className="px-5 py-2.5">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredStates.map((item) => (
                <tr key={item.code} className="hover:bg-slate-50/70">
                  <td className="px-5 py-2.5 font-mono text-xs font-bold text-slate-900">
                    {item.code}
                  </td>
                  <td className="px-5 py-2.5 font-medium text-slate-900">{item.name}</td>
                  <td className="px-5 py-2.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${
                        STATUS_BADGE[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-2.5 text-xs text-slate-600">{item.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
