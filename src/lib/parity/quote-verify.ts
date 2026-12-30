/**
 * Brief Check quote + pin verification. Pure and deterministic.
 *
 * Honest limits: a match proves only that the quoted words appear in the
 * fetched public source text supplied to this module. It does not prove
 * good law. Adverse hits are treatment-unchecked signals, not Shepard's
 * or KeyCite, and no signal found does not mean good law. A quote absent
 * from fetched text is labeled not-found prominently because it may be
 * fabricated, misquoted, or attributed to the wrong authority.
 */
export type QuoteClaim = {
  quote: string;
  index: number;
  end: number;
  relation: "before-citation" | "after-citation" | "block-quote";
};

export type QuoteStatus =
  | "exact"
  | "altered"
  | "near"
  | "not-found"
  | "unresolved"
  | "cannot-verify";

export type PinStatus =
  | "pin-verified"
  | "pin-not-on-cited-page"
  | "pin-unverifiable-no-pagination"
  | "pin-unverifiable-no-match"
  | "subdivision-present"
  | "subdivision-absent"
  | "no-pin-cite";

export type AdverseSignal = {
  term: string;
  context: string;
  sourceTitle: string;
  sourceUrl: string;
  label: "treatment-unchecked signal — not Shepard's/KeyCite";
};

export type QuoteVerification = {
  cite: string;
  quote: string;
  status: QuoteStatus;
  reason: string;
  matchedPassage: string | null;
  sourceUrl: string;
  similarity: number | null;
  alterations: string[];
  diff: { onlyInQuote: string[]; onlyInSource: string[] } | null;
  pin: string | null;
  pinStatus: PinStatus;
  pinReason: string;
  adverseSignals: AdverseSignal[];
  adverseStatus: "checked" | "cannot-check";
  adverseReason: string;
  citingUrl: string | null;
};

export const ADVERSE_LABEL =
  "treatment-unchecked signal — not Shepard's/KeyCite" as const;
export const NO_ADVERSE_SIGNAL_LABEL =
  "No adverse signal found in checked citing snippets — that does not prove good law; this is not Shepard's/KeyCite.";

type Token = { value: string; start: number; end: number };

export function normalizeQuoteText(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, "-")
    .replace(/…/g, "...")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function tokens(text: string): Token[] {
  const normalized = text
    .normalize("NFKC")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, "-")
    .replace(/…/g, "...");
  return [...normalized.matchAll(/[\p{L}\p{N}]+(?:'[\p{L}]+)?/gu)].map((m) => ({
    value: m[0].toLowerCase(),
    start: m.index ?? 0,
    end: (m.index ?? 0) + m[0].length,
  }));
}

function tokenValues(text: string): string[] {
  return tokens(text).map((t) => t.value);
}

function findSequence(
  haystack: Token[],
  needle: string[],
  from = 0,
): number {
  if (!needle.length || needle.length > haystack.length) return -1;
  outer: for (let i = from; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j].value !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

function passage(source: string, sourceTokens: Token[], start: number, count: number): string {
  const first = sourceTokens[start];
  const last = sourceTokens[Math.min(sourceTokens.length - 1, start + count - 1)];
  if (!first || !last) return "";
  return source.slice(first.start, last.end).replace(/\s+/g, " ").trim();
}

export function quoteAlterations(quote: string): string[] {
  const alterations: string[] = [];
  for (const m of quote.matchAll(/\[[^\]]+\]/g)) alterations.push(`bracketed alteration ${m[0]}`);
  if (/\.\.\.|…/.test(quote)) alterations.push("ellipsis omission");
  return alterations;
}

function alteredSegments(quote: string): string[][] {
  // [T]he -> the; [emphasis added] and other bracketed insertions are
  // recorded as alterations and removed for the source-side comparison.
  const withoutBrackets = quote
    .replace(/\[([\p{L}])\](?=[\p{L}])/gu, "$1")
    .replace(/\[[^\]]+\]/g, " ");
  return withoutBrackets
    .split(/\.\.\.|…/)
    .map((segment) => tokenValues(segment))
    .filter((segment) => segment.length >= 2);
}

function lcsLength(a: string[], b: string[]): number {
  const dp = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const saved = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]);
      prev = saved;
    }
  }
  return dp[b.length];
}

