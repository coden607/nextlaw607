/**
 * Citation-treatment classification. Pure module, no imports.
 *
 * Keyword rules over the citing context (the sentence/parenthetical around a
 * citation), strongest signal first, with negation care:
 *  - "not overruled" / "has not been overruled" is NOT overruled; a negated
 *    negative signal alone classifies as "cited" (medium confidence) — the
 *    case was discussed and left standing, nothing stronger is claimed.
 *  - "decline to follow" classifies as "distinguished", not "criticized":
 *    the citing court refuses to apply the case without declaring it wrong.
 *    (Documented choice; "wrongly decided"/"unpersuasive" is criticized.)
 *  - "not followed" likewise classifies as "distinguished".
 *  - "affirmed as modified" is "modified", checked before "affirmed".
 *
 * Honesty rules: no/weak evidence yields "unknown" / good-law "unknown",
 * never "good". This is a heuristic over supplied text only — it is not a
 * citator (no Shepard's/KeyCite) and must be labeled as such in UI.
 */

export type TreatmentSignal =
  | "followed"
  | "distinguished"
  | "criticized"
  | "overruled"
  | "reversed"
  | "affirmed"
  | "modified"
  | "vacated"
  | "cited"
  | "unknown";

export type TreatmentConfidence = "high" | "medium" | "low";

export type TreatmentClassification = {
  signal: TreatmentSignal;
  confidence: TreatmentConfidence;
  matchedPhrase: string | null;
};

type Rule = {
  signal: TreatmentSignal;
  confidence: TreatmentConfidence;
  patterns: RegExp[];
  /** What a negated match means, if anything (e.g. "not followed"). */
  negatedSignal?: TreatmentSignal;
};

/** Priority order: dispositive/negative history beats positive treatment. */
const RULES: Rule[] = [
  {
    signal: "overruled",
    confidence: "high",
    patterns: [
      /\boverrul(?:e|es|ed|ing)\b/i,
      /\babrogat(?:e|es|ed|ing)\b/i,
      /\bno longer good law\b/i,
      /\bsuperseded by statute\b/i,
    ],
  },
  {
    signal: "reversed",
    confidence: "high",
    patterns: [/\brevers(?:e|es|ed|ing|al)\b/i],
  },
  {
    signal: "vacated",
    confidence: "high",
    patterns: [
      /\bvacat(?:e|es|ed|ing|ur)\b/i,
      /\bjudgment (?:is |was )?set aside\b/i,
      /\bannul(?:led|s)?\b/i,
    ],
  },
  {
    signal: "modified",
    confidence: "high",
    patterns: [/\baffirmed as modified\b/i, /\bmodif(?:y|ies|ied|ying|ication)\b/i],
  },
  {
    signal: "criticized",
    confidence: "high",
    patterns: [
      /\bcritici[sz](?:e|es|ed|ing|ism)\b/i,
      /\bwrongly decided\b/i,
      /\bcalled into question\b/i,
      /\bdisapproved\b/i,
      /\bdecline[sd]? to extend\b/i,
      /\bunpersuasive\b/i,
      /\bdoubt(?:ed|s)? (?:the )?(?:reasoning|validity|soundness)\b/i,
      /\bquestion(?:ed|s|ing)? the (?:reasoning|validity|soundness)\b/i,
    ],
  },
  {
    signal: "distinguished",
    confidence: "high",
    patterns: [
      /\bdistinguish(?:able|ed|es|ing)?\b/i,
      /\bdecline[sd]? to follow\b/i,
      /\bdecline[sd]? to apply\b/i,
      /\binapposite\b/i,
      /\blimited to its (?:own )?facts\b/i,
      /\bdoes not control\b/i,
      /\bnot controlling (?:here|on these facts)\b/i,
      /\bfactually (?:different|distinguishable)\b/i,
    ],
  },
  {
    signal: "affirmed",
    confidence: "high",
    patterns: [/\baffirm(?:ed|s|ing|ance)?\b/i],
  },
  {
    signal: "followed",
    confidence: "high",
    patterns: [
      /\bfollow(?:ed|s|ing)?\b/i,
      /\breaffirm(?:ed|s|ing)?\b/i,
      /\badher(?:e|es|ed|ing) to\b/i,
      /\bbound by\b/i,
      /\bcontrolling (?:authority|precedent)\b/i,
    ],
    negatedSignal: "distinguished",
  },
  {
    signal: "followed",
    confidence: "medium",
    patterns: [
      /\bappl(?:y|ies|ied|ying)\b/i,
      /\bconsistent with\b/i,
      /\bunder (?:the rule|the holding) (?:of|in)\b/i,
    ],
    negatedSignal: "distinguished",
  },
  {
    signal: "cited",
    confidence: "low",
    patterns: [/\bcit(?:e|es|ed|ing)\b/i, /\bsee\b/i, /\bcf\./i],
  },
];

