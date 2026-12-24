"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertOctagon, AlertTriangle, Check, CheckCircle2, ChevronDown, Copy } from "lucide-react";
import type { ClauseFinding } from "@/lib/analyzer";
import { formatMoney, type CurrencyCode } from "@/lib/contract-rules";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

export function ClauseFindingCard({
  finding,
  currency,
  defaultOpen,
}: {
  finding: ClauseFinding;
  currency: CurrencyCode;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);

  const meta = {
    critical: {
      icon: AlertOctagon,
      badge: "border-[var(--crit-border)] bg-[var(--crit-soft)] text-[var(--crit)]",
      label: "Critical",
      accentBar: "border-l-[var(--crit)]",
    },
    high: {
      icon: AlertTriangle,
      badge: "border-[var(--warn-border)] bg-[var(--warn-soft)] text-[var(--warn)]",
      label: "High risk",
      accentBar: "border-l-[var(--warn)]",
    },
    medium: {
      icon: AlertTriangle,
      badge: "border-[var(--border-strong)] bg-[var(--surface-raised)] text-[var(--ink-secondary)]",
      label: "Missing / Note",
      accentBar: "border-l-[var(--accent)]",
    },
    good: {
      icon: CheckCircle2,
      badge: "border-[var(--good-border)] bg-[var(--good-soft)] text-[var(--good)]",
      label: "Protected",
      accentBar: "border-l-[var(--good)]",
    },
  }[finding.severity];

  const Icon = meta.icon;

  async function copyRedline() {
    try {
      await navigator.clipboard.writeText(finding.counterRedline);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article
      id={`clause-${finding.id}`}
      className={`scroll-mt-24 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] border-l-[3px] ${meta.accentBar} transition-colors hover:border-[var(--border-strong)]`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full flex-col gap-2.5 px-5 py-4 text-left sm:flex-row sm:items-center sm:justify-between cursor-pointer"
      >
        <div className="flex items-start gap-3 min-w-0">
          <Icon className="h-4.5 w-4.5 shrink-0 mt-0.5 text-[var(--ink-secondary)]" strokeWidth={1.6} aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">{finding.code}</span>
              <h3 className="text-sm font-medium text-[var(--ink)] sm:text-[15px]">{finding.title}</h3>
            </div>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{finding.category}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 pl-7 sm:pl-0 shrink-0">
          {finding.triggered && finding.estimatedAddOn > 0 && (
            <span className="text-xs text-[var(--accent)] tabular-nums">
              <span className="font-mono">+{formatMoney(finding.estimatedAddOn, currency)}</span> est.
            </span>
          )}
          <span className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${meta.badge}`}>
            {meta.label}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[var(--ink-muted)] transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
            className="space-y-4 border-t border-[var(--border)] bg-[var(--bg-subtle)]/50 px-5 py-4 text-sm"
          >
            {finding.triggered && finding.matchedSnippet && (
              <blockquote className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3 font-serif italic text-[15px] leading-relaxed text-[var(--ink)]">
                &ldquo;{finding.matchedSnippet}&rdquo;
              </blockquote>
            )}

            {finding.triggered && finding.mode === "flag-if-missing" && (
              <p className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
                Not found in pasted text. Adding this protection clarifies scope and payment before signing.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                  {finding.triggered ? "Why this hurts" : "Status"}
                </p>
                <p className="text-[var(--ink-secondary)] leading-relaxed">
                  {finding.triggered
                    ? finding.whyItHurts
                    : "Looks balanced or explicitly excluded in this agreement."}
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-[var(--ink-muted)]">Suggested redline</p>
                  <button
                    type="button"
                    onClick={() => void copyRedline()}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? "Copied" : "Copy clause"}
                  </button>
                </div>
                <p className="text-[var(--ink)] leading-relaxed">{finding.counterRedline}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