function bestNearWindow(
  quoteTokens: string[],
  sourceTokens: Token[],
): { start: number; count: number; similarity: number } | null {
  if (!quoteTokens.length || !sourceTokens.length) return null;
  const anchors = new Set<string>([
    quoteTokens[0],
    quoteTokens[Math.floor(quoteTokens.length / 2)],
    quoteTokens[quoteTokens.length - 1],
  ]);
  const starts = new Set<number>();
  sourceTokens.forEach((token, index) => {
    if (!anchors.has(token.value)) return;
    for (const offset of [0, Math.floor(quoteTokens.length / 2), quoteTokens.length - 1]) {
      starts.add(Math.max(0, index - offset));
    }
  });
  // Small sources/fixtures: check every window. Large opinions use anchors
  // so verification stays bounded instead of quadratic over the full text.
  if (sourceTokens.length <= 3000) {
    for (let i = 0; i < sourceTokens.length; i++) starts.add(i);
  }

  let best: { start: number; count: number; similarity: number } | null = null;
  const minCount = Math.max(2, Math.floor(quoteTokens.length * 0.75));
  const maxCount = Math.ceil(quoteTokens.length * 1.25);
  for (const start of starts) {
    for (let count = minCount; count <= maxCount; count++) {
      if (start + count > sourceTokens.length) break;
      const window = sourceTokens.slice(start, start + count).map((t) => t.value);
      const similarity = (2 * lcsLength(quoteTokens, window)) / (quoteTokens.length + window.length);
      if (!best || similarity > best.similarity) best = { start, count, similarity };
      if (similarity >= 0.99) return best;
    }
  }
  return best;
}

function diffTokens(quoteTokens: string[], sourceTokens: string[]) {
  const remaining = [...sourceTokens];
  const onlyInQuote: string[] = [];
  for (const token of quoteTokens) {
    const index = remaining.indexOf(token);
    if (index >= 0) remaining.splice(index, 1);
    else if (!onlyInQuote.includes(token)) onlyInQuote.push(token);
  }
  return {
    onlyInQuote: onlyInQuote.slice(0, 20),
    onlyInSource: [...new Set(remaining)].slice(0, 20),
  };
}

function pageMarkers(source: string): { page: number; index: number }[] {
  const markers: { page: number; index: number }[] = [];
  const patterns = [
    /\[\*?(\d{1,5})\]/g,
    /\bpage\s+(\d{1,5})\b/gi,
    /^\s*[-—]?\s*(\d{1,5})\s*[-—]?\s*$/gm,
  ];
  for (const pattern of patterns) {
    for (const m of source.matchAll(pattern)) {
      markers.push({ page: Number(m[1]), index: m.index ?? 0 });
    }
  }
  return markers
    .filter((m) => Number.isInteger(m.page) && m.page > 0)
    .sort((a, b) => a.index - b.index);
}

export function checkPin(
  pin: string | null,
  source: string,
  matchedIndex: number | null,
  cite = "",
): { status: PinStatus; reason: string } {
  const subdivisions = [...cite.matchAll(/\(([\w.]+)\)/g)].map((m) => m[1]);
  if (subdivisions.length && /^(?:CPL|Penal Law|PL|CPLR)\b/i.test(cite)) {
    const missing = subdivisions.filter(
      (sub) =>
        !new RegExp(
          `\\(\\s*${sub.replace(/\./g, "\\.")}\\s*\\)|subdivision\\s+${sub}\\b|(?:^|[\\n.])\\s*${sub.replace(/\./g, "\\.")}\\.\\s`,
          "i",
        ).test(source),
    );
    return missing.length
      ? {
          status: "subdivision-absent",
          reason: `Subdivision (${missing.join("), (")}) was not found in the fetched statute text.`,
        }
      : {
          status: "subdivision-present",
          reason: `Subdivision (${subdivisions.join("), (")}) appears in the fetched statute text.`,
        };
  }
  if (!pin) return { status: "no-pin-cite", reason: "No pin cite was extracted." };
  if (matchedIndex === null) {
    return {
      status: "pin-unverifiable-no-match",
      reason: "Pin cannot be checked because the quote was not matched in fetched source text.",
    };
  }
  const citedPage = Number(pin.match(/\d+/)?.[0]);
  const markers = pageMarkers(source);
  if (!markers.length || !Number.isInteger(citedPage)) {
    return {
      status: "pin-unverifiable-no-pagination",
      reason:
        "Fetched source text carries no usable official-report pagination, so the pin page was not faked or inferred.",
    };
  }
  const before = [...markers].reverse().find((m) => m.index <= matchedIndex);
  if (!before) {
    return {
      status: "pin-unverifiable-no-pagination",
      reason: "Matched passage appears before the first page marker in fetched source text.",
    };
  }
  const next = markers.find((m) => m.index > matchedIndex);
  const lastPageOnPassage = next ? next.page - 1 : before.page;
  return citedPage >= before.page && citedPage <= Math.max(before.page, lastPageOnPassage)
    ? {
        status: "pin-verified",
        reason: `Matched passage falls at page marker ${before.page}, consistent with pin ${pin}.`,
      }
    : {
        status: "pin-not-on-cited-page",
        reason: `Matched passage falls at page marker ${before.page}, not cited pin ${pin}.`,
      };
}

