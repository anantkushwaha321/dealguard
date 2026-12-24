import {
  formatMoney,
  LEGAL_DISCLAIMER,
  type CurrencyCode,
} from "@/lib/contract-rules";

export interface QuoteInput {
  creatorName: string;
  brandName: string;
  currency: CurrencyCode;
  baseFee: number;
  deliverablesCount: number;
  organicMonths: number; // 0, 1, 3, 6, 12
  paidAdsMonths: number; // 0, 1, 3, 6, 12
  whitelistingMonths: number; // 0, 1, 3, 6, 12
  exclusivityMonths: number; // 0, 1, 3, 6, 12
  perpetualBuyout: boolean;
  includeRawFootage: boolean;
  rushDelivery: boolean;
  revisionCap: number;
  depositSplit: "50-50" | "100-upfront" | "30-70";
}

export interface QuoteLineItem {
  label: string;
  note: string;
  amount: number;
}

export interface QuoteBreakdown {
  lineItems: QuoteLineItem[];
  productionSubtotal: number;
  total: number;
  depositNow: number;
  balanceOnDelivery: number;
  counterEmail: string;
  addendumMarkdown: string;
}

export function calculateFairQuote(input: QuoteInput): QuoteBreakdown {
  const deliverables = Math.max(1, Math.round(input.deliverablesCount || 1));
  const unitFee = Math.max(0, Number.isFinite(input.baseFee) ? input.baseFee : 0);
  const productionSubtotal = unitFee * deliverables;

  const lineItems: QuoteLineItem[] = [
    {
      label: `Base production (${deliverables} deliverable${deliverables > 1 ? "s" : ""})`,
      note: `Includes ${input.revisionCap} consolidated revision round${input.revisionCap === 1 ? "" : "s"} & 30-day organic post`,
      amount: productionSubtotal,
    },
  ];

  // Organic extension beyond first 30 days (+15% per extra month, capped cleanly)
  if (!input.perpetualBuyout && input.organicMonths > 1) {
    const extraMonths = input.organicMonths - 1;
    lineItems.push({
      label: `Extended organic license (${input.organicMonths} months)`,
      note: `+15% per additional month beyond initial 30 days`,
      amount: Math.round(productionSubtotal * 0.15 * extraMonths),
    });
  }

  // Paid media ads (+30% per 30 days)
  if (!input.perpetualBuyout && input.paidAdsMonths > 0) {
    lineItems.push({
      label: `Paid media / brand ad usage (${input.paidAdsMonths} mo)`,
      note: `+30% of production fee per month`,
      amount: Math.round(productionSubtotal * 0.3 * input.paidAdsMonths),
    });
  }

  // Whitelisting / Spark Ads (+25% per 30 days)
  if (!input.perpetualBuyout && input.whitelistingMonths > 0) {
    lineItems.push({
      label: `Whitelisting / Spark Ads (${input.whitelistingMonths} mo)`,
      note: `+25% per month for running ads from creator handle`,
      amount: Math.round(productionSubtotal * 0.25 * input.whitelistingMonths),
    });
  }

  // Perpetual buyout replaces timed usage multipliers
  if (input.perpetualBuyout) {
    lineItems.push({
      label: "Perpetual worldwide buyout (non-AI)",
      note: "2.5x base planning multiplier (excludes AI training/cloning)",
      amount: Math.round(productionSubtotal * 2.5),
    });
  }

  // Category exclusivity (+15% per month)
  if (input.exclusivityMonths > 0) {
    lineItems.push({
      label: `Category exclusivity (${input.exclusivityMonths} mo)`,
      note: "Named direct competitors only (+15%/month)",
      amount: Math.round(productionSubtotal * 0.15 * input.exclusivityMonths),
    });
  }

  // Raw footage handoff (+40%)
  if (input.includeRawFootage) {
    lineItems.push({
      label: "Raw footage / unedited B-roll handoff",
      note: "+40% asset handoff fee",
      amount: Math.round(productionSubtotal * 0.4),
    });
  }

  // Rush turnaround (<72h) (+35%)
  if (input.rushDelivery) {
    lineItems.push({
      label: "Rush delivery (<72 hours)",
      note: "+35% expedited shoot & edit fee",
      amount: Math.round(productionSubtotal * 0.35),
    });
  }

  const total = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const depositRatio =
    input.depositSplit === "100-upfront"
      ? 1
      : input.depositSplit === "30-70"
      ? 0.3
      : 0.5;
  const depositNow = Math.round(total * depositRatio);
  const balanceOnDelivery = total - depositNow;

  const brand = input.brandName.trim() || "[Brand Name]";
  const creator = input.creatorName.trim() || "[Your Name]";

  const emailLines = lineItems
    .map((item) => `- ${item.label}: ${formatMoney(item.amount, input.currency)}`)
    .join("\n");

  const counterEmail = `Hi ${brand} team,

Thanks again for reaching out — I would love to bring this campaign to life. Based on the deliverables and usage rights requested, here is a clean itemized quote:

${emailLines}

Total: ${formatMoney(total, input.currency)}
Payment terms: ${formatMoney(depositNow, input.currency)} upfront deposit to book dates; ${formatMoney(balanceOnDelivery, input.currency)} due Net 15 upon delivery.
Protection notes: Includes ${input.revisionCap} consolidated revision round${input.revisionCap === 1 ? "" : "s"}, portfolio rights after launch, no AI training/voice cloning, and a standard 50% deposit kill fee if cancelled after signing.

Happy to adjust usage duration or scope if you are working toward a specific target budget!

Best,
${creator}`;

  const addendumMarkdown = `> **DISCLAIMER:** ${LEGAL_DISCLAIMER}

# Creator Brand Deal Term Sheet & Addendum

- **Creator:** ${creator}
- **Brand:** ${brand}
- **Generated:** ${new Date().toISOString().slice(0, 10)}
- **Total Fee:** ${formatMoney(total, input.currency)}

## Itemized Fee Schedule
${lineItems.map((i) => `- **${i.label}** — ${formatMoney(i.amount, input.currency)} *(${i.note})*`).join("\n")}

## Key Protective Terms (Plain-English Draft)
1. **Payment & Kill Fee:** ${formatMoney(depositNow, input.currency)} non-refundable deposit upon signing; balance of ${formatMoney(balanceOnDelivery, input.currency)} payable Net 15 upon final delivery. Overdue balances accrue 1.5% monthly late fee.
2. **Scope & Revisions:** Includes up to ${input.revisionCap} consolidated revision round${input.revisionCap === 1 ? "" : "s"} within the approved brief. Extra edits or reshoots billed separately at 25% of base fee per round.
3. **Rights & AI Carve-Out:** ${
    input.perpetualBuyout
      ? "Perpetual commercial license granted strictly for agreed campaign channels. Underlying copyright remains with Creator unless separately assigned."
      : `Organic usage: ${Math.max(1, input.organicMonths)} month(s). Paid ads: ${input.paidAdsMonths} month(s). Whitelisting/Spark Ads: ${input.whitelistingMonths} month(s).`
  } Brand shall NOT use Creator's voice, face, or footage for AI/ML model training or synthetic avatars without separate written agreement.
4. **Portfolio & Liability:** Creator retains portfolio/showreel display rights post-launch. Liability is mutual and capped at fees paid under this agreement.
5. **Exclusivity:** ${
    input.exclusivityMonths > 0
      ? `Limited to named direct competitors (max 3 brands) for ${input.exclusivityMonths} month(s).`
      : "Non-exclusive engagement."
  }
`;

  return {
    lineItems,
    productionSubtotal,
    total,
    depositNow,
    balanceOnDelivery,
    counterEmail,
    addendumMarkdown,
  };
}
