/**
 * Brief-check / citation-graph / statute-index parity slice.
 * Pure + deterministic. Honest limits: bank match proves only that the
 * citation is in NextLaw's verified bank with a source link; treatment is
 * classified from the brief's own context only. This is NOT Shepard's,
 * KeyCite, or a good-law determination. Verify every authority in the
 * official source before filing. Not legal advice.
 */
import { CASES, STATUTES } from "../corpus.ts";
import { scanMotion } from "../discovery/motion-scan.ts";
import { classifyTreatment, type TreatmentSignal } from "../discovery/treatment.ts";
import { extractQuoteClaims, type QuoteClaim } from "./quote-verify.ts";
import type { CaseDoc, StatuteDoc } from "../types.ts";

export type AuthorityStatus = "in-verified-bank" | "not-in-bank-verify-live";
export type CheckedCitation = {
  cite: string;
  kind: "ny" | "us" | "federal" | "statute" | "short" | "other";
  pin: string | null;
  form: "full" | "short" | "slip";
  occurrences: number;
  context: string;
  status: AuthorityStatus;
  bankTitle: string | null;
  sourceUrl: string;
  treatmentInBrief: TreatmentSignal;
  treatmentConfidence: "high" | "medium" | "low";
  researchQuery: string;
  bankId: string | null;
  quotes: QuoteClaim[];
};
export type GraphNode = {
  id: string;
  label: string;
  kind: "brief" | "case" | "statute" | "unverified";
};
export type GraphEdge = { from: string; to: string; relation: "cites" | "construes-statute" };
export type BriefCheck = {
  citations: CheckedCitation[];
  graph: { nodes: GraphNode[]; edges: GraphEdge[] };
  warnings: string[];
  sections: { name: string; present: boolean }[];
  unfinishedCount: number;
  summary: { total: number; inBank: number; notInBank: number; adverseSignals: number; withPin: number; shortForm: number; quoteClaims: number };
};

// Compact alphanumeric form so reporter punctuation variants match the bank:
// "41 NY3d 200" and "41 N.Y.3d 200" both become "41ny3d200".
// (Audit 2027-01-01: the unpunctuated Bay cite missed the bank live.)
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const ADVERSE: TreatmentSignal[] = [
  "overruled",
  "reversed",
  "vacated",
  "criticized",
  "distinguished",
];

function bankMatch(cite: string, kind: string): { title: string; url: string; id: string } | null {
  const n = norm(cite);
  if (kind === "statute") {
    const sec = cite.match(/[\d]+(?:\.[\d]+)?/)?.[0];
    const law = /cplr/i.test(cite)
      ? "CVP"
      : /penal|\bPL\b/i.test(cite)
        ? "PEN"
        : /cpl/i.test(cite)
          ? "CPL"
          : null;
    if (!law) return null;
    const s = STATUTES.find(
      (x) =>
        x.section === sec &&
        (x.lawId === law || x.chapter.toLowerCase().includes(law.toLowerCase())),
    );
    return s
      ? { title: `${s.chapter} § ${s.section} — ${s.title}`, url: s.officialUrl, id: s.id }
      : null;
  }
  const c = CASES.find(
    (x) => norm(x.bluebook).includes(n) || n.includes(norm(x.bluebook.split(",").pop() ?? "")),
  );
  return c ? { title: c.bluebook, url: c.officialUrl, id: c.id } : null;
}