export function verifyQuoteAgainstSource(input: {
  cite: string;
  quote: string;
  sourceText: string;
  sourceUrl: string;
  pin?: string | null;
}): Omit<QuoteVerification, "adverseSignals" | "adverseStatus" | "adverseReason" | "citingUrl"> {
  const sourceTokens = tokens(input.sourceText);
  const quoteTokens = tokenValues(input.quote);
  const alterations = quoteAlterations(input.quote);
  const base = {
    cite: input.cite,
    quote: input.quote,
    sourceUrl: input.sourceUrl,
    alterations,
    pin: input.pin ?? null,
  };

  const exactAt = findSequence(sourceTokens, quoteTokens);
  if (exactAt >= 0 && !alterations.length) {
    const matchedIndex = sourceTokens[exactAt].start;
    const pin = checkPin(base.pin, input.sourceText, matchedIndex, input.cite);
    return {
      ...base,
      status: "exact",
      reason: "Quote matches fetched source text verbatim after normalization.",
      matchedPassage: passage(input.sourceText, sourceTokens, exactAt, quoteTokens.length),
      similarity: 1,
      diff: null,
      pinStatus: pin.status,
      pinReason: pin.reason,
    };
  }

  if (alterations.length) {
    const segments = alteredSegments(input.quote);
    let cursor = 0;
    let firstAt = -1;
    let lastEnd = -1;
    let allFound = segments.length > 0;
    for (const segment of segments) {
      const at = findSequence(sourceTokens, segment, cursor);
      if (at < 0) {
        allFound = false;
        break;
      }
      if (firstAt < 0) firstAt = at;
      lastEnd = at + segment.length;
      cursor = lastEnd;
    }
    if (allFound && firstAt >= 0) {
      const pin = checkPin(base.pin, input.sourceText, sourceTokens[firstAt].start, input.cite);
      return {
        ...base,
        status: "altered",
        reason: `Quote matches fetched source text except recorded alterations: ${alterations.join("; ")}.`,
        matchedPassage: passage(input.sourceText, sourceTokens, firstAt, lastEnd - firstAt),
        similarity: null,
        diff: null,
        pinStatus: pin.status,
        pinReason: pin.reason,
      };
    }
  }

  const near = bestNearWindow(quoteTokens, sourceTokens);
  if (near && near.similarity >= 0.72) {
    const windowTokens = sourceTokens.slice(near.start, near.start + near.count).map((t) => t.value);
    const pin = checkPin(base.pin, input.sourceText, sourceTokens[near.start].start, input.cite);
    return {
      ...base,
      status: "near",
      reason:
        "High token overlap but wording differs from fetched source text — review the diff before filing.",
      matchedPassage: passage(input.sourceText, sourceTokens, near.start, near.count),
      similarity: Number(near.similarity.toFixed(3)),
      diff: diffTokens(quoteTokens, windowTokens),
      pinStatus: pin.status,
      pinReason: pin.reason,
    };
  }

  const pin = checkPin(base.pin, input.sourceText, null, input.cite);
  return {
    ...base,
    status: "not-found",
    reason:
      "NOT FOUND in fetched source text — possible fabricated quote, misquote, or wrong authority. Do not file this quote without resolving it in the official source.",
    matchedPassage: null,
    similarity: near ? Number(near.similarity.toFixed(3)) : 0,
    diff: null,
    pinStatus: pin.status,
    pinReason: pin.reason,
  };
}

export function cannotVerifyQuote(input: {
  cite: string;
  quote: string;
  sourceUrl: string;
  pin?: string | null;
  status?: "unresolved" | "cannot-verify";
  reason: string;
}): Omit<QuoteVerification, "adverseSignals" | "adverseStatus" | "adverseReason" | "citingUrl"> {
  return {
    cite: input.cite,
    quote: input.quote,
    status: input.status ?? "cannot-verify",
    reason: input.reason,
    matchedPassage: null,
    sourceUrl: input.sourceUrl,
    similarity: null,
    alterations: quoteAlterations(input.quote),
    diff: null,
    pin: input.pin ?? null,
    pinStatus: input.pin ? "pin-unverifiable-no-match" : "no-pin-cite",
    pinReason: "Pin cannot be checked until source text is fetched and the quote is matched.",
  };
}

