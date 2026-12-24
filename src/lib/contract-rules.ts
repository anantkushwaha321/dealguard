export const LEGAL_DISCLAIMER =
  "DealGuard provides educational contract clause checks and creator pricing benchmarks for negotiation prep only. It does NOT constitute legal advice, representation, or a binding tariff. Consult a qualified contract or entertainment attorney for formal review.";

export type CurrencyCode = "USD" | "INR" | "GBP" | "EUR";

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; locale: string; label: string; sampleBase: number }
> = {
  USD: { symbol: "$", locale: "en-US", label: "USD ($)", sampleBase: 350 },
  INR: { symbol: "₹", locale: "en-IN", label: "INR (₹)", sampleBase: 18000 },
  GBP: { symbol: "£", locale: "en-GB", label: "GBP (£)", sampleBase: 300 },
  EUR: { symbol: "€", locale: "en-IE", label: "EUR (€)", sampleBase: 325 },
};

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCY_META[currency];
  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export type RiskSeverity = "critical" | "high" | "medium" | "good";

export interface ContractRuleDef {
  id: string;
  code: string;
  title: string;
  category: "Rights & IP" | "Paid Media & AI" | "Scope & Exit" | "Payment & Liability";
  severity: RiskSeverity;
  weight: number;
  addOnMultiplier: number; // % of base fee estimated left on table when tripped
  mode: "flag-if-matched" | "flag-if-missing";
  patterns: RegExp[];
  safeOverridePatterns?: RegExp[];
  whyItHurts: string;
  counterRedline: string;
  emailSnippet: string;
}

