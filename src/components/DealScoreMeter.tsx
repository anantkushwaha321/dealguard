"use client";

import { motion, useReducedMotion } from "framer-motion";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

export function DealScoreMeter({
  score,
  verdict,
}: {
  score: number;
  verdict: string;
}) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - clamped / 100);

  const color =
    clamped >= 82
      ? "var(--good)"
      : clamped >= 62
      ? "var(--warn)"
      : "var(--crit)";

  const badge =
    clamped >= 82
      ? "bg-[var(--good-soft)] text-[var(--good)] border-[var(--good-border)]"
      : clamped >= 62
      ? "bg-[var(--warn-soft)] text-[var(--warn)] border-[var(--warn-border)]"
      : "bg-[var(--crit-soft)] text-[var(--crit)] border-[var(--crit-border)]";

  return (
    <div className="flex flex-col items-center text-center shrink-0">
      <div className="relative h-28 w-28">
        <svg viewBox="0 0 116 116" className="h-28 w-28 -rotate-90" aria-hidden="true">
          <circle
            cx="58"
            cy="58"
            r={radius}
            fill="none"
            stroke={clamped === 0 ? "var(--crit-border)" : "var(--border)"}
            strokeWidth="8"
          />
          <motion.circle
            cx="58"
            cy="58"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={reduced ? { strokeDashoffset: targetOffset } : { strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
            {clamped}
          </span>
          <span className="font-mono text-[10px] text-[var(--ink-muted)]">/ 100</span>
        </div>
      </div>
      <span className={`mt-2 rounded-md border px-2.5 py-0.5 text-xs font-medium ${badge}`}>
        {verdict}
      </span>
    </div>
  );
}
