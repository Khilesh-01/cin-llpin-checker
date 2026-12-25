import { Building2, Hash, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  onLoadExamples: () => void;
}

const CIN_PARTS = [
  {
    chars: 'L',
    label: 'Listing',
    pos: '1',
    bg: 'var(--seg-listing-bg)',
    fg: 'var(--seg-listing-fg)',
  },
  {
    chars: '22210',
    label: 'NIC Code',
    pos: '2–6',
    bg: 'var(--seg-nic-bg)',
    fg: 'var(--seg-nic-fg)',
  },
  {
    chars: 'MH',
    label: 'State/ROC',
    pos: '7–8',
    bg: 'var(--seg-state-bg)',
    fg: 'var(--seg-state-fg)',
  },
  {
    chars: '1995',
    label: 'Year',
    pos: '9–12',
    bg: 'var(--seg-year-bg)',
    fg: 'var(--seg-year-fg)',
  },
  {
    chars: 'PLC',
    label: 'Type',
    pos: '13–15',
    bg: 'var(--seg-type-bg)',
    fg: 'var(--seg-type-fg)',
  },
  {
    chars: '084781',
    label: 'Reg. No.',
    pos: '16–21',
    bg: 'var(--seg-reg-bg)',
    fg: 'var(--seg-reg-fg)',
  },
];

const LLPIN_PARTS = [
  {
    chars: 'AAA',
    label: 'Series',
    pos: '1–3',
    bg: 'var(--seg-state-bg)',
    fg: 'var(--seg-state-fg)',
  },
  {
    chars: '-',
    label: 'Hyphen',
    pos: '4',
    bg: 'var(--seg-reg-bg)',
    fg: 'var(--seg-reg-fg)',
  },
  {
    chars: '0001',
    label: 'Sequence',
    pos: '5–8',
    bg: 'var(--seg-nic-bg)',
    fg: 'var(--seg-nic-fg)',
  },
];

export function EmptyState({ onLoadExamples }: EmptyStateProps) {
  return (
    <section
      aria-label="Identifier format quick guide"
      className="neo-card rounded-2xl p-4 text-center sm:p-8"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent-text)]">
            00 // ANATOMY CHEATSHEET
          </p>
          <h2 className="font-display text-lg font-extrabold text-[var(--fg-primary)] sm:text-2xl">
            Ready to decode CINs &amp; LLPINs
          </h2>
          <p className="mx-auto max-w-xl text-sm text-[var(--fg-muted)]">
            Paste one or more identifiers above and hit{' '}
            <strong className="font-semibold text-[var(--fg-primary)]">Validate</strong>, or run the
            sample batch to test valid, invalid, legacy, lowercase, and duplicate rows.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 text-left md:grid-cols-5">
          <div className="rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface-strong)] p-3.5 sm:p-4 md:col-span-3">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--fg-secondary)]">
              <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              CIN Structure (21 characters)
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {CIN_PARTS.map((part) => (
                <div
                  key={part.pos}
                  className="rounded-lg border-2 border-[var(--border-strong)] px-1.5 py-2 text-center"
                  style={{ backgroundColor: part.bg, color: part.fg }}
                >
                  <div className="font-mono text-xs font-bold">{part.chars}</div>
                  <div className="mt-0.5 text-[10px] font-semibold leading-tight whitespace-nowrap opacity-90">
                    {part.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface-strong)] p-3.5 sm:p-4 md:col-span-2">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--fg-secondary)]">
              <Hash className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              LLPIN Structure (8 chars)
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {LLPIN_PARTS.map((part) => (
                <div
                  key={part.pos}
                  className="rounded-lg border-2 border-[var(--border-strong)] px-1.5 py-2 text-center"
                  style={{ backgroundColor: part.bg, color: part.fg }}
                >
                  <div className="font-mono text-xs font-bold">{part.chars}</div>
                  <div className="mt-0.5 text-[10px] font-semibold leading-tight whitespace-nowrap opacity-90">
                    {part.label}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] leading-snug text-[var(--fg-muted)]">
              Sequential ID only — state, year, and listing status are not encoded.
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onLoadExamples}
            className="neo-btn neo-btn-secondary rounded-xl px-5 py-2.5 text-sm"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Load &amp; Validate Example Batch
          </button>
        </div>
      </div>
    </section>
  );
}
