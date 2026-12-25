import { Info } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <aside
      aria-label="Validation scope notice"
      className="flex items-start gap-3 border-l-2 border-[var(--accent)] pl-4 text-xs leading-relaxed text-[var(--fg-muted)] sm:text-sm"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
      <p>
        <strong className="font-semibold text-[var(--fg-primary)]">
          Structural validation only.
        </strong>{' '}
        A Valid result confirms documented MCA formatting and code rules—it does{' '}
        <strong className="font-semibold text-[var(--fg-primary)]">not</strong> confirm existence,
        active status, or live stock-exchange listing.{' '}
        <code className="font-mono font-semibold text-[var(--fg-primary)]">L</code>/
        <code className="font-mono font-semibold text-[var(--fg-primary)]">U</code> reflects only
        what is encoded in the CIN. Zero data leaves your browser.
      </p>
    </aside>
  );
}
