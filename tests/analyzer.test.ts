import { describe, expect, it } from "vitest";
import { analyzeContract, buildRedlineSegments } from "@/lib/analyzer";
import { FIXTURE_CONTRACTS } from "./fixtures";

describe("DealGuard analyzer", () => {
  it("flags major traps in a predatory UGC buyout contract", () => {
    const report = analyzeContract({
      text: FIXTURE_CONTRACTS.predatoryUgc,
      baseFee: 300,
      currency: "USD",
    });

    expect(report.findings).toHaveLength(12);
    expect(report.score).toBeLessThan(30);
    expect(report.verdict).toBe("Walk or Re-Price");
    expect(report.criticalCount).toBeGreaterThanOrEqual(2);
    expect(report.estimatedMissedValue).toBeGreaterThan(300 * 3);

    const perp = report.findings.find((f) => f.id === "perpetuity")!;
    expect(perp.triggered).toBe(true);
    expect(perp.matchedSnippet?.toLowerCase()).toContain("in perpetuity");
  });

  it("catches AI training and whitelisting in INR deal", () => {
    const report = analyzeContract({
      text: FIXTURE_CONTRACTS.aiWhitelisting,
      baseFee: 25000,
      currency: "INR",
    });

    expect(report.findings.find((f) => f.id === "ai-likeness")?.triggered).toBe(true);
    expect(report.findings.find((f) => f.id === "whitelisting-paid")?.triggered).toBe(true);
    expect(report.findings.find((f) => f.id === "exclusivity")?.triggered).toBe(true);
    expect(report.findings.find((f) => f.id === "net-60-90")?.triggered).toBe(true);
  });

  it("rewards clean creator-friendly contracts as 100/100 Safe to Sign", () => {
    const report = analyzeContract({
      text: FIXTURE_CONTRACTS.cleanDeal,
      baseFee: 1200,
      currency: "USD",
    });

    expect(report.score).toBe(100);
    expect(report.verdict).toBe("Safe to Sign");
    expect(report.criticalCount).toBe(0);
    expect(report.findings.find((f) => f.id === "whitelisting-paid")?.triggered).toBe(false);
    expect(report.findings.find((f) => f.id === "ai-likeness")?.triggered).toBe(false);
    expect(report.findings.find((f) => f.id === "uncapped-liability")?.triggered).toBe(false);
  });

  it("produces inline redline segments for risky phrases and ignores negated clean clauses", () => {
    const segs = buildRedlineSegments(FIXTURE_CONTRACTS.predatoryUgc);
    const tagged = segs.filter((s) => s.ruleCode !== null);
    expect(tagged.length).toBeGreaterThanOrEqual(5);
    expect(tagged.some((s) => s.ruleCode === "DG-01" && /in perpetuity/i.test(s.text))).toBe(true);
    expect(tagged.some((s) => s.ruleCode === "DG-02")).toBe(true);

    const cleanSegs = buildRedlineSegments(FIXTURE_CONTRACTS.cleanDeal);
    expect(cleanSegs.filter((s) => s.ruleCode !== null)).toHaveLength(0);
  });
});
