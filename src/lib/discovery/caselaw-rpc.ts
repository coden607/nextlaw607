/**
 * Case-law research server functions: source status, CourtListener search,
 * citation/quote verification, and citation-treatment analysis.
 *
 * Every function runs behind `authMiddleware`. Keys are read from server
 * env only and never returned. Honesty rules:
 * - CourtListener API needs a free token (anonymous search returned HTTP
 *   401 live on 2026-12-23); without COURTLISTENER_API_TOKEN these return
 *   keyless search links + setup steps, never invented hits.
 * - Treatment output is a heuristic over public citing snippets, upgraded
 *   to full citing-opinion text (mention windows) for weak snippet
 *   signals when CourtListener has the text —
 *   "citation-treatment analysis from public sources — not
 *   Shepard's/KeyCite, verify before filing". No evidence = "unknown",
 *   never "good law".
 * - Quote verification only claims verified when the quote is found in
 *   fetched public opinion/statute text from the allowlist.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  CASELAW_SOURCES,
  caselawSourceConfigured,
  courtListenerCitationUrl,
  normalizeCitation,
  verifyQuoteInSource,
  type CaselawAccess,
  type CaselawSourceId,
} from "./caselaw-sources.ts";
import {
  CaselawFetchError,
  citingCases,
  fetchClusterOpinionText,
  fetchOpinionText,
  searchCourtListener,
  type CourtListenerHit,
} from "./caselaw.server.ts";
import {
  classifyTreatment,
  classifyTreatmentInFullText,
  goodLawStatus,
  shortCaseNameNeedle,
  treatmentSignalPriority,
} from "./treatment.ts";
import type { CitingGraphSummary } from "../parity/citing-graph.ts";

export const CASELAW_TREATMENT_LABEL =
  "citation-treatment analysis from public sources — not Shepard's/KeyCite, verify before filing";

function courtListenerToken(): string | undefined {
  return (process.env.COURTLISTENER_API_TOKEN?.trim() || process.env.COURTLISTENER_API_KEY?.trim()) || undefined;
}

function clean(value: string | undefined, max: number): string {
  return (value ?? "").trim().slice(0, max);
}

function errorMessage(err: unknown): string {
  if (err instanceof CaselawFetchError) return err.message;
  return err instanceof Error ? err.message : "Unexpected error.";
}

export type CaselawSourceStatus = {
  id: CaselawSourceId;
  label: string;
  needsKey: boolean;
  envVar: string | null;
  /** Usable live now (keyless, or key present in server env). */
  configured: boolean;
  access: CaselawAccess;
  homepage: string;
  setupSteps: string[];
  rateNote: string;
  tosNote: string;
};

export const getCaselawSourceStatus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(
    async (): Promise<{ sources: CaselawSourceStatus[]; retrievedAt: string; note: string }> => {
      const sources = CASELAW_SOURCES.map((source) => ({
        id: source.id,
        label: source.label,
        needsKey: source.needsKey,
        envVar: source.envVar ?? null,
        configured: caselawSourceConfigured(source, process.env),
        access: source.access,
        homepage: source.homepage,
        setupSteps: source.setupSteps,
        rateNote: source.rateNote,
        tosNote: source.tosNote,
      }));
      const keyed = sources.filter((s) => s.needsKey && !s.configured).map((s) => s.label);
      return {
        sources,
        retrievedAt: new Date().toISOString(),
        note: keyed.length
          ? `Live now without a key: Cornell LII, Justia, Google Scholar, NY Courts, NY Senate, and govinfo (links / public pages). Key needed for live API data: ${keyed.join(", ")}.`
          : "All sources configured, including keyed APIs.",
      };
    },
  );

export type CaselawSourceLink = {
  id: CaselawSourceId;
  label: string;
  url: string;
  needsKey: boolean;
  configured: boolean;
  access: CaselawAccess;
};

