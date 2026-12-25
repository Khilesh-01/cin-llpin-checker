import { Info } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <aside
      aria-label="Validation scope notice"
      className="rounded-xl border-2 border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] px-3.5 py-2.5 text-xs text-[var(--status-warn-fg)] sm:px-4 sm:py-3 sm:text-sm"
    >
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-bold">Structural validation only.</strong> A{' '}
          <span className="font-semibold">Valid</span> badge confirms documented MCA formatting and
          code rules—it does <strong className="font-bold">not</strong> confirm existence, active
          status, or live exchange listing. <code className="font-mono font-bold">L</code>/
          <code className="font-mono font-bold">U</code> reflects only what is encoded in the CIN.
          Zero data leaves your browser.
        </p>
      </div>
    </aside>
  );
}
