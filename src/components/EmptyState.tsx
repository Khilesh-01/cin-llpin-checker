import { Building2, Hash, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  onLoadExamples: () => void;
}

const CIN_PARTS = [
  { chars: 'L', label: 'Listing', pos: '1', bg: 'var(--seg-listing-bg)', fg: 'var(--seg-listing-fg)' },
  { chars: '22210', label: 'NIC Code', pos: '2–6', bg: 'var(--seg-nic-bg)', fg: 'var(--seg-nic-fg)' },
  { chars: 'MH', label: 'State/ROC', pos: '7–8', bg: 'var(--seg-state-bg)', fg: 'var(--seg-state-fg)' },
  { chars: '1995', label: 'Year', pos: '9–12', bg: 'var(--seg-year-bg)', fg: 'var(--seg-year-fg)' },
  { chars: 'PLC', label: 'Type', pos: '13–15', bg: 'var(--seg-type-bg)', fg: 'var(--seg-type-fg)' },
  { chars: '084781', label: 'Reg. No.', pos: '16–21', bg: 'var(--seg-reg-bg)', fg: 'var(--seg-reg-fg)' },
];

const LLPIN_PARTS = [
  { chars: 'AAA', label: 'Series', pos: '1–3', bg: 'var(--seg-state-bg)', fg: 'var(--seg-state-fg)' },
  { chars: '-', label: 'Hyphen', pos: '4', bg: 'var(--seg-reg-bg)', fg: 'var(--seg-reg-fg)' },
  { chars: '0001', label: 'Sequence', pos: '5–8', bg: 'var(--seg-nic-bg)', fg: 'var(--seg-nic-fg)' },
];

export function EmptyState({ onLoadExamples }: EmptyStateProps) {
  return (
    <section
      aria-label="Identifier format quick guide"
      className="py-6 text-center sm:py-10"
    >
      <div className="mx-auto max-w-5xl space-y-10">
        <div className="space-y-3">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-text)]">
            Anatomy Cheatsheet
          </p>
          <h2 className="hero-sub text-[var(--fg-primary)]">
            Ready to decode CINs &amp; LLPINs
          </h2>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
            Paste identifiers above and validate, or run the curated sample batch to explore
            valid, invalid, legacy, lowercase, and duplicate cases.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-5">
          <div className="organic-surface p-6 sm:p-8 md:col-span-3">
            <div className="mb-5 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]">
              <Building2 className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              CIN Structure · 21 characters
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {CIN_PARTS.map((part) => (
                <div
                  key={part.pos}
                  className="rounded-2xl px-2 py-3 text-center transition-transform duration-[1800ms] hover:-translate-y-1"
                  style={{ backgroundColor: part.bg, color: part.fg }}
                >
                  <div className="font-mono text-xs font-bold">{part.chars}</div>
                  <div className="mt-1 text-[10px] font-medium whitespace-nowrap opacity-90">
                    {part.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="organic-surface p-6 sm:p-8 md:col-span-2">
            <div className="mb-5 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--fg-muted)]">
              <Hash className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              LLPIN Structure · 8 chars
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {LLPIN_PARTS.map((part) => (
                <div
                  key={part.pos}
                  className="rounded-2xl px-2 py-3 text-center transition-transform duration-[1800ms] hover:-translate-y-1"
                  style={{ backgroundColor: part.bg, color: part.fg }}
                >
                  <div className="font-mono text-xs font-bold">{part.chars}</div>
                  <div className="mt-1 text-[10px] font-medium whitespace-nowrap opacity-90">
                    {part.label}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[var(--fg-muted)]">
              Sequential identifier only — state, year, and listing status are not encoded.
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onLoadExamples}
            className="cin-btn cin-btn-secondary px-7 py-3.5"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Load &amp; Validate Example Batch
          </button>
        </div>
      </div>
    </section>
  );
}
