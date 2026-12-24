import {
  CONTRACT_RULES,
  type CurrencyCode,
  type RiskSeverity,
} from "@/lib/contract-rules";

export interface ClauseFinding {
  id: string;
  code: string;
  title: string;
  category: string;
  severity: RiskSeverity;
  triggered: boolean;
  mode: "flag-if-matched" | "flag-if-missing";
  matchedSnippet: string | null;
  whyItHurts: string;
  counterRedline: string;
  emailSnippet: string;
  estimatedAddOn: number;
}

export interface DealAuditReport {
  id: string;
  analyzedAt: string;
  title: string;
  currency: CurrencyCode;
  baseFee: number;
  score: number;
  verdict: "Safe to Sign" | "Ask for Edits" | "Counter Firmly" | "Walk or Re-Price";
  estimatedMissedValue: number;
  recommendedTotal: number;
  wordCount: number;
  findings: ClauseFinding[];
  flaggedCount: number;
  criticalCount: number;
  combinedCounterEmail: string;
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?\n])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 0);
}

function findMatchedSnippet(text: string, patterns: RegExp[]): string | null {
  const sentences = splitSentences(text);
  for (const sentence of sentences) {
    if (patterns.some((p) => p.test(sentence))) {
      return sentence.length > 260 ? `${sentence.slice(0, 259)}…` : sentence;
    }
  }
  return null;
}

function verdictFromScore(score: number, criticalCount: number): DealAuditReport["verdict"] {
  if (score >= 82 && criticalCount === 0) return "Safe to Sign";
  if (score >= 62 && criticalCount <= 1) return "Ask for Edits";
  if (score >= 38) return "Counter Firmly";
  return "Walk or Re-Price";
}

function extractTitle(text: string): string {
  const firstLine = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 4);
  if (!firstLine) return "Untitled brand deal";
  return firstLine.length > 60 ? `${firstLine.slice(0, 59)}…` : firstLine;
}

export function analyzeContract(params: {
  text: string;
  baseFee: number;
  currency: CurrencyCode;
  title?: string;
}): DealAuditReport {
  const cleanText = params.text.trim();
  const baseFee = Math.max(0, Number.isFinite(params.baseFee) ? params.baseFee : 0);
  const wordCount = cleanText ? cleanText.split(/\s+/).length : 0;

  let penalty = 0;
  let missedAddOnSum = 0;

  const findings: ClauseFinding[] = CONTRACT_RULES.map((rule) => {
    const safeOverride = rule.safeOverridePatterns?.some((p) => p.test(cleanText)) ?? false;
    const matched = rule.patterns.some((p) => p.test(cleanText));

    let triggered = false;
    let matchedSnippet: string | null = null;

    if (rule.mode === "flag-if-matched") {
      if (matched && !safeOverride) {
        triggered = true;
        matchedSnippet = findMatchedSnippet(cleanText, rule.patterns);
      }
    } else {
      // flag-if-missing
      if (!matched) {
        triggered = true;
        matchedSnippet = null;
      }
    }

    const estimatedAddOn = triggered ? Math.round(baseFee * rule.addOnMultiplier) : 0;
    if (triggered) {
      penalty += rule.weight;
      missedAddOnSum += estimatedAddOn;
    }

    return {
      id: rule.id,
      code: rule.code,
      title: rule.title,
      category: rule.category,
      severity: triggered ? rule.severity : "good",
      triggered,
      mode: rule.mode,
      matchedSnippet,
      whyItHurts: rule.whyItHurts,
      counterRedline: rule.counterRedline,
      emailSnippet: rule.emailSnippet,
      estimatedAddOn,
    };
  });

  // Sort: triggered critical -> high -> medium -> passed
  const rank: Record<RiskSeverity, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    good: 3,
  };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity]);

  const rawScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));
  const flagged = findings.filter((f) => f.triggered);
  const criticalCount = flagged.filter((f) => f.severity === "critical").length;
  const verdict = verdictFromScore(rawScore, criticalCount);

  const combinedCounterEmail =
    flagged.length > 0
      ? `Hi [Brand Contact],

Thank you so much for sending over the draft — I am excited to collaborate on this campaign!

Before I sign, I reviewed the terms and flagged a few quick updates to make sure scope, usage, and timelines are clear for both sides:

${flagged
  .slice(0, 6)
  .map((f, idx) => `${idx + 1}. ${f.title}: ${f.emailSnippet}`)
  .join("\n\n")}

Let me know if these adjustments work on your end and I will sign right away.

Best,
[Your Name]`
      : `Hi [Brand Contact],

Thank you so much for sending over the agreement — I reviewed all terms and everything looks balanced and creator-friendly!

I am happy to sign and get started once shoot dates and final delivery milestones are confirmed.

Best,
[Your Name]`;

  return {
    id: `deal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    analyzedAt: new Date().toISOString(),
    title: params.title?.trim() || extractTitle(cleanText),
    currency: params.currency,
    baseFee,
    score: rawScore,
    verdict,
    estimatedMissedValue: missedAddOnSum,
    recommendedTotal: baseFee + missedAddOnSum,
    wordCount,
    findings,
    flaggedCount: flagged.length,
    criticalCount,
    combinedCounterEmail,
  };
}

export interface RedlineSegment {
  text: string;
  ruleId: string | null;
  ruleCode: string | null;
  severity: RiskSeverity | null;
}

/**
 * Splits raw contract text into safe plain-text and matched-clause segments
 * for zero-XSS inline redline highlighting in React.
 */
export function buildRedlineSegments(text: string): RedlineSegment[] {
  if (!text) return [];
  const matches: Array<{
    start: number;
    end: number;
    ruleId: string;
    ruleCode: string;
    severity: RiskSeverity;
  }> = [];

  for (const rule of CONTRACT_RULES) {
    if (rule.mode !== "flag-if-matched") continue;
    const safeOverride = rule.safeOverridePatterns?.some((p) => p.test(text)) ?? false;
    if (safeOverride) continue;

    for (const pattern of rule.patterns) {
      const globalPattern = new RegExp(
        pattern.source,
        pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`
      );
      let m: RegExpExecArray | null;
      while ((m = globalPattern.exec(text)) !== null) {
        if (m[0].length === 0) break;
        matches.push({
          start: m.index,
          end: m.index + m[0].length,
          ruleId: rule.id,
          ruleCode: rule.code,
          severity: rule.severity,
        });
      }
    }
  }

  if (matches.length === 0) {
    return [{ text, ruleId: null, ruleCode: null, severity: null }];
  }

  // Sort by earliest start, longest match first; resolve overlaps greedily
  matches.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
  const merged: typeof matches = [];
  let cursor = 0;
  for (const match of matches) {
    if (match.start < cursor) continue;
    merged.push(match);
    cursor = match.end;
  }

  const segments: RedlineSegment[] = [];
  let pos = 0;
  for (const match of merged) {
    if (match.start > pos) {
      segments.push({
        text: text.slice(pos, match.start),
        ruleId: null,
        ruleCode: null,
        severity: null,
      });
    }
    segments.push({
      text: text.slice(match.start, match.end),
      ruleId: match.ruleId,
      ruleCode: match.ruleCode,
      severity: match.severity,
    });
    pos = match.end;
  }
  if (pos < text.length) {
    segments.push({
      text: text.slice(pos),
      ruleId: null,
      ruleCode: null,
      severity: null,
    });
  }

  return segments;
}