function sourceLinks(query: string): CaselawSourceLink[] {
  return CASELAW_SOURCES.map((source) => ({
    id: source.id,
    label: source.label,
    url: source.searchUrl(query),
    needsKey: source.needsKey,
    configured: caselawSourceConfigured(source, process.env),
    access: source.access,
  }));
}

export type SearchCaselawResult = {
  query: string;
  court: string | null;
  courtListener: {
    status: "live" | "no_token" | "error";
    count: number;
    results: CourtListenerHit[];
    webUrl: string;
    retrievedAt: string | null;
    cached: boolean;
    error: string | null;
  };
  /** Keyless search links for every provider, CourtListener included. */
  links: CaselawSourceLink[];
  note: string;
};

export const searchCaselaw = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { query: string; court?: string }) => input)
  .handler(async ({ data }): Promise<SearchCaselawResult> => {
    const query = clean(data.query, 300);
    if (!query) throw new Error("Enter a case name, citation, or search terms.");
    const court = clean(data.court, 100).replace(/[^a-z0-9,\- ]/gi, "") || null;
    const links = sourceLinks(query);
    const webUrl =
      links.find((l) => l.id === "courtlistener")?.url ?? "https://www.courtlistener.com/";
    const token = courtListenerToken();

    if (!token) {
      return {
        query,
        court,
        courtListener: {
          status: "no_token",
          count: 0,
          results: [],
          webUrl,
          retrievedAt: null,
          cached: false,
          error:
            "No COURTLISTENER_API_TOKEN on the server — CourtListener's API requires a free account token (anonymous search returned HTTP 401 when live-checked). Use the keyless web search links below, or add the token for live results here.",
        },
        links,
        note: "Link-out results only until a CourtListener token is configured. Nothing below is a verified holding — open the opinion and read it.",
      };
    }

    try {
      const live = await searchCourtListener(query, { court: court ?? undefined, token });
      return {
        query,
        court,
        courtListener: {
          status: "live",
          count: live.count,
          results: live.results,
          webUrl: live.webUrl,
          retrievedAt: live.retrievedAt,
          cached: live.cached,
          error: null,
        },
        links,
        note: "Live CourtListener hits plus keyless links to the other public sources. Read the full opinion before relying on any snippet.",
      };
    } catch (err) {
      return {
        query,
        court,
        courtListener: {
          status: "error",
          count: 0,
          results: [],
          webUrl,
          retrievedAt: null,
          cached: false,
          error: errorMessage(err),
        },
        links,
        note: "CourtListener live search failed (see error) — the keyless source links still work. No hits were invented.",
      };
    }
  });

export type VerifyCitationResult = {
  citation: string;
  normalizedCitation: string;
  /** true = quote found in fetched text; false = not found; null = could not check. */
  verified: boolean | null;
  excerpt: string | null;
  reason: string | null;
  sourceUrl: string | null;
  finalUrl: string | null;
  retrievedAt: string | null;
  linkOnly: boolean;
  /** CourtListener candidates when resolving by citation (token required). */
  candidates: CourtListenerHit[];
  links: CaselawSourceLink[];
  note: string;
};

