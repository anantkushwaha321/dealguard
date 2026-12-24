"use client";

import { motion } from "framer-motion";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

export function AnimatedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  tone = "surface",
  ariaLabel,
}: {
  options: TabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  tone?: "surface" | "dark";
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-0.5 rounded-xl border p-1 ${
        tone === "dark"
          ? "border-white/10 bg-white/[0.04]"
          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
      }`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
              active
                ? tone === "dark"
                  ? "text-white"
                  : "text-[var(--text-primary)]"
                : tone === "dark"
                ? "text-stone-400 hover:text-stone-200"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className={`absolute inset-0 -z-10 rounded-lg ${
                  tone === "dark"
                    ? "bg-white/15 border border-white/15"
                    : "bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-sm)]"
                }`}
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
