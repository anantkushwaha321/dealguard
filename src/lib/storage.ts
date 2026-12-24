import type { DealAuditReport } from "@/lib/analyzer";

const DEALS_KEY = "dealguard_saved_deals_v1";
const LAST_SCAN_KEY = "dealguard_last_scan_v1";
const MAX_SAVED = 10;

export function saveDealAudit(report: DealAuditReport): void {
  try {
    localStorage.setItem(LAST_SCAN_KEY, JSON.stringify(report));
    const existing = loadSavedDeals();
    const filtered = existing.filter((d) => d.id !== report.id);
    const next = [report, ...filtered].slice(0, MAX_SAVED);
    localStorage.setItem(DEALS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLastScan(): DealAuditReport | null {
  try {
    const raw = localStorage.getItem(LAST_SCAN_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DealAuditReport;
  } catch {
    return null;
  }
}

export function loadSavedDeals(): DealAuditReport[] {
  try {
    const raw = localStorage.getItem(DEALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DealAuditReport[]) : [];
  } catch {
    return [];
  }
}

export function removeSavedDeal(id: string): DealAuditReport[] {
  try {
    const next = loadSavedDeals().filter((d) => d.id !== id);
    localStorage.setItem(DEALS_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearAllDeals(): void {
  try {
    localStorage.removeItem(DEALS_KEY);
    localStorage.removeItem(LAST_SCAN_KEY);
  } catch {
    // Ignore
  }
}