export function checkBrief(text: string): BriefCheck {
  const scan = scanMotion(text);
  const byCite = new Map<string, CheckedCitation>();
  for (const c of scan.citations) {
    const key = norm(c.cite);
    const existing = byCite.get(key);
    if (existing) {
      existing.occurrences++;
      for (const quote of extractQuoteClaims(text, c.index, c.cite.length)) {
        if (!existing.quotes.some((q) => q.quote === quote.quote)) existing.quotes.push(quote);
      }
      continue;
    }
    const context = text
      .slice(Math.max(0, c.index - 160), c.index + c.cite.length + 160)
      .replace(/\s+/g, " ")
      .trim();
    const bank = bankMatch(c.cite, c.kind);
    const t = classifyTreatment(context);
    byCite.set(key, {
      cite: c.cite,
      kind: c.kind,
      pin: c.pin,
      form: c.form,
      occurrences: 1,
      context,
      status: bank ? "in-verified-bank" : "not-in-bank-verify-live",
      bankTitle: bank?.title ?? null,
      sourceUrl: bank?.url ?? `https://www.courtlistener.com/?q=${encodeURIComponent(c.cite)}`,
      treatmentInBrief: t.signal,
      treatmentConfidence: t.confidence,
      researchQuery: c.cite,
      bankId: bank?.id ?? null,
      quotes: extractQuoteClaims(text, c.index, c.cite.length),
    });
  }
  const citations = [...byCite.values()];
  const nodes: GraphNode[] = [{ id: "brief", label: "This brief/motion", kind: "brief" }];
  const edges: GraphEdge[] = [];
  for (const c of citations) {
    const id = c.bankId ?? `unverified:${norm(c.cite)}`;
    if (!nodes.some((n) => n.id === id))
      nodes.push({
        id,
        label: c.bankTitle ?? c.cite,
        kind: c.bankId ? (c.kind === "statute" ? "statute" : "case") : "unverified",
      });
    edges.push({ from: "brief", to: id, relation: "cites" });
    const caseDoc = c.bankId ? CASES.find((x) => x.id === c.bankId) : undefined;
    for (const sid of caseDoc?.statutes ?? []) {
      const s = STATUTES.find((x) => x.id === sid);
      if (!s) continue;
      if (!nodes.some((n) => n.id === s.id))
        nodes.push({ id: s.id, label: `${s.chapter} § ${s.section}`, kind: "statute" });
      edges.push({ from: id, to: s.id, relation: "construes-statute" });
    }
  }
  const warnings = [...scan.warnings];
  const notInBank = citations.filter((c) => c.status !== "in-verified-bank").length;
  if (notInBank)
    warnings.push(
      `${notInBank} citation(s) not in verified bank — verify live in CourtListener/official source; existence not proven here.`,
    );
  const adverse = citations.filter((c) => ADVERSE.includes(c.treatmentInBrief)).length;
  if (adverse)
    warnings.push(
      `${adverse} citation(s) carry adverse/distinguishing language in this brief's own context — read before relying.`,
    );
  return {
    citations,
    graph: { nodes, edges },
    warnings,
    sections: scan.sections,
    unfinishedCount: scan.unfinished.length,
    summary: {
      total: citations.length,
      inBank: citations.length - notInBank,
      notInBank,
      adverseSignals: adverse,
      withPin: citations.filter((c) => c.pin).length,
      shortForm: citations.filter((c) => c.form === "short").length,
      quoteClaims: citations.reduce((sum, c) => sum + c.quotes.length, 0),
    },
  };
}

/**
 * Bank ranking for concept queries. Field-weighted, IDF-weighted token
 * matching with stopwords dropped, a light stem (certificates/certificate,
 * suppression/suppress), phrase bonus, and term-coverage so a multi-word
 * concept ("certificate of compliance") outranks sections that merely
 * contain "of". Still a small verified bank — not BM25, not full NY law,
 * and a miss means "not in bank", never "does not exist".
 */
const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
  "is", "it", "of", "on", "or", "that", "the", "to", "under", "with",
]);

function stem(word: string): string {
  let w = word;
  if (w.length > 6 && w.endsWith("ion")) w = w.slice(0, -3); // suppression -> suppress
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 5 && w.endsWith("ed")) w = w.slice(0, -2);
  if (w.length > 4 && w.endsWith("ies")) w = `${w.slice(0, -3)}y`;
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  return w;
}

const tokens = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stem);

type RankField = { text: string; weight: number };

/**
 * Boolean bank queries (Lexis/Westlaw-style connectors, clean-room):
 * uppercase AND / OR / NOT, quoted phrases, -term exclusion, +term
 * required, parentheses. Juxtaposition inside a Boolean query means AND.
 * Lowercase and/or stay stopwords, so plain concept queries are unchanged.
 * A NOT needs a positive term beside it; malformed Boolean syntax falls
 * back to plain concept ranking instead of erroring or returning nothing.
 */
type BoolNode =
  | { kind: "term"; parts: string[] }
  | { kind: "phrase"; flat: string; parts: string[] }
  | { kind: "not"; child: BoolNode }
  | { kind: "and"; children: BoolNode[] }
  | { kind: "or"; children: BoolNode[] };