const ADVERSE_PATTERNS: { term: string; pattern: RegExp }[] = [
  { term: "overruled", pattern: /\boverrul(?:e|es|ed|ing)\b/gi },
  { term: "abrogated", pattern: /\babrogat(?:e|es|ed|ing)\b/gi },
  { term: "no longer good law", pattern: /\bno longer good law\b/gi },
  { term: "declined to follow", pattern: /\bdecline[sd]?\s+to\s+follow\b/gi },
  { term: "distinguished", pattern: /\bdistinguish(?:able|ed|es|ing)?\b/gi },
  { term: "criticized", pattern: /\bcritici[sz](?:e|es|ed|ing|ism)\b/gi },
  { term: "reversed", pattern: /\brevers(?:e|es|ed|ing|al)\b/gi },
  { term: "vacated", pattern: /\bvacat(?:e|es|ed|ing|ur)\b/gi },
];

export function scanAdverseSignals(
  citing: { title: string; url: string; text: string }[],
): AdverseSignal[] {
  const signals: AdverseSignal[] = [];
  for (const item of citing) {
    for (const { term, pattern } of ADVERSE_PATTERNS) {
      pattern.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(item.text)) !== null) {
        const before = item.text.slice(Math.max(0, match.index - 60), match.index);
        if (/\b(not|never|no|n't)\b[^.;!?]*$/i.test(before)) continue;
        signals.push({
          term,
          context: item.text
            .slice(Math.max(0, match.index - 160), match.index + match[0].length + 160)
            .replace(/\s+/g, " ")
            .trim(),
          sourceTitle: item.title,
          sourceUrl: item.url,
          label: ADVERSE_LABEL,
        });
        if (signals.length >= 25) return signals;
      }
    }
  }
  return signals;
}

/**
 * Find the quoted string belonging to a citation occurrence. Legal writing
 * usually puts the quote immediately before the cite; block quotes and a
 * short after-cite quote are also supported. Distance limits keep unrelated
 * quotations from being attributed to the wrong authority.
 */
export function extractQuoteClaims(
  text: string,
  citationIndex: number,
  citationLength: number,
): QuoteClaim[] {
  const candidates: QuoteClaim[] = [];
  const quoted = /[“"]([^“”"]{20,2000})[”"]/g;
  for (const m of text.matchAll(quoted)) {
    const index = m.index ?? 0;
    const end = index + m[0].length;
    const quote = m[1].replace(/\s+/g, " ").trim();
    if (tokenValues(quote).length < 4) continue;
    if (end <= citationIndex && citationIndex - end <= 1500) {
      candidates.push({ quote, index, end, relation: "before-citation" });
    } else if (index >= citationIndex + citationLength && index - (citationIndex + citationLength) <= 500) {
      candidates.push({ quote, index, end, relation: "after-citation" });
    }
  }

  const lines = text.split("\n");
  let offset = 0;
  let block: string[] = [];
  let blockStart = 0;
  const flush = (end: number) => {
    const quote = block.join(" ").replace(/^\s*>\s?/gm, "").replace(/\s+/g, " ").trim();
    if (
      quote.length >= 40 &&
      end <= citationIndex &&
      citationIndex - end <= 1500 &&
      tokenValues(quote).length >= 6
    ) {
      candidates.push({ quote, index: blockStart, end, relation: "block-quote" });
    }
    block = [];
  };
  for (const line of lines) {
    const isBlock = /^\s{4,}\S/.test(line) || /^\s*>\s?\S/.test(line);
    if (isBlock) {
      if (!block.length) blockStart = offset;
      block.push(line.trim().replace(/^>\s?/, ""));
    } else if (block.length) {
      flush(offset);
    }
    offset += line.length + 1;
  }
  if (block.length) flush(text.length);

  const distance = (claim: QuoteClaim) =>
    claim.end <= citationIndex
      ? citationIndex - claim.end
      : claim.index - (citationIndex + citationLength);
  const seen = new Set<string>();
  return candidates
    .sort((a, b) => distance(a) - distance(b))
    .filter((claim) => {
      const key = normalizeQuoteText(claim.quote);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 3);
}
