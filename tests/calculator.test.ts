import { describe, expect, it } from "vitest";
import { calculateFairQuote } from "@/lib/calculator";

describe("DealGuard calculator", () => {
  it("computes timed usage, whitelisting, exclusivity, raw footage, and deposit split", () => {
    const quote = calculateFairQuote({
      creatorName: "Aanya",
      brandName: "Solis",
      currency: "USD",
      baseFee: 500,
      deliverablesCount: 2,
      organicMonths: 1,
      paidAdsMonths: 3,
      whitelistingMonths: 2,
      exclusivityMonths: 1,
      perpetualBuyout: false,
      includeRawFootage: true,
      rushDelivery: false,
      revisionCap: 2,
      depositSplit: "50-50",
    });

    // production = 1000, paid = 900, whitelist = 500, exclusivity = 150, raw = 400 -> 2950
    expect(quote.productionSubtotal).toBe(1000);
    expect(quote.total).toBe(2950);
    expect(quote.depositNow).toBe(1475);
    expect(quote.balanceOnDelivery).toBe(1475);
    expect(quote.counterEmail).toContain("$2,950");
    expect(quote.addendumMarkdown).toContain("does NOT constitute legal advice");
  });

  it("applies perpetual buyout multiplier cleanly in INR without double-charging timed usage", () => {
    const quote = calculateFairQuote({
      creatorName: "Kabir",
      brandName: "Kala Co",
      currency: "INR",
      baseFee: 20000,
      deliverablesCount: 1,
      organicMonths: 12,
      paidAdsMonths: 12,
      whitelistingMonths: 12,
      exclusivityMonths: 0,
      perpetualBuyout: true,
      includeRawFootage: false,
      rushDelivery: false,
      revisionCap: 2,
      depositSplit: "100-upfront",
    });

    // 20000 + 2.5*20000 = 70000
    expect(quote.total).toBe(70000);
    expect(quote.depositNow).toBe(70000);
    expect(quote.balanceOnDelivery).toBe(0);
    expect(quote.addendumMarkdown).toContain("₹70,000");
  });
});
