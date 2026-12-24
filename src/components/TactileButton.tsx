"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

interface TactileButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "dark" | "ghost";
  status?: "idle" | "loading" | "success";
  successLabel?: string;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function TactileButton({
  children,
  onClick,
  type = "button",
  variant = "primary",
  status = "idle",
  successLabel,
  disabled = false,
  className = "",
  ariaLabel,
}: TactileButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap select-none";

  const variants = {
    primary:
      "btn-sheen bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--btn-inset)] hover:bg-[var(--accent-hover)]",
    dark:
      "btn-sheen bg-[var(--text-primary)] text-[var(--bg-base)] shadow-[var(--inner-highlight)] hover:opacity-92",
    secondary:
      "border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-border)] hover:bg-[var(--bg-surface)]",
    ghost:
      "border border-transparent bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]",
  }[variant];

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || status === "loading"}
      aria-label={ariaLabel}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97, y: 0 }}
      transition={{ duration: 0.14, ease: EDITORIAL_EASE }}
      className={`${base} ${variants} ${className}`}
    >
      {status === "loading" ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{children}</span>
        </>
      ) : status === "success" ? (
        <>
          <Check className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{successLabel ?? children}</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}