type BoolToken =
  | { t: "and" | "or" | "not" | "lparen" | "rparen" }
  | { t: "term"; value: string }
  | { t: "phrase"; value: string };

function boolTokens(q: string): BoolToken[] | null {
  const out: BoolToken[] = [];
  let i = 0;
  let sawOperator = false;
  while (i < q.length) {
    const ch = q[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === "(") { out.push({ t: "lparen" }); sawOperator = true; i++; continue; }
    if (ch === ")") { out.push({ t: "rparen" }); sawOperator = true; i++; continue; }
    if (ch === '"') {
      const end = q.indexOf('"', i + 1);
      if (end < 0) return null;
      out.push({ t: "phrase", value: q.slice(i + 1, end) });
      sawOperator = true;
      i = end + 1;
      continue;
    }
    if ((ch === "-" || ch === "+") && /[A-Za-z"]/.test(q[i + 1] ?? "")) {
      out.push({ t: ch === "-" ? "not" : "and" });
      sawOperator = true;
      i++;
      continue;
    }
    const m = q.slice(i).match(/^[^\s()"]+/);
    if (!m) return null;
    const word = m[0];
    if (word === "AND" || word === "OR" || word === "NOT") {
      out.push({ t: word.toLowerCase() as "and" | "or" | "not" });
      sawOperator = true;
    } else {
      out.push({ t: "term", value: word });
    }
    i += word.length;
  }
  return sawOperator ? out : null;
}

function parseBool(q: string): BoolNode | null {
  const toks = boolTokens(q);
  if (!toks?.length) return null;
  let pos = 0;
  const peek = () => toks[pos];
  function primary(): BoolNode | null {
    const tok = peek();
    if (!tok) return null;
    if (tok.t === "lparen") {
      pos++;
      const inner = orExpr();
      if (!inner || peek()?.t !== "rparen") return null;
      pos++;
      return inner;
    }
    if (tok.t === "phrase") {
      pos++;
      const flat = tok.value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (!flat) return null;
      return { kind: "phrase", flat, parts: tokens(tok.value) };
    }
    if (tok.t === "term") {
      pos++;
      const parts = tokens(tok.value);
      if (!parts.length) return null;
      return { kind: "term", parts };
    }
    return null;
  }
  function unary(): BoolNode | null {
    if (peek()?.t === "not") {
      pos++;
      const child = unary();
      return child ? { kind: "not", child } : null;
    }
    return primary();
  }
  function andExpr(): BoolNode | null {
    const first = unary();
    if (!first) return null;
    const children = [first];
    for (;;) {
      if (peek()?.t === "and") {
        pos++;
        const next = unary();
        if (!next) return null;
        children.push(next);
      } else if (peek() && peek().t !== "or" && peek().t !== "rparen") {
        const next = unary();
        if (!next) return null;
        children.push(next);
      } else break;
    }
    return children.length === 1 ? first : { kind: "and", children };
  }
  function orExpr(): BoolNode | null {
    const first = andExpr();
    if (!first) return null;
    const children = [first];
    while (peek()?.t === "or") {
      pos++;
      const next = andExpr();
      if (!next) return null;
      children.push(next);
    }
    return children.length === 1 ? first : { kind: "or", children };
  }
  const root = orExpr();
  if (!root || pos !== toks.length) return null;
  // Require at least one positive leaf: "NOT compliance" alone would
  // otherwise return the whole bank minus one term, ranked by nothing.
  const hasPositive = (n: BoolNode, negated: boolean): boolean =>
    n.kind === "not"
      ? hasPositive(n.child, !negated)
      : n.kind === "and" || n.kind === "or"
        ? n.children.some((c) => hasPositive(c, negated))
        : !negated;
  return hasPositive(root, false) ? root : null;
}

/** "boolean" when connectors/quotes parse; otherwise plain concept ranking. */
export function bankQueryMode(q: string): "boolean" | "plain" {
  return parseBool(q) ? "boolean" : "plain";
}

type PreparedField = { weight: number; tokenSet: Set<string>; flat: string };

function boolMatches(node: BoolNode, fields: PreparedField[]): boolean {
  switch (node.kind) {
    case "term":
      // All parts in one field, so "245.20" cannot match 245 in one
      // field and 20 in another.
      return fields.some((f) => node.parts.every((p) => f.tokenSet.has(p)));
    case "phrase":
      return fields.some((f) => ` ${f.flat} `.includes(` ${node.flat} `));
    case "not":
      return !boolMatches(node.child, fields);
    case "and":
      return node.children.every((c) => boolMatches(c, fields));
    case "or":
      return node.children.some((c) => boolMatches(c, fields));
  }
}

function boolScore(
  node: BoolNode,
  fields: PreparedField[],
  idf: Map<string, number>,
  negated: boolean,
): number {
  if (node.kind === "not") return boolScore(node.child, fields, idf, !negated);
  if (node.kind === "and" || node.kind === "or") {
    return node.children.reduce((sum, c) => sum + boolScore(c, fields, idf, negated), 0);
  }
  if (negated || !boolMatches(node, fields)) return 0;
  if (node.kind === "phrase") {
    const best = Math.max(0, ...fields.filter((f) => ` ${f.flat} `.includes(` ${node.flat} `)).map((f) => f.weight));
    return best * 2 + node.parts.reduce((sum, p) => sum + (idf.get(p) ?? 1), 0);
  }
  const best = Math.max(
    0,
    ...fields.filter((f) => node.parts.every((p) => f.tokenSet.has(p))).map((f) => f.weight),
  );
  return best * node.parts.reduce((sum, p) => sum + (idf.get(p) ?? 1), 0) / node.parts.length;
}

function rankBank<T>(docs: T[], fields: (doc: T) => RankField[], q: string, limit: number): T[] {
  const rawTerms = q
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .filter(Boolean);
  const contentTerms = [...new Set(rawTerms.filter((t) => !STOPWORDS.has(t)).map(stem))];
  const terms = contentTerms.length ? contentTerms : [...new Set(rawTerms.map(stem))];
  if (!terms.length) return docs.slice(0, limit);
  const phrase = rawTerms.join(" ").replace(/\./g, " ").replace(/\s+/g, " ").trim();
  const prepared = docs.map((doc, index) => ({
    doc,
    index,
    fields: fields(doc).map((f) => ({
      weight: f.weight,
      tokenSet: new Set(tokens(f.text)),
      flat: f.text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(),
    })),
  }));
  const boolRoot = parseBool(q);
  if (boolRoot) {
    const leafParts = new Set<string>();
    const collect = (n: BoolNode) => {
      if (n.kind === "not") collect(n.child);
      else if (n.kind === "and" || n.kind === "or") n.children.forEach(collect);
      else n.parts.forEach((p) => leafParts.add(p));
    };
    collect(boolRoot);
    const boolIdf = new Map(
      [...leafParts].map((t) => {
        const df = prepared.filter((p) => p.fields.some((f) => f.tokenSet.has(t))).length;
        return [t, Math.log(1 + prepared.length / (1 + df))];
      }),
    );
    return prepared
      .filter((p) => boolMatches(boolRoot, p.fields))
      .map((p) => ({ ...p, score: boolScore(boolRoot, p.fields, boolIdf, false) }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, limit)
      .map((x) => x.doc);
  }
  // IDF: rare terms (compliance) outweigh common ones (court, discovery).
  const idf = new Map(
    terms.map((t) => {
      const df = prepared.filter((p) => p.fields.some((f) => f.tokenSet.has(t))).length;
      return [t, Math.log(1 + prepared.length / (1 + df))];
    }),
  );
  return prepared
    .map((p) => {
      let score = 0;
      let matched = 0;
      for (const t of terms) {
        let best = 0;
        for (const f of p.fields) if (f.tokenSet.has(t)) best = Math.max(best, f.weight);
        if (best > 0) matched++;
        score += best * (idf.get(t) ?? 1);
      }
      // Coverage: matching every concept term beats matching one term often.
      if (terms.length > 1) score *= 0.5 + matched / terms.length;
      if (phrase.includes(" ")) {
        for (const f of p.fields) if (f.flat.includes(phrase)) score += f.weight * 2;
      }
      return { ...p, score, matched };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.matched - a.matched || a.index - b.index)
    .slice(0, limit)
    .map((x) => x.doc);
}

/** Ranked statute index over the verified bank (not full NY law). */
export function searchStatuteIndex(q: string, limit = 12): StatuteDoc[] {
  const sectionTerm = q.trim().toLowerCase();
  const ranked = rankBank(
    STATUTES,
    (s) => [
      { text: s.title, weight: 6 },
      { text: `${s.lawId} ${s.section}`, weight: 5 },
      { text: s.chapter, weight: 2 },
      { text: s.blackletter, weight: 2 },
      { text: s.practiceNotes, weight: 1 },
    ],
    q,
    limit,
  );
  // Exact section number always leads in plain mode (e.g. "245.20" or
  // "CPL 245.50"). Never in Boolean mode: that would re-add a section a
  // NOT/-term connector deliberately excluded.
  const exact =
    bankQueryMode(q) === "plain"
      ? STATUTES.find((s) => sectionTerm.split(/[^a-z0-9.]+/).includes(s.section))
      : undefined;
  if (exact && ranked[0]?.id !== exact.id) {
    return [exact, ...ranked.filter((s) => s.id !== exact.id)].slice(0, limit);
  }
  return ranked;
}

export function searchCaseIndex(q: string, limit = 12): CaseDoc[] {
  return rankBank(
    CASES,
    (c) => [
      { text: c.name, weight: 6 },
      { text: c.bluebook, weight: 4 },
      { text: c.holding, weight: 2 },
      { text: c.court, weight: 1 },
    ],
    q,
    limit,
  );
}

export type BankSearch = {
  mode: "boolean" | "plain";
  statutes: StatuteDoc[];
  cases: CaseDoc[];
  /** Facet counts over every bank match, not just the returned page. */
  statuteFacets: { lawId: string; count: number }[];
  caseFacets: { court: string; count: number }[];
  statuteTotal: number;
  caseTotal: number;
};

/** Ranked verified-bank search with law/court facets for the Research UI. */
export function searchBank(q: string, limit = 5): BankSearch {
  const allStatutes = searchStatuteIndex(q, Number.MAX_SAFE_INTEGER);
  const allCases = searchCaseIndex(q, Number.MAX_SAFE_INTEGER);
  const facet = <T,>(docs: T[], key: (d: T) => string) =>
    [...docs.reduce((m, d) => m.set(key(d), (m.get(key(d)) ?? 0) + 1), new Map<string, number>())]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  return {
    mode: bankQueryMode(q),
    statutes: allStatutes.slice(0, limit),
    cases: allCases.slice(0, limit),
    statuteFacets: facet(allStatutes, (s) => s.lawId).map((f) => ({ lawId: f.value, count: f.count })),
    caseFacets: facet(allCases, (c) => c.court).map((f) => ({ court: f.value, count: f.count })),
    statuteTotal: allStatutes.length,
    caseTotal: allCases.length,
  };
}

/** CourtListener readiness: token presence only, never the value. */
export function courtListenerReadiness(env: Record<string, string | undefined>) {
  const hasToken = Boolean(env.COURTLISTENER_API_TOKEN?.trim());
  return {
    hasToken,
    mode: hasToken
      ? "authenticated (higher rate limits)"
      : "unauthenticated (throttled; search still attempted)",
    nextStep: hasToken
      ? "Token configured server-side. Verify with a live Research search."
      : "Set COURTLISTENER_API_TOKEN in Vercel env (server-only), redeploy, then run a live Research search.",
    docsUrl: "https://www.courtlistener.com/help/api/rest/",
  };
}

export type DocketAlertDraft = {
  court: string;
  docketNumber: string;
  caption: string;
  frequency: "daily" | "weekly";
};
/** Scaffold only: validates a watch draft. No docket feed is connected. */
export function validateDocketAlertDraft(d: DocketAlertDraft) {
  const errors: string[] = [];
  if (!d.court.trim()) errors.push("Court required (e.g. Broome County Court, SDNY, 2d Cir.).");
  if (!d.docketNumber.trim()) errors.push("Docket/index number required.");
  if (!d.caption.trim()) errors.push("Caption required.");
  return {
    ok: errors.length === 0,
    errors,
    feedConnected: false as const,
    notice:
      "Scaffold only — no NY eCourts/PACER docket feed is connected yet, so no alerts will fire from this draft. Export it for when a lawful feed is wired.",
  };
}