export const CONTRACT_RULES: ContractRuleDef[] = [
  {
    id: "perpetuity",
    code: "DG-01",
    title: "Perpetual / unlimited usage rights",
    category: "Rights & IP",
    severity: "critical",
    weight: 18,
    addOnMultiplier: 2.5,
    mode: "flag-if-matched",
    patterns: [
      /\bin perpetuity\b/i,
      /\bperpetual\s+(worldwide\s+)?(license|rights?|usage|use)\b/i,
      /\bforever\b/i,
      /\bno\s+expiration\b/i,
      /\bunlimited\s+(time|duration|term)\b/i,
    ],
    whyItHurts:
      "Lets the brand run your face, voice, and video forever without paying renewal fees—even if the ad turns into their top performer.",
    counterRedline:
      "Usage rights are limited to 90 days (organic) or 30/90 days (paid media) from live date. Renewal requires separate written agreement; perpetual buyout priced at 2.5x–3x base fee.",
    emailSnippet:
      "I noticed the draft includes perpetual usage rights. My base fee covers 30 days organic posting. If you need 3–6 months paid usage or a full buyout, I am happy to add a transparent license option.",
  },
  {
    id: "ip-buyout",
    code: "DG-02",
    title: "Full IP / work-for-hire ownership transfer",
    category: "Rights & IP",
    severity: "critical",
    weight: 16,
    addOnMultiplier: 1.5,
    mode: "flag-if-matched",
    patterns: [
      /\bwork[\s-]for[\s-]hire\b/i,
      /\bfull\s+(ip|intellectual property)\s+(ownership|assignment|transfer)\b/i,
      /\ball\s+right,?\s+title,?\s+and\s+interest\b/i,
      /\bassigns?\s+all\s+copyright\b/i,
      /\birrevocable\s+and\s+exclusive\s+(license|ownership)\b/i,
    ],
    whyItHurts:
      "Transfers full copyright so the brand can resell, sub-license, or chop up your footage across unrelated brands without crediting or paying you again.",
    counterRedline:
      "Creator retains underlying copyright and grants Brand a limited, non-transferable, time-bound commercial license solely for the agreed campaign deliverables.",
    emailSnippet:
      "Because copyright ownership exceeds a standard campaign license, could we switch from 'work-for-hire' to a fixed-term commercial license—or quote an IP buyout separately?",
  },
  {
    id: "whitelisting-paid",
    code: "DG-03",
    title: "Paid media, whitelisting or Spark Ads",
    category: "Paid Media & AI",
    severity: "high",
    weight: 12,
    addOnMultiplier: 0.55,
    mode: "flag-if-matched",
    patterns: [
      /\bwhitelisting\b/i,
      /\bspark\s*ads?\b/i,
      /\bpartnership\s*ads?\b/i,
      /\bpaid\s+(social|media|advertising|amplification|usage)\b/i,
      /\bdark\s+post/i,
      /\bboost(ed|ing)?\s+(post|content|video)/i,
    ],
    safeOverridePatterns: [
      /\b(whitelisting|paid\s+usage|paid\s+media|spark\s*ads?)\s+.{0,40}(excluded|not\s+included|billed\s+separately|optional\s+add[\s-]?on)\b/i,
      /\bseparate\s+paid\s+usage\s+fee\b/i,
    ],
    whyItHurts:
      "Running ads from your handle (Spark Ads / Partnership Ads) borrows your personal credibility and audience trust—typically billed as a separate monthly add-on.",
    counterRedline:
      "Paid media usage (+30%/30d) and creator handle whitelisting/Spark Ads (+25–30%/30d) are licensed separately with fixed start/end dates and optional ad-spend cap.",
    emailSnippet:
      "Happy to enable whitelisting/paid ads! Since that amplifies the video through my profile, I separate it as a 30-day add-on (+30% paid usage, +25–30% whitelisting) so timelines stay crystal clear.",
  },
  {
    id: "ai-likeness",
    code: "DG-04",
    title: "AI training, voice cloning or synthetic likeness",
    category: "Paid Media & AI",
    severity: "critical",
    weight: 16,
    addOnMultiplier: 2.0,
    mode: "flag-if-matched",
    patterns: [
      /\bartificial\s+intelligence\b/i,
      /\b\bAI\b\s+(training|avatar|clone|cloning|generated|likeness|voice|model)/i,
      /\bmachine\s+learning\b/i,
      /\bsynthetic\s+(media|voice|likeness)/i,
      /\bdigital\s+twin\b/i,
      /\bderivative\s+works?\b/i,
    ],
    safeOverridePatterns: [
      /\bprohibit(ed|s)?\s+(AI|artificial intelligence)/i,
      /\bno\s+AI\s+(training|cloning)/i,
      /\bshall\s+not\s+use.*AI\b/i,
    ],
    whyItHurts:
      "Allows the brand to clone your face/voice or train generative AI models to produce new ads without hiring you ever again.",
    counterRedline:
      "Brand shall NOT use Creator's likeness, voice, video, or transcripts to train AI/ML models, generate synthetic media, or create digital avatars without a separate written AI license.",
    emailSnippet:
      "I do not grant rights for AI model training, voice cloning, or synthetic likeness generation under this campaign fee. Could we add a quick carve-out confirming AI/ML usage is excluded?",
  },
  {
    id: "exclusivity",
    code: "DG-05",
    title: "Broad category exclusivity / non-compete",
    category: "Scope & Exit",
    severity: "high",
    weight: 10,
    addOnMultiplier: 0.4,
    mode: "flag-if-matched",
    patterns: [
      /\bexclusiv(e|ity)\b/i,
      /\bnon[\s-]?compete\b/i,
      /\bcompeting\s+(brand|product|service|company)/i,
      /\bcompetitor(s)?\b/i,
    ],
    safeOverridePatterns: [
      /\bno\s+exclusivity\b/i,
      /\bnon[\s-]?exclusive\b/i,
    ],
    whyItHurts:
      "Locks you out of paid sponsorships with every rival in a vague category (like 'all skincare' or 'all fintech apps') while only paying for one post.",
    counterRedline:
      "Exclusivity is limited strictly to named direct competitors (max 3 brands) for 30 days following posting, billed at +15%–25% of base fee per 30-day window.",
    emailSnippet:
      "To avoid blocking unrelated future sponsors, could we narrow exclusivity to 2–3 named direct competitors for 30 days, with a standard exclusivity fee added?",
  },
  {
    id: "unlimited-revisions",
    code: "DG-06",
    title: "Unlimited revisions or subjective approval trap",
    category: "Scope & Exit",
    severity: "high",
    weight: 10,
    addOnMultiplier: 0.25,
    mode: "flag-if-matched",
    patterns: [
      /\bunlimited\s+(revisions?|edits?|changes?|reshoots?)\b/i,
      /\buntil\s+(brand|client|company)\s+(is\s+)?(fully\s+)?satisf[a-z]*\b/i,
      /\bas\s+many\s+revisions?\s+as\s+(needed|required)\b/i,
      /\bsole\s+discretion\s+to\s+reject\b/i,
    ],
    whyItHurts:
      "Creates endless unpaid re-edits and reshoots when stakeholders keep changing creative direction after the brief was approved.",
    counterRedline:
      "Includes up to 2 rounds of consolidated minor edits aligned with the approved brief. Out-of-scope edits or full reshoots are billed at 25% of base fee per round.",
    emailSnippet:
      "To keep delivery on schedule for both teams, I include 2 rounds of consolidated edits against the approved brief, with any major script pivots or extra reshoots quoted separately.",
  },
  {
    id: "raw-footage",
    code: "DG-07",
    title: "Raw footage / project file handoff included free",
    category: "Rights & IP",
    severity: "medium",
    weight: 6,
    addOnMultiplier: 0.4,
    mode: "flag-if-matched",
    patterns: [
      /\braw\s+(footage|files?|clips?|video|assets?)\b/i,
      /\bunedit(ed)?\s+(footage|clips?|video)\b/i,
      /\bproject\s+files?\b/i,
      /\bsource\s+files?\b/i,
    ],
    safeOverridePatterns: [
      /\braw\s+footage\s+(excluded|not\s+included|billed\s+separately)\b/i,
    ],
    whyItHurts:
      "Raw clips let a brand edit dozens of extra ad variations from one shoot—effectively turning one paid deliverable into ten.",
    counterRedline:
      "Deliverables include edited final masters only. Raw/unedited B-roll or project files require an optional +40%–50% asset handoff fee.",
    emailSnippet:
      "Final edited exports are included in the base quote. If your editing team also wants the raw B-roll clips to remix additional hooks, I can add that as a +40% package option.",
  },
  {
    id: "net-60-90",
    code: "DG-08",
    title: "Delayed payment window (Net 60 / Net 90+)",
    category: "Payment & Liability",
    severity: "high",
    weight: 10,
    addOnMultiplier: 0,
    mode: "flag-if-matched",
    patterns: [
      /\bnet[\s-]?(45|60|90|120)\b/i,
      /\bwithin\s+(45|60|90|120)\s+days\b/i,
    ],
    whyItHurts:
      "Turns you into an interest-free lender for 2–3 months after you already paid for props, gear, and editing.",
    counterRedline:
      "Payment is 50% upfront upon contract signature to reserve production dates, and 50% Net 15 upon delivery (or prior to live posting).",
    emailSnippet:
      "Standard booking terms are 50% deposit upon signing and 50% Net 15 from delivery—would your AP team be able to align with Net 15 or Net 30 instead of Net 60/90?",
  },
  {
    id: "uncapped-liability",
    code: "DG-09",
    title: "Uncapped liability or broad indemnification",
    category: "Payment & Liability",
    severity: "high",
    weight: 10,
    addOnMultiplier: 0,
    mode: "flag-if-matched",
    patterns: [
      /\bunlimited\s+liability\b/i,
      /\bindemnify,?\s+defend,?\s+and\s+hold\s+harmless\b/i,
      /\bconsequential\s+damages\b/i,
    ],
    safeOverridePatterns: [
      /\bliability\s+(shall\s+be\s+)?capped\s+at\s+(the\s+)?fees?\s+paid\b/i,
      /\bnot\s+exceed\s+(the\s+)?total\s+fees?\b/i,
    ],
    whyItHurts:
      "Can leave you personally liable for legal bills or damages far greater than what you earned on the sponsorship.",
    counterRedline:
      "Total aggregate liability under this agreement is mutual and capped at the total fees paid or payable for the affected campaign.",
    emailSnippet:
      "Could we make indemnification mutual and cap total liability at the fees paid under this agreement? That keeps risk proportional to the project size.",
  },
  {
    id: "kill-fee-missing",
    code: "DG-10",
    title: "Missing kill fee / cancellation protection",
    category: "Scope & Exit",
    severity: "medium",
    weight: 6,
    addOnMultiplier: 0.25,
    mode: "flag-if-missing",
    patterns: [
      /\bkill\s+fee\b/i,
      /\bcancellation\s+fee\b/i,
      /\bnon[\s-]?refundable\s+deposit\b/i,
      /\bif\s+(brand|client)\s+cancels.{0,80}(50%|25%|deposit|paid)\b/i,
    ],
    whyItHurts:
      "If the brand cancels after you blocked dates, bought props, or filmed draft takes, you risk getting paid zero.",
    counterRedline:
      "If Brand cancels after signing, the 50% deposit is non-refundable (25% kill fee if cancelled before filming; 100% if cancelled after delivery).",
    emailSnippet:
      "Could we add a quick cancellation/kill-fee line so production time reserved on my calendar is protected if the campaign pauses?",
  },
  {
    id: "portfolio-missing",
    code: "DG-11",
    title: "Missing creator portfolio / reel rights",
    category: "Rights & IP",
    severity: "medium",
    weight: 5,
    addOnMultiplier: 0,
    mode: "flag-if-missing",
    patterns: [
      /\bportfolio\b/i,
      /\bshowreel\b/i,
      /\bself[\s-]?promotion\b/i,
      /\bdisplay\s+(the\s+)?work\b/i,
    ],
    whyItHurts:
      "Without explicit portfolio permission, you technically cannot showcase the video you created to win higher-paying clients.",
    counterRedline:
      "Creator retains the right to display final approved deliverables in their personal portfolio, website, case studies, and pitch decks after public launch.",
    emailSnippet:
      "Mind if we add a sentence confirming I can feature the finished video in my portfolio once it is publicly live?",
  },
  {
    id: "deposit-latefee-missing",
    code: "DG-12",
    title: "Missing upfront deposit or late-payment fee",
    category: "Payment & Liability",
    severity: "medium",
    weight: 5,
    addOnMultiplier: 0,
    mode: "flag-if-missing",
    patterns: [
      /\b50%\s+(upfront|deposit|advance|upon\s+signing)\b/i,
      /\blate\s+(payment\s+)?fee\b/i,
      /\b1\.5%\s+per\s+month\b/i,
      /\binterest\s+on\s+(overdue|late)\b/i,
    ],
    whyItHurts:
      "Without an upfront deposit or overdue fee, creators carry 100% of ghosting and delayed-invoice risk.",
    counterRedline:
      "50% non-refundable deposit upon signing; remaining 50% due within 15 days of delivery. Overdue balances accrue 1.5% monthly late fee.",
    emailSnippet:
      "My standard terms include a 50% booking deposit upon signing and a 1.5%/month late fee past due date to keep invoicing smooth.",
  },
];

