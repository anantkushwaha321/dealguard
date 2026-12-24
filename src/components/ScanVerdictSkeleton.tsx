export function ScanVerdictSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Analyzing contract clauses"
      className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-md)] space-y-5"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="h-28 w-28 rounded-full skeleton-shimmer mx-auto sm:mx-0 shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="h-3 w-36 rounded skeleton-shimmer" />
          <div className="h-7 w-48 rounded skeleton-shimmer" />
          <div className="h-3.5 w-60 rounded skeleton-shimmer" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-11 rounded-lg skeleton-shimmer" />
            <div className="h-11 rounded-lg skeleton-shimmer" />
          </div>
        </div>
      </div>
      <div className="flex gap-2.5 pt-2">
        <div className="h-11 flex-1 rounded-lg skeleton-shimmer" />
        <div className="h-11 flex-1 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  );
}
