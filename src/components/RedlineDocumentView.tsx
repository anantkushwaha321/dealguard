"use client";

import { useMemo } from "react";
import { buildRedlineSegments } from "@/lib/analyzer";

export function RedlineDocumentView({
  text,
  onJumpToRule,
}: {
  text: string;
  onJumpToRule: (ruleId: string) => void;
}) {
  const segments = useMemo(() => buildRedlineSegments(text), [text]);

  if (!text.trim()) {
    return (
      <div className="p-6 text-sm text-[var(--text-muted)]">
        Switch to Edit view and paste a contract to inspect inline redlines.
      </div>
    );
  }

  return (
    <div className="max-h-[348px] overflow-auto bg-[var(--bg-surface)] p-5 font-serif text-[15px] leading-[1.85] text-[var(--text-primary)] whitespace-pre-wrap break-words">
      {segments.map((seg, idx) => {
        if (!seg.ruleId || !seg.severity) {
          return <span key={idx}>{seg.text}</span>;
        }

        const styleClass =
          seg.severity === "critical"
            ? "bg-[var(--redline-crit-bg)] border-b-2 border-[var(--redline-crit-line)] text-[var(--text-primary)]"
            : seg.severity === "high"
            ? "bg-[var(--redline-warn-bg)] border-b-2 border-[var(--redline-warn-line)] text-[var(--text-primary)]"
            : "bg-[var(--redline-med-bg)] border-b-2 border-[var(--redline-med-line)] text-[var(--text-primary)]";

        return (
          <button
            key={idx}
            type="button"
            onClick={() => onJumpToRule(seg.ruleId!)}
            title={`Jump to ${seg.ruleCode}`}
            className={`inline cursor-pointer rounded-sm px-0.5 py-0 text-left font-serif transition-opacity hover:opacity-80 ${styleClass}`}
          >
            <span>{seg.text}</span>
            <sup className="ml-1 font-mono text-[10px] font-semibold text-[var(--accent)] select-none">
              {seg.ruleCode}
            </sup>
          </button>
        );
      })}
    </div>
  );
}
