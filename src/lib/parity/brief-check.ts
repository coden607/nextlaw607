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
  kind: "ny" | "us" | "federal" | "statute" | "short";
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
    const s = STATUTES.find(
      (x) =>
        x.section === sec &&
        (!law || x.lawId === law || x.chapter.toLowerCase().includes(law.toLowerCase())),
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

/** Ranked statute index over the verified bank (not full NY law). */
export function searchStatuteIndex(q: string, limit = 12): StatuteDoc[] {
  const terms = q
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .filter(Boolean);
  if (!terms.length) return STATUTES.slice(0, limit);
  return STATUTES.map((s) => {
    const hay = `${s.lawId} ${s.section} ${s.chapter} ${s.title} ${s.blackletter}`.toLowerCase();
    const score = terms.reduce((a, t) => a + (s.section === t ? 10 : hay.includes(t) ? 1 : 0), 0);
    return { s, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.s);
}

export function searchCaseIndex(q: string, limit = 12): CaseDoc[] {
  const terms = q
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .filter((t) => t.length > 2);
  if (!terms.length) return CASES.slice(0, limit);
  return CASES.map((c) => {
    const hay = `${c.name} ${c.bluebook} ${c.court} ${c.holding}`.toLowerCase();
    return { c, score: terms.reduce((a, t) => a + (hay.includes(t) ? 1 : 0), 0) };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.c);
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