const NEGATION = /\b(not|never|no|n't|without|fails? to|failed to|refus\w+ to)\b/i;

/** Is the match at `index` negated by a negator in the preceding ~5 words? */
function isNegated(text: string, index: number): boolean {
  const before = text.slice(Math.max(0, index - 60), index);
  // Negation does not cross a clause boundary: "not overruled; we follow
  // it" negates only "overruled".
  const clause = before.split(/[;.!?—–]/).pop() ?? "";
  const tail = clause.split(/\s+/).slice(-6).join(" ");
  return NEGATION.test(tail);
}

export function classifyTreatment(contextText: string): TreatmentClassification {
  const text = (contextText ?? "").trim();
  if (!text) return { signal: "unknown", confidence: "low", matchedPhrase: null };

  let negatedNegative: string | null = null;
  for (const rule of RULES) {
    for (const pattern of rule.patterns) {
      const global = new RegExp(pattern.source, "gi");
      let match: RegExpExecArray | null;
      while ((match = global.exec(text)) !== null) {
        if (isNegated(text, match.index)) {
          if (rule.negatedSignal) {
            return {
              signal: rule.negatedSignal,
              confidence: "medium",
              matchedPhrase: match[0],
            };
          }
          // Negated negative (e.g. "not overruled"): remember it, but a
          // real signal elsewhere in the text still wins.
          if (
            rule.signal === "overruled" ||
            rule.signal === "reversed" ||
            rule.signal === "vacated" ||
            rule.signal === "criticized"
          ) {
            negatedNegative ??= match[0];
          }
          continue;
        }
        return {
          signal: rule.signal,
          confidence: rule.confidence,
          matchedPhrase: match[0],
        };
      }
    }
  }
  if (negatedNegative) {
    return { signal: "cited", confidence: "medium", matchedPhrase: negatedNegative };
  }
  return { signal: "unknown", confidence: "low", matchedPhrase: null };
}

/* ---------------- full citing-context classification ---------------- */

/** Strength order when several mention windows disagree: dispositive /
 * negative history beats positive treatment, which beats a bare cite. */
const SIGNAL_PRIORITY: Record<TreatmentSignal, number> = {
  overruled: 90,
  reversed: 85,
  vacated: 80,
  modified: 70,
  criticized: 65,
  distinguished: 60,
  affirmed: 50,
  followed: 45,
  cited: 10,
  unknown: 0,
};

export function treatmentSignalPriority(signal: TreatmentSignal): number {
  return SIGNAL_PRIORITY[signal] ?? 0;
}

/**
 * Short-name needle for locating mentions of a cited case in a citing
 * opinion: "People v. De Bour" -> "De Bour". Returns null when the short
 * name is too generic to search safely (e.g. "People v Bay" -> "Bay",
 * a common word); the citation needle still applies then.
 */
export function shortCaseNameNeedle(caseName: string): string | null {
  const cleaned = (caseName ?? "").replace(/\s+/g, " ").trim();
  const vs = cleaned.split(/\s+v\.?\s+/i);
  const tail = (vs.length > 1 ? vs[vs.length - 1] : cleaned)
    .replace(/[,;].*$/, "")
    .replace(/\bet al\.?$/i, "")
    .trim();
  if (!tail) return null;
  if (tail.includes(" ")) return tail.length >= 5 ? tail : null;
  return tail.length >= 4 ? tail : null;
}

function needlePattern(needle: string): RegExp | null {
  const trimmed = needle.replace(/\s+/g, " ").trim();
  if (trimmed.length < 3) return null;
  // Tolerate reporter punctuation/spacing variants: "40 NY2d 210" must
  // match "40 N.Y.2d 210" and vice versa. Periods become optional and
  // spaces flexible; everything else is literal.
  const source = trimmed
    .split("")
    .map((ch) => {
      if (ch === " ") return "\\s+";
      if (ch === ".") return "\\.?";
      return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
  return new RegExp(`(?<![A-Za-z0-9])${source}(?![A-Za-z0-9])`, "gi");
}

/**
 * Windows of full opinion text around mentions of the cited case
 * (citation and/or short-name needles). Overlapping windows merge;
 * capped so a much-cited case cannot blow up classification. Empty
 * result means the needles were not located — not that the case is
 * untreated (citation format may differ).
 */
export function extractCitationContexts(
  fullText: string,
  needles: string[],
  options: { windowChars?: number; maxContexts?: number } = {},
): string[] {
  const text = fullText ?? "";
  if (!text.trim()) return [];
  const windowChars = options.windowChars ?? 700;
  const maxContexts = options.maxContexts ?? 8;
  const spans: [number, number][] = [];
  for (const needle of needles) {
    const pattern = needlePattern(needle);
    if (!pattern) continue;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      spans.push([
        Math.max(0, match.index - windowChars),
        Math.min(text.length, match.index + match[0].length + windowChars),
      ]);
      if (spans.length > 200) break;
    }
  }
  if (!spans.length) return [];
  spans.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [spans[0]];
  for (const span of spans.slice(1)) {
    const last = merged[merged.length - 1];
    if (span[0] <= last[1]) last[1] = Math.max(last[1], span[1]);
    else merged.push(span);
  }
  return merged
    .slice(0, maxContexts)
    .map(([start, end]) => text.slice(start, end).replace(/\s+/g, " ").trim());
}

export type FullTextTreatment = TreatmentClassification & {
  /** Mention windows found and classified (0 = needles not located). */
  contextsChecked: number;
  /** Window that produced the winning signal, trimmed for display. */
  contextExcerpt: string | null;
};

/**
 * Classify treatment from the FULL citing opinion: extract windows
 * around mentions of the cited case and classify each, strongest
 * signal wins. This reads far more context than a search snippet, but
 * it is still a keyword heuristic over mention windows — treatment
 * words in a window may concern another case, and it is not a
 * citator. No located mention yields "unknown", never "good".
 */
export function classifyTreatmentInFullText(
  fullText: string,
  needles: string[],
  options: { windowChars?: number; maxContexts?: number } = {},
): FullTextTreatment {
  const contexts = extractCitationContexts(fullText, needles, options);
  if (!contexts.length) {
    return {
      signal: "unknown",
      confidence: "low",
      matchedPhrase: null,
      contextsChecked: 0,
      contextExcerpt: null,
    };
  }
  let best: (TreatmentClassification & { context: string }) | null = null;
  for (const context of contexts) {
    const classification = classifyTreatment(context);
    if (
      !best ||
      treatmentSignalPriority(classification.signal) >
        treatmentSignalPriority(best.signal)
    ) {
      best = { ...classification, context };
    }
  }
  const winner = best as TreatmentClassification & { context: string };
  let excerpt = winner.context;
  if (excerpt.length > 600) {
    const at = winner.matchedPhrase
      ? excerpt.toLowerCase().indexOf(winner.matchedPhrase.toLowerCase())
      : -1;
    const start = at > 250 ? at - 250 : 0;
    excerpt = `${start > 0 ? "…" : ""}${excerpt.slice(start, start + 600).trim()}…`;
  }
  return {
    signal: winner.signal,
    confidence: winner.confidence,
    matchedPhrase: winner.matchedPhrase,
    contextsChecked: contexts.length,
    contextExcerpt: excerpt,
  };
}

export type TreatmentEvent = {
  signal?: TreatmentSignal;
  /** Citing context text; classified when signal is absent. */
  text?: string;
  citation?: string;
  court?: string | null;
  year?: number | null;
  date?: string | null;
};

function eventSignal(event: TreatmentEvent): TreatmentClassification {
  if (event.signal) {
    return { signal: event.signal, confidence: "high", matchedPhrase: null };
  }
  return classifyTreatment(event.text ?? "");
}

function eventTime(event: TreatmentEvent): number | null {
  if (event.date) {
    const t = Date.parse(event.date);
    if (!Number.isNaN(t)) return t;
  }
  if (typeof event.year === "number") return Date.UTC(event.year, 0, 1);
  return null;
}

export type SubsequentHistory = {
  total: number;
  counts: Partial<Record<TreatmentSignal, number>>;
  /** Signal of the most recent dated event, else the last event given. */
  latestSignal: TreatmentSignal;
  hasNegative: boolean;
  summary: string;
};

const NEGATIVE_SIGNALS: readonly TreatmentSignal[] = ["overruled", "reversed", "vacated"];

export function subsequentHistory(events: readonly TreatmentEvent[]): SubsequentHistory {
  const counts: Partial<Record<TreatmentSignal, number>> = {};
  let latestSignal: TreatmentSignal = "unknown";
  let latestTime = -Infinity;
  events.forEach((event, i) => {
    const { signal } = eventSignal(event);
    counts[signal] = (counts[signal] ?? 0) + 1;
    const t = eventTime(event);
    // Dated events order by date; undated keep input order after dated ones
    // only when nothing dated exists.
    const key = t ?? (latestTime === -Infinity ? i : -Infinity);
    if (key >= latestTime) {
      latestTime = key;
      latestSignal = signal;
    }
  });
  const hasNegative = NEGATIVE_SIGNALS.some((s) => (counts[s] ?? 0) > 0);
  const parts = (Object.entries(counts) as [TreatmentSignal, number][])
    .sort((a, b) => b[1] - a[1])
    .map(([signal, n]) => `${signal} ×${n}`);
  const summary =
    events.length === 0
      ? "No subsequent history supplied — treatment unknown."
      : `${events.length} citing event${events.length === 1 ? "" : "s"}: ${parts.join(", ")}. Latest: ${latestSignal}.`;
  return { total: events.length, counts, latestSignal, hasNegative, summary };
}

export type GoodLawStatus = {
  status: "good" | "caution" | "negative" | "unknown";
  label: string;
  redFlags: string[];
};

/**
 * Roll treatment signals up to a good-law call. Thin evidence (nothing, or
 * only cited/unknown) is honestly "unknown" — never "good".
 */
export function goodLawStatus(
  signals: readonly (TreatmentSignal | { signal: TreatmentSignal })[],
): GoodLawStatus {
  const list = signals.map((s) => (typeof s === "string" ? s : s.signal));
  const has = (s: TreatmentSignal) => list.includes(s);
  const redFlags: string[] = [];

  for (const s of NEGATIVE_SIGNALS) {
    if (has(s)) redFlags.push(`Citing authority reports this case ${s}.`);
  }
  if (redFlags.length > 0) {
    return {
      status: "negative",
      label: "Negative treatment — do not cite as good law without checking the later history.",
      redFlags,
    };
  }
  if (has("criticized")) redFlags.push("Criticized / called into question by later authority.");
  if (has("distinguished")) redFlags.push("Distinguished on its facts by later authority.");
  if (has("modified")) redFlags.push("Modified on later review — cite the modified holding.");
  if (redFlags.length > 0) {
    return {
      status: "caution",
      label:
        "Caution — negative or limiting treatment present; read the citing cases before relying on it.",
      redFlags,
    };
  }
  if (has("followed") || has("affirmed")) {
    return {
      status: "good",
      label:
        "No negative treatment in the supplied history (followed/affirmed). Not a citator check.",
      redFlags,
    };
  }
  return {
    status: "unknown",
    label:
      "Treatment unknown — no followed/affirmed or negative signal in the supplied history. Verify before citing.",
    redFlags,
  };
}

export type TimelineEntry = {
  citation: string | null;
  court: string | null;
  year: number | null;
  date: string | null;
  signal: TreatmentSignal;
  confidence: TreatmentConfidence;
  matchedPhrase: string | null;
};

/** Citing cases sorted oldest → newest; undated entries last, input order kept. */
export function treatmentTimeline(citingCases: readonly TreatmentEvent[]): TimelineEntry[] {
  return citingCases
    .map((event, i) => ({ event, i, t: eventTime(event) }))
    .sort((a, b) => {
      if (a.t === null && b.t === null) return a.i - b.i;
      if (a.t === null) return 1;
      if (b.t === null) return -1;
      return a.t - b.t || a.i - b.i;
    })
    .map(({ event }) => {
      const { signal, confidence, matchedPhrase } = eventSignal(event);
      return {
        citation: event.citation ?? null,
        court: event.court ?? null,
        year: event.year ?? null,
        date: event.date ?? null,
        signal,
        confidence,
        matchedPhrase,
      };
    });
}

const STOPWORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "of",
  "to",
  "in",
  "on",
  "at",
  "by",
  "for",
  "with",
  "was",
  "were",
  "is",
  "are",
  "be",
  "been",
  "that",
  "this",
  "it",
  "as",
  "from",
  "had",
  "has",
  "have",
  "not",
  "no",
  "but",
  "where",
  "when",
  "which",
  "who",
  "their",
  "there",
  "than",
  "then",
  "into",
  "over",
  "under",
  "defendant",
  "plaintiff",
  "court",
  "case",
  "held",
  "holding",
]);

