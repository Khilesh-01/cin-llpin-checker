import { Info } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <aside
      aria-label="Validation scope notice"
      className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-950"
    >
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold">Structural validation only.</strong> A{' '}
          <span className="font-medium">Valid</span> result confirms that the identifier conforms to
          documented Ministry of Corporate Affairs (MCA) formatting and code rules—it does{' '}
          <strong className="font-semibold">not</strong> verify that an entity exists, is active, or
          is currently listed on a stock exchange. Listing status (<code className="font-mono text-xs">L</code>/
          <code className="font-mono text-xs">U</code>) reflects only what is encoded in the CIN.
          All processing runs locally in your browser.
        </p>
      </div>
    </aside>
  );
}
