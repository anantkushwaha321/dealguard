"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { FileWarning, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { EDITORIAL_EASE } from "@/components/MotionPrimitives";

const LINKS = [
  { href: "/", label: "Contract scanner" },
  { href: "/calculator", label: "Usage pricer" },
  { href: "/deals", label: "Saved deals" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--nav-bg)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            aria-label="DealGuard home"
            className="flex items-center gap-2.5 text-[var(--text-primary)] font-serif text-xl font-semibold tracking-tight whitespace-nowrap"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--logo-inset)]">
              <FileWarning className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span>DealGuard</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 p-1" aria-label="Primary">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative z-10 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dg-nav-pill"
                      transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 -z-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]"
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          <a
            href="/download.html"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-mono uppercase tracking-[0.12em] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            Showcase &amp; APK
          </a>
          <ThemeToggle />
          <Link
            href="/calculator"
            className="btn-sheen inline-flex h-9 items-center justify-center rounded-lg bg-[var(--text-primary)] px-3.5 text-sm font-medium text-[var(--bg-base)] shadow-[var(--inner-highlight)] transition-opacity hover:opacity-92 whitespace-nowrap"
          >
            Price a deal
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer active:scale-[0.97]"
          >
            {open ? <X className="h-4.5 w-4.5" strokeWidth={1.6} /> : <Menu className="h-4.5 w-4.5" strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 md:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <a
                href="/download.html"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              >
                Showcase &amp; Android APK
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
