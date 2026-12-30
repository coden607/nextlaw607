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

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.\s§]+/g, " ")
    .trim();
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

function rankBank<T>(docs: T[], fields: (doc: T) => RankField[], q: string, limit: number): T[] {
  const rawTerms = q
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .filter(Boolean);
  const contentTerms = [...new Set(rawTerms.filter((t) => !STOPWORDS.has(t)).map(stem))];
  const terms = contentTerms.length ? contentTerms : [...new Set(rawTerms.map(stem))];
  if (!terms.length) return docs.slice(0, limit);
  const phrase = rawTerms.join(" ");
  const prepared = docs.map((doc, index) => ({
    doc,
    index,
    fields: fields(doc).map((f) => ({
      weight: f.weight,
      tokenSet: new Set(tokens(f.text)),
      flat: f.text.toLowerCase().replace(/[^a-z0-9.]+/g, " ").trim(),
    })),
  }));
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
  // Exact section number always leads (e.g. "245.20" or "CPL 245.50").
  const exact = STATUTES.find((s) => sectionTerm.split(/[^a-z0-9.]+/).includes(s.section));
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