export const verifyCitation = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { citation: string; quote?: string; sourceUrl?: string }) => input)
  .handler(async ({ data }): Promise<VerifyCitationResult> => {
    const citation = clean(data.citation, 300);
    if (!citation) throw new Error("Enter a citation to verify.");
    const quote = clean(data.quote, 2000);
    const normalizedCitation = normalizeCitation(citation);
    const links = sourceLinks(normalizedCitation);
    const base: VerifyCitationResult = {
      citation,
      normalizedCitation,
      verified: null,
      excerpt: null,
      reason: null,
      sourceUrl: clean(data.sourceUrl, 2000) || null,
      finalUrl: null,
      retrievedAt: null,
      linkOnly: false,
      candidates: [],
      links,
      note: "A citation existing in a search index is not proof the quote or holding is accurate — verification means the words were found in the opinion/statute text.",
    };

    // Resolve the opinion URL: caller-supplied first, else CourtListener.
    let sourceUrl = base.sourceUrl;
    if (!sourceUrl) {
      const token = courtListenerToken();
      if (!token) {
        return {
          ...base,
          reason:
            "No source URL supplied and no COURTLISTENER_API_TOKEN to resolve the citation live. Paste an opinion link (Cornell LII, NY Courts, Justia, govinfo, nysenate.gov) or open a search link below.",
        };
      }
      try {
        const found = await searchCourtListener(`"${normalizedCitation}"`, { token, pageSize: 5 });
        base.candidates = found.results;
        base.retrievedAt = found.retrievedAt;
        sourceUrl = found.results[0]?.url ?? null;
        if (!sourceUrl) {
          return {
            ...base,
            reason: `CourtListener found no opinion matching "${normalizedCitation}". Check the citation, or search the other sources below.`,
          };
        }
        base.sourceUrl = sourceUrl;
      } catch (err) {
        return { ...base, reason: errorMessage(err) };
      }
    }

    if (!quote) {
      return {
        ...base,
        reason:
          "Source located, but no quote supplied — nothing to verify yet. Add the exact quoted language to check it against the text.",
      };
    }

    try {
      const page = await fetchOpinionText(sourceUrl);
      base.finalUrl = page.finalUrl;
      base.retrievedAt = page.retrievedAt;
      base.linkOnly = page.linkOnly;
      if (page.linkOnly || !page.text) {
        return {
          ...base,
          reason: page.note ?? "That source is link-only here; open it and check the quote.",
        };
      }
      const check = verifyQuoteInSource(quote, page.text);
      return {
        ...base,
        verified: check.verified,
        excerpt: check.excerpt,
        reason: check.verified
          ? page.truncated
            ? "Quote found in the fetched text (page was truncated after the match point may matter — read the full opinion)."
            : null
          : (check.reason ?? "Quote not found in the fetched text."),
      };
    } catch (err) {
      return { ...base, reason: errorMessage(err) };
    }
  });

export type TreatmentTimelineEntry = {
  caseName: string;
  citations: string[];
  court: string;
  dateFiled: string | null;
  url: string;
  snippet: string;
  signal: string;
  confidence: string;
  matchedPhrase: string | null;
  /** "full-text" when classified from the full citing opinion, else snippet. */
  contextSource: "full-text" | "snippet";
  /** Mention-window excerpt when contextSource is "full-text". */
  contextExcerpt: string | null;
};

export type CheckTreatmentResult = {
  citation: string;
  normalizedCitation: string;
  label: string;
  status: "good" | "caution" | "negative" | "unknown";
  statusLabel: string;
  redFlags: string[];
  resolvedCase: {
    clusterId: number;
    caseName: string;
    citations: string[];
    court: string;
    dateFiled: string | null;
    url: string;
  } | null;
  citingCount: number;
  /** Citing opinions whose full text was read for treatment context. */
  fullTextChecked: number;
  /** Persisted citing graph after this check; null when storage unavailable. */
  graph: CitingGraphSummary | null;
  timeline: TreatmentTimelineEntry[];
  evidenceLinks: CaselawSourceLink[];
  retrievedAt: string | null;
  cached: boolean;
  error: string | null;
  note: string;
};

