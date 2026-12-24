import Link from "next/link";
import { FileWarning } from "lucide-react";
import { LEGAL_DISCLAIMER } from "@/lib/contract-rules";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-2 font-serif text-lg font-semibold text-[var(--ink)]">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--accent-ink)]">
                <FileWarning className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span>DealGuard</span>
            </div>
            <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
              Contract red-flag auditing and fair usage-rights math for UGC creators and influencers.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-[var(--ink-secondary)]">
            <Link href="/" className="hover:text-[var(--ink)]">Contract scanner</Link>
            <Link href="/calculator" className="hover:text-[var(--ink)]">Usage pricer</Link>
            <Link href="/deals" className="hover:text-[var(--ink)]">Saved deals</Link>
            <a href="/download.html" className="hover:text-[var(--ink)]">Showcase &amp; APK</a>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
          <strong className="font-medium text-[var(--ink)]">Disclaimer:</strong> {LEGAL_DISCLAIMER}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>Zero uploads. Contracts are analyzed locally inside your browser session.</span>
          <span className="font-mono uppercase tracking-[0.16em] text-[var(--accent)]">Owner - Anant</span>
        </div>
      </div>
    </footer>
  );
}
