"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw, X } from "lucide-react";
import {
  APP_VERSION_CODE,
  type RemoteVersionManifest,
} from "@/lib/app-version";

export function UpdateBanner() {
  const [update, setUpdate] = useState<RemoteVersionManifest | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as RemoteVersionManifest;
        if (
          active &&
          typeof data.versionCode === "number" &&
          data.versionCode > APP_VERSION_CODE
        ) {
          setUpdate(data);
        }
      } catch {
        // Silent offline failure — never interrupt user workflow
      }
    }
    void check();
    return () => {
      active = false;
    };
  }, []);

  if (!update || dismissed) return null;

  const mandatory =
    typeof update.minSupportedVersion === "number" &&
    APP_VERSION_CODE < update.minSupportedVersion;

  return (
    <div
      role="status"
      className="no-print border-b border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs text-[var(--text-primary)]"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <RefreshCw className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" strokeWidth={1.8} aria-hidden="true" />
          <p className="truncate">
            <strong className="font-medium">Update available (v{update.versionName}):</strong>{" "}
            <span className="text-[var(--text-secondary)]">
              {update.changelog || "A newer version of DealGuard is ready."}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 text-xs font-medium text-[var(--accent-ink)] cursor-pointer hover:bg-[var(--accent-hover)]"
          >
            Refresh
          </button>
          {update.apkUrl && !update.apkUrl.includes("YOUR_GITHUB_USERNAME") && (
            <a
              href={update.apkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              APK
            </a>
          )}
          {!mandatory && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss update notice"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
