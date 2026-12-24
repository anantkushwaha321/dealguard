"use client";

import { useState, type ChangeEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  FileText,
  FileUp,
  Printer,
  RotateCcw,
  ScanText,
  Share2,
} from "lucide-react";
import { AnimatedTabs } from "@/components/AnimatedTabs";
import { ClauseFindingCard } from "@/components/ClauseFindingCard";
import { DealScoreMeter } from "@/components/DealScoreMeter";
import { EDITORIAL_EASE, FadeRise, ScrollReveal } from "@/components/MotionPrimitives";
import { RedlineDocumentView } from "@/components/RedlineDocumentView";
import { ScanVerdictSkeleton } from "@/components/ScanVerdictSkeleton";
import { SpotlightCard } from "@/components/SpotlightCard";
import { TactileButton } from "@/components/TactileButton";
import { analyzeContract, type DealAuditReport } from "@/lib/analyzer";
import {
  CURRENCY_META,
  formatMoney,
  type CurrencyCode,
} from "@/lib/contract-rules";
import { saveDealAudit } from "@/lib/storage";

const COVERAGE_CATEGORIES = [
  {
    name: "Rights & IP",
    checks: "Perpetuity buyouts, full copyright assignment, raw footage handoff, and portfolio display rights.",
  },
  {
    name: "Paid Media & AI",
    checks: "Unpaid Spark Ads, creator handle whitelisting, AI training, voice cloning, and synthetic likeness terms.",
  },
  {
    name: "Scope & Exit",
    checks: "Category exclusivity lockouts, unlimited revisions traps, and missing cancellation kill fees.",
  },
  {
    name: "Payment & Liability",
    checks: "Delayed Net 60/90 windows, missing 50% deposits or late fees, and uncapped indemnification.",
  },
];

