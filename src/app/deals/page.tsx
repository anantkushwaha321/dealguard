"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Trash2 } from "lucide-react";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";
import { SpotlightCard } from "@/components/SpotlightCard";
import { TactileButton } from "@/components/TactileButton";
import type { DealAuditReport } from "@/lib/analyzer";
import { formatMoney } from "@/lib/contract-rules";
import { clearAllDeals, loadSavedDeals, removeSavedDeal } from "@/lib/storage";

export default function DealsPage() {
  const [deals, setDeals] = useState<DealAuditReport[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setDeals(loadSavedDeals());
    setHydrated(true);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Saved deals ledger
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Up to 10 audited contracts stored privately in your browser&apos;s{" "}
            <code className="font-mono text-xs">localStorage</code>.
          </p>
        </div>

        {deals.length > 0 && (
          <TactileButton
            variant="secondary"
            onClick={() => {
              clearAllDeals();
              setDeals([]);
            }}
            className="h-10 self-start px-3.5 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            Clear history
          </TactileButton>
        )}
      </div>

      {!hydrated ? (
        <div className="mt-10 space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-20 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : deals.length === 0 ? (
        <SpotlightCard className="mt-10 border-dashed border-[var(--border-strong)] p-12 text-center">
          <p className="font-serif text-xl text-[var(--text-primary)]">No audited deals yet</p>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Run a contract scan on the home desk and it will be logged here for comparison.
          </p>
          <Link
            href="/"
            className="btn-sheen mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-ink)]"
          >
            Scan a contract
            <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
          </Link>
        </SpotlightCard>
      ) : (
        <div className="mt-8 space-y-3">
          <AnimatePresence>
            {deals.map((deal) => {
              const badge =
                deal.score >= 82
                  ? "border-[var(--good-border)] bg-[var(--good-soft)] text-[var(--good)]"
                  : deal.score >= 62
                  ? "border-[var(--warn-border)] bg-[var(--warn-soft)] text-[var(--warn)]"
                  : "border-[var(--crit-border)] bg-[var(--crit-soft)] text-[var(--crit)]";

              return (
                <motion.div
                  key={deal.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                >
                  <SpotlightCard className="p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-medium text-[var(--text-primary)] truncate">
                            {deal.title}
                          </h2>
                          <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${badge}`}>
                            {deal.verdict}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                          Score {deal.score}/100 · {deal.flaggedCount} flag{deal.flaggedCount === 1 ? "" : "s"} ({deal.criticalCount} critical) ·{" "}
                          {deal.analyzedAt.slice(0, 10)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-5 shrink-0">
                        <div className="text-left sm:text-right font-mono tabular-nums">
                          <p className="text-[11px] text-[var(--text-muted)]">Offered → Suggested</p>
                          <p className="text-sm font-medium text-[var(--text-primary)]">
                            {formatMoney(deal.baseFee, deal.currency)}{" "}
                            <span className="text-[var(--text-muted)]">→</span>{" "}
                            <span
                              className={
                                deal.recommendedTotal > deal.baseFee
                                  ? "text-[var(--accent)]"
                                  : "text-[var(--good)]"
                              }
                            >
                              {formatMoney(deal.recommendedTotal, deal.currency)}
                            </span>
                          </p>
                        </div>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          onClick={() => setDeals(removeSavedDeal(deal.id))}
                          aria-label={`Remove ${deal.title}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--crit-border)] hover:bg-[var(--crit-soft)] hover:text-[var(--crit)] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                        </motion.button>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
