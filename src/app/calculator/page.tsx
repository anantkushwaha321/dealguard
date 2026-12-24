"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Download, Printer } from "lucide-react";
import { AnimatedTabs } from "@/components/AnimatedTabs";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";
import { SpotlightCard } from "@/components/SpotlightCard";
import { TactileButton } from "@/components/TactileButton";
import { calculateFairQuote } from "@/lib/calculator";
import { CURRENCY_META, formatMoney, type CurrencyCode } from "@/lib/contract-rules";
import { loadLastScan } from "@/lib/storage";

const MONTH_OPTIONS = [0, 1, 3, 6, 12];

export default function CalculatorPage() {
  const [creatorName, setCreatorName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [baseFee, setBaseFee] = useState(0);
  const [deliverablesCount, setDeliverablesCount] = useState(1);
  const [organicMonths, setOrganicMonths] = useState(1);
  const [paidAdsMonths, setPaidAdsMonths] = useState(0);
  const [whitelistingMonths, setWhitelistingMonths] = useState(0);
  const [exclusivityMonths, setExclusivityMonths] = useState(0);
  const [perpetualBuyout, setPerpetualBuyout] = useState(false);
  const [includeRawFootage, setIncludeRawFootage] = useState(false);
  const [rushDelivery, setRushDelivery] = useState(false);
  const [revisionCap, setRevisionCap] = useState(2);
  const [depositSplit, setDepositSplit] = useState<"50-50" | "100-upfront" | "30-70">("50-50");
  const [previewTab, setPreviewTab] = useState<"email" | "addendum">("email");
  const [toast, setToast] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "success">("idle");

  useEffect(() => {
    const last = loadLastScan();
    if (last && last.baseFee > 0) {
      setCurrency(last.currency);
      setBaseFee(last.baseFee);
      const maybeBrand = last.title.includes("—")
        ? last.title.split("—")[1]?.trim()
        : last.title;
      if (maybeBrand && !/sample|buyout|clean|sneaky/i.test(maybeBrand)) {
        setBrandName(maybeBrand);
      }
    }
  }, []);

  const quote = useMemo(
    () =>
      calculateFairQuote({
        creatorName,
        brandName,
        currency,
        baseFee,
        deliverablesCount,
        organicMonths,
        paidAdsMonths,
        whitelistingMonths,
        exclusivityMonths,
        perpetualBuyout,
        includeRawFootage,
        rushDelivery,
        revisionCap,
        depositSplit,
      }),
    [
      creatorName,
      brandName,
      currency,
      baseFee,
      deliverablesCount,
      organicMonths,
      paidAdsMonths,
      whitelistingMonths,
      exclusivityMonths,
      perpetualBuyout,
      includeRawFootage,
      rushDelivery,
      revisionCap,
      depositSplit,
    ]
  );

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  async function copyActive() {
    const content = previewTab === "email" ? quote.counterEmail : quote.addendumMarkdown;
    try {
      await navigator.clipboard.writeText(content);
      setCopyState("success");
      showToast(previewTab === "email" ? "Copied counter-offer email" : "Copied addendum markdown");
      setTimeout(() => setCopyState("idle"), 1500);
    } catch {
      showToast("Clipboard blocked");
    }
  }

  function downloadAddendum() {
    const slug = (brandName || "brand").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const blob = new Blob([quote.addendumMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dealguard-addendum-${slug || "deal"}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Downloaded term sheet addendum");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
            Usage rights &amp; fair-deal pricer
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
            Separate base production from paid media, whitelisting, exclusivity, and buyouts.
            Benchmarks are transparent planning rules of thumb, not fixed tariffs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <TactileButton variant="secondary" onClick={() => window.print()} className="h-11 px-4">
            <Printer className="h-4 w-4" strokeWidth={1.6} />
            Print quote
          </TactileButton>
          <TactileButton onClick={downloadAddendum} className="h-11 px-4">
            <Download className="h-4 w-4" strokeWidth={1.7} />
            Download addendum
          </TactileButton>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <SpotlightCard className="no-print space-y-5 p-5 sm:p-6 lg:col-span-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-creator" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Your name
              </label>
              <input
                id="calc-creator"
                placeholder="Your name"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                className="field-focus h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-base)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
            <div>
              <label htmlFor="calc-brand" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Brand name
              </label>
              <input
                id="calc-brand"
                placeholder="Brand partner"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="field-focus h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-base)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
            <div>
              <label htmlFor="calc-curr" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Currency
              </label>
              <select
                id="calc-curr"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="field-focus block h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-base)] px-3 py-0 font-mono text-sm text-[var(--text-primary)] leading-[42px]"
              >
                {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>{CURRENCY_META[code].label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="calc-base" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Base fee / video
              </label>
              <input
                id="calc-base"
                type="number"
                min={0}
                value={baseFee}
                onChange={(e) => setBaseFee(Number(e.target.value))}
                className="field-focus block h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-base)] px-3 py-0 font-mono text-sm text-[var(--text-primary)] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="calc-deliv" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Deliverables
              </label>
              <input
                id="calc-deliv"
                type="number"
                min={1}
                max={20}
                value={deliverablesCount}
                onChange={(e) => setDeliverablesCount(Math.max(1, Number(e.target.value)))}
                className="field-focus block h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-base)] px-3 py-0 font-mono text-sm text-[var(--text-primary)] tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-[var(--border-subtle)] pt-5">
            {[
              { label: "Organic repost license", value: organicMonths, setter: setOrganicMonths, disabled: perpetualBuyout },
              { label: "Paid media ads (+30% / mo)", value: paidAdsMonths, setter: setPaidAdsMonths, disabled: perpetualBuyout },
              { label: "Whitelisting / Spark Ads (+25% / mo)", value: whitelistingMonths, setter: setWhitelistingMonths, disabled: perpetualBuyout },
              { label: "Category exclusivity (+15% / mo)", value: exclusivityMonths, setter: setExclusivityMonths, disabled: false },
            ].map((group) => (
              <div key={group.label} className={group.disabled ? "opacity-45" : ""}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium text-[var(--text-primary)]">{group.label}</span>
                  <span className="font-mono text-[var(--text-muted)] tabular-nums">
                    {group.value === 0 ? "None" : `${group.value} mo`}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {MONTH_OPTIONS.map((m) => (
                    <motion.button
                      key={m}
                      type="button"
                      disabled={group.disabled}
                      whileTap={group.disabled ? undefined : { scale: 0.96 }}
                      onClick={() => group.setter(m)}
                      className={`min-h-[38px] rounded-lg border font-mono text-xs transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        group.value === m
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      {m === 0 ? "0" : `${m}m`}
                    </motion.button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-2.5 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3 text-xs">
            {[
              { label: "Perpetual buyout (2.5x)", checked: perpetualBuyout, toggle: () => setPerpetualBuyout((v) => !v) },
              { label: "Raw footage (+40%)", checked: includeRawFootage, toggle: () => setIncludeRawFootage((v) => !v) },
              { label: "Rush <72h (+35%)", checked: rushDelivery, toggle: () => setRushDelivery((v) => !v) },
            ].map((opt) => (
              <label
                key={opt.label}
                className={`flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3 py-2.5 cursor-pointer transition-colors ${
                  opt.checked
                    ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    opt.checked
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                  }`}
                  aria-hidden="true"
                >
                  {opt.checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                </span>
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={opt.toggle}
                  className="sr-only"
                />
                <span className="font-medium leading-tight">{opt.label}</span>
              </label>
            ))}
          </div>

          <div className="grid gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-rev" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Included revision rounds
              </label>
              <select
                id="calc-rev"
                value={revisionCap}
                onChange={(e) => setRevisionCap(Number(e.target.value))}
                className="field-focus h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-base)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value={1}>1 round</option>
                <option value={2}>2 rounds (recommended)</option>
                <option value={3}>3 rounds</option>
              </select>
            </div>
            <div>
              <label htmlFor="calc-dep" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Payment split
              </label>
              <select
                id="calc-dep"
                value={depositSplit}
                onChange={(e) => setDepositSplit(e.target.value as "50-50" | "100-upfront" | "30-70")}
                className="field-focus h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-base)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value="50-50">50% upfront / 50% Net 15</option>
                <option value="100-upfront">100% upfront</option>
                <option value="30-70">30% upfront / 70% Net 15</option>
              </select>
            </div>
          </div>
        </SpotlightCard>

        {/* Live Itemized Ledger + Copyable Output */}
        <section className="flex flex-col gap-5 lg:col-span-6">
          <SpotlightCard className="p-6 border-[var(--border-strong)] shadow-[var(--shadow-md)]">
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Recommended fair quote</p>
                <motion.p
                  key={quote.total + currency}
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="mt-1 font-mono text-4xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums"
                >
                  {formatMoney(quote.total, currency)}
                </motion.p>
              </div>
              <div className="text-right text-xs text-[var(--text-secondary)] tabular-nums">
                <p>
                  Deposit:{" "}
                  <span className="font-mono text-[var(--text-primary)]">
                    {formatMoney(quote.depositNow, currency)}
                  </span>
                </p>
                <p className="mt-0.5 text-[var(--text-muted)]">
                  Balance:{" "}
                  <span className="font-mono">
                    {formatMoney(quote.balanceOnDelivery, currency)}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-4 divide-y divide-[var(--border-subtle)]">
              {quote.lineItems.map((item) => (
                <div key={item.label} className="flex items-start justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{item.label}</p>
                    <p className="text-xs text-[var(--text-muted)]">{item.note}</p>
                  </div>
                  <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                    {formatMoney(item.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>

          <div className="no-print flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-ink)] text-[var(--surface-ink-text)] shadow-[var(--shadow-md)] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
              <AnimatedTabs
                tone="dark"
                layoutId="dg-calc-tab"
                ariaLabel="Quote output format"
                value={previewTab}
                onChange={setPreviewTab}
                options={[
                  { id: "email", label: "Counter email" },
                  { id: "addendum", label: "Term sheet (.md)" },
                ]}
              />
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
                onClick={() => void copyActive()}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[var(--terminal-btn-bg)] px-3.5 text-xs font-medium text-[var(--terminal-btn-ink)] transition-colors hover:bg-[var(--terminal-btn-hover)] cursor-pointer whitespace-nowrap"
              >
                {copyState === "success" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--terminal-btn-check)]" strokeWidth={2.2} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Copy</span>
                  </>
                )}
              </motion.button>
            </div>
            <pre className="flex-1 overflow-auto p-5 font-mono text-xs leading-relaxed text-stone-200 max-h-[380px] whitespace-pre-wrap break-words">
              {previewTab === "email" ? quote.counterEmail : quote.addendumMarkdown}
            </pre>
          </div>
        </section>
      </div>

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
            <Check className="h-3.5 w-3.5 text-[var(--toast-check)]" strokeWidth={2.2} />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