export function ScannerWorkbench() {
  const [text, setText] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [baseFee, setBaseFee] = useState<string>("");
  const [deskMode, setDeskMode] = useState<"redline" | "edit">("edit");
  const [report, setReport] = useState<DealAuditReport | null>(null);
  const [filter, setFilter] = useState<"all" | "flagged" | "critical" | "good">("all");
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [scanState, setScanState] = useState<"idle" | "loading" | "success">("idle");
  const [copyState, setCopyState] = useState<"idle" | "success">("idle");
  const [shareState, setShareState] = useState<"idle" | "success">("idle");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  function runAudit(overrideText?: string, title?: string) {
    const src = overrideText ?? text;
    if (src.trim().length < 20) {
      setError("Paste at least a sentence or two of your brand-deal brief or contract.");
      return;
    }
    const parsedFee = Number(baseFee);
    const feeValue = Number.isFinite(parsedFee) && parsedFee > 0 ? parsedFee : 0;

    setError(null);
    setScanState("loading");

    setTimeout(() => {
      const next = analyzeContract({
        text: src,
        baseFee: feeValue,
        currency,
        title,
      });
      setReport(next);
      setFilter("all");
      saveDealAudit(next);
      setDeskMode("redline");
      setScanState("success");
      setTimeout(() => setScanState("idle"), 1100);
    }, 260);
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(txt|md)$/i.test(file.name)) {
      setError("Upload a plain-text (.txt or .md) contract export, or paste PDF text directly.");
      return;
    }
    if (file.size > 500_000) {
      setError("File exceeds the 500 KB local scan limit.");
      return;
    }
    const content = await file.text();
    setText(content);
    runAudit(content, file.name.replace(/\.(txt|md)$/i, ""));
    showToast(`Loaded ${file.name}`);
  }

  function handleEditorKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      runAudit();
    }
  }

  function jumpToRule(ruleId: string) {
    setFilter("all");
    requestAnimationFrame(() => {
      const el = document.getElementById(`clause-${ruleId}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  async function copyCounterEmail() {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report.combinedCounterEmail);
      setCopyState("success");
      showToast("Email copied to clipboard");
      setTimeout(() => setCopyState("idle"), 1600);
    } catch {
      showToast("Clipboard permission denied");
    }
  }

  async function copyShareSummary() {
    if (!report) return;
    const shareText = `DealGuard Contract Audit — ${report.title}
Score: ${report.score}/100 (${report.verdict})
Flags: ${report.flaggedCount} (${report.criticalCount} critical)
Offered: ${formatMoney(report.baseFee, report.currency)} | Est. unpaid rights: ${formatMoney(report.estimatedMissedValue, report.currency)} | Suggested counter: ${formatMoney(report.recommendedTotal, report.currency)}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setShareState("success");
      showToast("Audit summary copied");
      setTimeout(() => setShareState("idle"), 1600);
    } catch {
      showToast("Clipboard permission denied");
    }
  }

  const visibleFindings = report
    ? report.findings.filter((f) => {
        if (filter === "flagged") return f.triggered;
        if (filter === "critical") return f.severity === "critical";
        if (filter === "good") return !f.triggered;
        return true;
      })
    : [];

  const totalBar = report ? Math.max(1, report.baseFee + report.estimatedMissedValue) : 1;
  const basePct = report ? Math.round((report.baseFee / totalBar) * 100) : 0;
  const missedPct = report ? Math.max(0, 100 - basePct) : 0;

  return (
    <div className="bg-[var(--bg-base)]">
      {/* Clean Production Hero */}
      <section className="editorial-paper border-b border-[var(--border-subtle)] no-print">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="max-w-3xl">
            <FadeRise delay={0}>
              <h1 className="font-serif text-4xl font-medium tracking-[-0.025em] text-[var(--text-primary)] sm:text-5xl lg:text-[56px] leading-[1.05] [text-wrap:balance]">
                Spot predatory brand deal clauses before you sign
              </h1>
            </FadeRise>
            <FadeRise delay={0.05}>
              <p className="mt-4 max-w-[56ch] text-base text-[var(--text-secondary)] sm:text-[17px] leading-relaxed">
                Paste any UGC brief, DM offer, or sponsorship contract for instant inline redlines,
                unpaid usage-rights estimates, and a polite pushback email. Zero uploads, runs
                privately on your device.
              </p>
            </FadeRise>
          </div>
        </div>
      </section>

      {/* Main Split Redline Desk */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Contract Paste & Inline Redline Desk */}
          <SpotlightCard className="flex flex-col lg:col-span-6 overflow-hidden border-[var(--border-strong)]">
            <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-4 py-2.5">
              <AnimatedTabs
                layoutId="dg-desk-mode"
                ariaLabel="Document view mode"
                value={deskMode}
                onChange={setDeskMode}
                options={[
                  { id: "edit", label: "Edit text" },
                  { id: "redline", label: "Redline view" },
                ]}
              />
              <div className="flex items-center gap-1.5">
                <label className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--text-primary)] cursor-pointer">
                  <FileUp className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  Load file
                  <input
                    type="file"
                    accept=".txt,.md,text/plain,text/markdown"
                    onChange={(e) => void handleFileUpload(e)}
                    className="hidden"
                  />
                </label>
                {text && (
                  <button
                    type="button"
                    onClick={() => {
                      setText("");
                      setReport(null);
                      setDeskMode("edit");
                      setError(null);
                    }}
                    aria-label="Clear contract text"
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1 text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {deskMode === "redline" ? (
              <div className="flex-1 flex flex-col">
                <RedlineDocumentView text={text} onJumpToRule={jumpToRule} />
                <div className="no-print border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2 text-xs text-[var(--text-muted)]">
                  Click any highlighted phrase to jump to its suggested counter-redline.
                </div>
              </div>
            ) : (
              <textarea
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={handleEditorKeyDown}
                rows={13}
                aria-label="Paste brand deal contract text"
                placeholder="Paste your real brand deal agreement, email brief, or DM terms here… (Ctrl/Cmd + Enter to scan)"
                className="field-focus w-full flex-1 resize-y border-0 bg-[var(--bg-surface)] p-5 font-serif text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            )}

            <div className="no-print border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55 p-4">
              <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-3">
                  <label htmlFor="dg-currency" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Currency
                  </label>
                  <select
                    id="dg-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="field-focus block h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-0 font-mono text-xs text-[var(--text-primary)]"
                  >
                    {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                      <option key={code} value={code}>
                        {CURRENCY_META[code].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="dg-fee" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Offered fee
                  </label>
                  <input
                    id="dg-fee"
                    type="number"
                    min={0}
                    placeholder="e.g. 15000"
                    value={baseFee}
                    onChange={(e) => setBaseFee(e.target.value)}
                    className="field-focus block h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-0 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] tabular-nums"
                  />
                </div>

                <div className="sm:col-span-5">
                  <TactileButton
                    onClick={() => runAudit()}
                    status={scanState}
                    successLabel="Audit complete"
                    className="h-11 w-full px-4"
                  >
                    <ScanText className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                    {scanState === "loading" ? "Scanning…" : "Scan contract"}
                  </TactileButton>
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    role="alert"
                    className="mt-2.5 text-xs font-medium text-[var(--crit)]"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </SpotlightCard>

          {/* Right: Empty Prompt OR Live Audit Verdict */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            {scanState === "loading" ? (
              <ScanVerdictSkeleton />
            ) : !report ? (
              <SpotlightCard className="flex flex-1 flex-col items-center justify-center p-10 text-center border-dashed border-[var(--border-strong)]">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent)]">
                  <FileText className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-2xl font-medium text-[var(--text-primary)]">
                  Ready to inspect your deal
                </h2>
                <p className="mt-2 max-w-sm text-sm text-[var(--text-secondary)] leading-relaxed">
                  Paste your contract text or upload a `.txt` / `.md` file on the left, enter the
                  offered fee, and run a private 12-rule audit.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <Link
                    href="/calculator"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface)]"
                  >
                    Open usage pricer
                    <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
                  </Link>
                </div>
              </SpotlightCard>
            ) : (
              <>
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                >
                  <SpotlightCard className="p-6 border-[var(--border-strong)] shadow-[var(--shadow-md)]">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                      <DealScoreMeter score={report.score} verdict={report.verdict} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-medium text-[var(--text-muted)] truncate">
                            {report.title}
                          </p>
                          <div className="no-print flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => void copyShareSummary()}
                              title="Copy audit summary"
                              aria-label="Copy audit summary"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              {shareState === "success" ? (
                                <Check className="h-3.5 w-3.5 text-[var(--good)]" />
                              ) : (
                                <Share2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => window.print()}
                              title="Print scorecard PDF"
                              aria-label="Print scorecard PDF"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <Printer className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </button>
                          </div>
                        </div>

                        <p className="mt-1 font-serif text-2xl font-medium tracking-tight text-[var(--text-primary)]">
                          {report.flaggedCount} clause{report.flaggedCount === 1 ? "" : "s"} flagged
                        </p>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {report.criticalCount} critical, {report.wordCount} words checked locally
                        </p>

                        {report.baseFee > 0 && (
                          <div className="mt-4">
                            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                                style={{ width: `${basePct}%`, transformOrigin: "left" }}
                                className="h-full bg-[var(--bar-base)]"
                              />
                              {missedPct > 0 && (
                                <motion.div
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: 1 }}
                                  transition={{ duration: 0.5, delay: 0.1, ease: EDITORIAL_EASE }}
                                  style={{ width: `${missedPct}%`, transformOrigin: "left" }}
                                  className="h-full bg-[var(--accent)]"
                                />
                              )}
                            </div>
                            <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs">
                              <div>
                                <p className="text-[var(--text-muted)]">Est. unpaid rights</p>
                                <p
                                  className={`mt-0.5 font-mono text-base font-semibold tabular-nums ${
                                    report.estimatedMissedValue > 0
                                      ? "text-[var(--accent)]"
                                      : "text-[var(--good)]"
                                  }`}
                                >
                                  {formatMoney(report.estimatedMissedValue, report.currency)}
                                </p>
                              </div>
                              <div>
                                <p className="text-[var(--text-muted)]">Suggested counter</p>
                                <p className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums">
                                  {formatMoney(report.recommendedTotal, report.currency)}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="no-print mt-5 flex flex-wrap gap-2.5 border-t border-[var(--border-subtle)] pt-5">
                      <TactileButton
                        variant="secondary"
                        onClick={() => void copyCounterEmail()}
                        status={copyState}
                        successLabel="Copied email"
                        className="h-11 flex-1 px-4"
                      >
                        <Copy className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                        {report.flaggedCount === 0 ? "Copy reply email" : "Copy counter-email"}
                      </TactileButton>
                      <Link
                        href="/calculator"
                        className="btn-sheen inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-sm font-medium text-[var(--bg-base)] shadow-[var(--inner-highlight)] transition-opacity hover:opacity-92 whitespace-nowrap"
                      >
                        Open usage pricer
                        <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                      </Link>
                    </div>
                  </SpotlightCard>
                </motion.div>

                <div className="flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ink)] p-5 text-[var(--surface-ink-text)] shadow-[var(--shadow-md)] overflow-hidden">
                  <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="text-xs font-medium text-stone-300">
                      {report.flaggedCount === 0 ? "Confirmation email draft" : "Draft pushback email"}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyCounterEmail()}
                      className="no-print text-xs text-stone-300 transition-colors hover:text-white cursor-pointer"
                    >
                      Copy all
                    </button>
                  </div>
                  <pre className="max-h-56 overflow-auto font-mono text-xs leading-relaxed text-stone-200 whitespace-pre-wrap break-words">
                    {report.combinedCounterEmail}
                  </pre>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Findings List (only rendered after scanning a real contract) */}
        {report && (
          <div className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <h2 className="font-serif text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                Clause-by-clause redline audit
              </h2>

              <div className="no-print">
                <AnimatedTabs
                  layoutId="dg-filter-pill"
                  ariaLabel="Filter findings"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { id: "all", label: `All (${report.findings.length})` },
                    { id: "flagged", label: `Flagged (${report.flaggedCount})` },
                    { id: "critical", label: `Critical (${report.criticalCount})` },
                    { id: "good", label: `Protected (${report.findings.length - report.flaggedCount})` },
                  ]}
                />
              </div>
            </div>

            <div className="space-y-3">
              {visibleFindings.map((finding, idx) => (
                <ClauseFindingCard
                  key={`${report.id}-${finding.id}`}
                  finding={finding}
                  currency={report.currency}
                  defaultOpen={finding.triggered && idx < 4}
                />
              ))}
            </div>
          </div>
        )}

        {/* Editorial 4-Category Audit Coverage Ledger */}
        <ScrollReveal className="no-print mt-16 border-t border-[var(--border-subtle)] pt-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-serif text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              What the 12-rule engine checks
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Deterministic phrase &amp; negation rules, zero server uploads
            </p>
          </div>
          <div className="mt-6 grid gap-x-8 gap-y-6 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {COVERAGE_CATEGORIES.map((cat) => (
              <div key={cat.name}>
                <h3 className="text-sm font-medium text-[var(--text-primary)]">{cat.name}</h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {cat.checks}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
            role="status"
            className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[var(--toast-bg)] px-4 py-2.5 text-xs font-medium text-[var(--toast-ink)] shadow-lg"
          >
            <Check className="h-3.5 w-3.5 text-[var(--toast-check)]" strokeWidth={2.2} aria-hidden="true" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