function contentTerms(text: string): string[] {
  const seen = new Set<string>();
  for (const raw of text.toLowerCase().split(/[^a-z0-9]+/)) {
    if (raw.length < 3 || STOPWORDS.has(raw)) continue;
    // Light stemming so "searched"/"searching" match "search".
    const stem = raw.replace(/(ing|edly|ed|es|s)$/, "");
    seen.add(stem.length >= 3 ? stem : raw);
  }
  return [...seen];
}

export type FactMapping = {
  factPresent: boolean;
  /** Exact quote from the discovery text around a matched term, if any. */
  quote?: string;
  matchedTerms: string[];
  missingTerms: string[];
  /** matched / total content terms of the distinguishing fact, 0–1. */
  coverage: number;
};

/**
 * Does the fact a citing case used to distinguish the precedent appear in
 * this discovery corpus? Term-overlap heuristic: factPresent when at least
 * 60% of the distinguishing fact's content terms appear in the discovery
 * text (a single-term fact must match exactly). The quote is an exact
 * substring of the discovery text. Heuristic only — a human must confirm
 * the fact actually matches, not just its vocabulary.
 */
export function factMappedTreatment(
  citingCase: string | { distinguishingFact?: string; fact?: string; text?: string },
  discoveryText: string,
): FactMapping {
  const fact =
    typeof citingCase === "string"
      ? citingCase
      : (citingCase.distinguishingFact ?? citingCase.fact ?? citingCase.text ?? "");
  const terms = contentTerms(fact);
  const corpus = (discoveryText ?? "").toLowerCase();
  if (terms.length === 0 || !corpus) {
    return { factPresent: false, matchedTerms: [], missingTerms: terms, coverage: 0 };
  }
  const matchedTerms: string[] = [];
  const missingTerms: string[] = [];
  let firstMatchIndex = -1;
  for (const term of terms) {
    const idx = corpus.search(new RegExp(`\\b${term}`));
    if (idx >= 0) {
      matchedTerms.push(term);
      if (firstMatchIndex < 0 || idx < firstMatchIndex) firstMatchIndex = idx;
    } else {
      missingTerms.push(term);
    }
  }
  const coverage = matchedTerms.length / terms.length;
  const factPresent = coverage >= 0.6 && matchedTerms.length > 0;
  let quote: string | undefined;
  if (firstMatchIndex >= 0) {
    const start = Math.max(
      0,
      Math.max(
        discoveryText.lastIndexOf(".", firstMatchIndex),
        discoveryText.lastIndexOf("\n", firstMatchIndex),
      ) + 1,
    );
    let end = discoveryText.indexOf(".", firstMatchIndex);
    end = end < 0 ? discoveryText.length : end + 1;
    quote = discoveryText.slice(start, Math.min(end, start + 400)).trim();
  }
  return { factPresent, quote, matchedTerms, missingTerms, coverage };
}