export const checkTreatment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { citation: string; clusterId?: number }) => input)
  .handler(async ({ data }): Promise<CheckTreatmentResult> => {
    const citation = clean(data.citation, 300);
    if (!citation && !data.clusterId)
      throw new Error("Enter a citation (or CourtListener cluster id).");
    const normalizedCitation = normalizeCitation(citation);
    const evidenceLinks = sourceLinks(normalizedCitation || citation);
    const unknown = (
      error: string,
      extra?: Partial<CheckTreatmentResult>,
    ): CheckTreatmentResult => ({
      citation,
      normalizedCitation,
      label: CASELAW_TREATMENT_LABEL,
      status: "unknown",
      statusLabel:
        "Treatment unknown — no reliable public-source signal checked. Verify before citing.",
      redFlags: [],
      resolvedCase: null,
      citingCount: 0,
      fullTextChecked: 0,
      graph: null,
      timeline: [],
      evidenceLinks,
      retrievedAt: null,
      cached: false,
      error,
      note: "Unknown means unchecked, not good law.",
      ...extra,
    });

    const token = courtListenerToken();
    if (!token) {
      return unknown(
        "No COURTLISTENER_API_TOKEN on the server — citing-case data comes from CourtListener's API, which requires a free account token. Open the evidence links to check later history manually, or add the token.",
      );
    }

    try {
      let clusterId = data.clusterId ?? null;
      let resolvedCase: CheckTreatmentResult["resolvedCase"] = null;
      let retrievedAt: string | null = null;
      let cached = false;

      if (!clusterId) {
        const found = await searchCourtListener(`"${normalizedCitation}"`, { token, pageSize: 5 });
        retrievedAt = found.retrievedAt;
        cached = found.cached;
        const exact =
          found.results.find((hit) =>
            hit.citations.some(
              (c) => normalizeCitation(c).toLowerCase() === normalizedCitation.toLowerCase(),
            ),
          ) ?? found.results[0];
        if (!exact?.clusterId) {
          return unknown(
            `CourtListener found no opinion cluster matching "${normalizedCitation}", so citing history could not be checked.`,
            { retrievedAt, cached },
          );
        }
        clusterId = exact.clusterId;
        resolvedCase = {
          clusterId: exact.clusterId,
          caseName: exact.caseName,
          citations: exact.citations,
          court: exact.court,
          dateFiled: exact.dateFiled,
          url: exact.url,
        };
      }

      const citing = await citingCases(clusterId, { token, pageSize: 20 });
      const classified = citing.results.map((hit) => ({
        hit,
        classification: classifyTreatment(hit.snippet),
        contextSource: "snippet" as "full-text" | "snippet",
        contextExcerpt: null as string | null,
      }));

      // Full citing-context upgrade: snippet heuristics miss treatment
      // stated outside the excerpt. For up to 5 citing cases whose
      // snippet signal is weak (unknown / bare cite), read the full
      // citing opinion from CourtListener and classify the windows
      // around mentions of the cited case. A stronger full-text signal
      // replaces the snippet one; any failure keeps the snippet result.
      // Still a keyword heuristic — not Shepard's/KeyCite.
      let fullTextChecked = 0;
      const needles = [
        normalizedCitation,
        ...(resolvedCase?.citations ?? []),
        ...(resolvedCase ? [shortCaseNameNeedle(resolvedCase.caseName) ?? ""] : []),
      ].filter(Boolean);
      if (needles.length) {
        let budget = 5;
        for (const entry of classified) {
          if (budget <= 0) break;
          if (entry.classification.signal !== "unknown" && entry.classification.signal !== "cited")
            continue;
          if (!entry.hit.clusterId) continue;
          budget -= 1;
          try {
            const full = await fetchClusterOpinionText(entry.hit.clusterId, { token });
            if (!full.text.trim()) continue;
            const fullClassification = classifyTreatmentInFullText(full.text, needles);
            if (!fullClassification.contextsChecked) continue;
            fullTextChecked += 1;
            if (
              treatmentSignalPriority(fullClassification.signal) >
              treatmentSignalPriority(entry.classification.signal)
            ) {
              entry.classification = {
                signal: fullClassification.signal,
                confidence: fullClassification.confidence,
                matchedPhrase: fullClassification.matchedPhrase,
              };
              entry.contextSource = "full-text";
              entry.contextExcerpt = fullClassification.contextExcerpt;
            }
          } catch {
            // Keep the snippet classification; full-text read is best-effort.
          }
        }
      }
      const timeline: TreatmentTimelineEntry[] = [...classified]
        .sort((a, b) => (a.hit.dateFiled ?? "9999").localeCompare(b.hit.dateFiled ?? "9999"))
        .map(({ hit, classification, contextSource, contextExcerpt }) => ({
          caseName: hit.caseName,
          citations: hit.citations,
          court: hit.court,
          dateFiled: hit.dateFiled,
          url: hit.url,
          snippet: hit.snippet,
          signal: classification.signal,
          confidence: classification.confidence,
          matchedPhrase: classification.matchedPhrase,
          contextSource,
          contextExcerpt,
        }));
      const status = goodLawStatus(classified.map((c) => c.classification));

      // Persist citing edges (server fetch path only; no client write
      // endpoint). Best-effort — storage failure never fails the check,
      // and graph stays null so the UI cannot claim it was stored.
      let graph: CitingGraphSummary | null = null;
      try {
        const [{ getSql }, citingGraph] = await Promise.all([
          import("../db.ts"),
          import("../parity/citing-graph.ts"),
        ]);
        const sql = await getSql();
        await citingGraph.recordCitingEdges(
          sql,
          clusterId,
          classified.map(({ hit, classification, contextExcerpt }) => ({
            citingClusterId: hit.clusterId,
            caseName: hit.caseName,
            citations: hit.citations,
            court: hit.court,
            courtId: hit.courtId,
            dateFiled: hit.dateFiled,
            url: hit.url,
            snippet: contextExcerpt ?? hit.snippet,
            signal: classification.signal,
            confidence: classification.confidence,
            matchedPhrase: classification.matchedPhrase,
          })),
          () => `edge_${crypto.randomUUID()}`,
        );
        graph = await citingGraph.getCitingGraph(sql, clusterId);
      } catch {
        graph = null;
      }

      return {
        citation,
        normalizedCitation,
        label: CASELAW_TREATMENT_LABEL,
        status: citing.results.length ? status.status : "unknown",
        statusLabel: citing.results.length
          ? status.label
          : "Treatment unknown — CourtListener returned no citing cases in this check. That is not proof of good law.",
        redFlags: status.redFlags,
        resolvedCase,
        citingCount: citing.count,
        fullTextChecked,
        graph,
        timeline,
        evidenceLinks: [
          {
            id: "courtlistener",
            label: "CourtListener citing cases (web)",
            url: citing.webUrl,
            needsKey: true,
            configured: true,
            access: "api",
          },
          {
            id: "courtlistener",
            label: "CourtListener citation search (web)",
            url: courtListenerCitationUrl(normalizedCitation || citation),
            needsKey: false,
            configured: true,
            access: "link-only",
          },
          ...evidenceLinks.filter((l) => l.id !== "courtlistener"),
        ],
        retrievedAt: citing.retrievedAt,
        cached: citing.cached,
        error: null,
        note: `Classified ${timeline.length} citing case(s) of ${citing.count} found${fullTextChecked ? `, ${fullTextChecked} from full citing-opinion text (mention windows)` : ""}; the rest from search snippets. Heuristics miss or misattribute treatment — read the citing opinions. ${CASELAW_TREATMENT_LABEL}.`,
      };
    } catch (err) {
      return unknown(errorMessage(err));
    }
  });

/**
 * Stored citing graph for a cluster, without a new CourtListener call.
 * Empty = not checked yet (never "no citing cases"); freshness is the
 * graph's lastCheckedAt. Auth-gated like the other caselaw functions.
 */
export const getStoredCitingGraph = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { clusterId: number }) => input)
  .handler(async ({ data }): Promise<{ graph: CitingGraphSummary | null; error: string | null }> => {
    if (!Number.isInteger(data.clusterId) || data.clusterId <= 0) {
      return { graph: null, error: "A positive CourtListener cluster id is required." };
    }
    try {
      const [{ getSql }, citingGraph] = await Promise.all([
        import("../db.ts"),
        import("../parity/citing-graph.ts"),
      ]);
      return { graph: await citingGraph.getCitingGraph(await getSql(), data.clusterId), error: null };
    } catch {
      return { graph: null, error: "Stored citing graph unavailable right now." };
    }
  });
