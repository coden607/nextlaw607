import { createServerFn } from "@tanstack/react-start";
import {
  normalizeLawId,
  normalizeSection,
  nySenateReadiness,
  officialLawUrl,
  parseLawDocument,
  parseLawSearch,
  parseLawTree,
} from "./parity/ny-statutes.ts";
import { fetchOpinionText } from "./discovery/caselaw.server.ts";
import {
  buildOpinionSearchUrl,
  enrichOpinionHit,
  extractOpinionTextWithSource,
  orderOpinionSources,
  parseOpinionSourceMetadata,
  parseClusterSubOpinions,
  validateDateRange,
  type OpinionOrderingStatus,
  type OpinionSourceMetadata,
  type OpinionTextField,
  type RawOpinionHit,
} from "./parity/opinion-search.ts";
import type { ResearchHit } from "./types";
import {
  diffSnapshots, getSnapshot, INGEST_BATCH_CAP, listSnapshotHistory,
  markSectionAttempt, nextSectionsToIngest, recordSnapshot, recordTocSections,
  searchSnapshots, snapshotCoverage,
} from "./parity/statute-snapshots.ts";
import { authMiddleware } from "./auth/middleware.ts";

type CLSearch = {
  q: string;
  courts?: string;
  type?: "o" | "r" | "oa";
  /** Court preset id from parity/opinion-search COURT_PRESETS. */
  presetId?: string;
  filedAfter?: string;
  filedBefore?: string;
  orderBy?: string;
  pageSize?: number;
};

type CLRaw = {
  count?: number;
  results?: RawOpinionHit[];
};

const CL_NOT_CONFIGURED =
  "CourtListener opinion search is not configured yet: the API requires a free token — set COURTLISTENER_API_TOKEN in Vercel env (free token from https://www.courtlistener.com, never paste it in chat) and redeploy. No hits are invented; the verified bank still works.";

function courtListenerHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "NextLaw607/1.0 (NY criminal research; educational)",
  };
  const token = (process.env.COURTLISTENER_API_TOKEN?.trim() || process.env.COURTLISTENER_API_KEY?.trim());
  if (token) headers.Authorization = `Token ${token}`;
  return headers;
}

export const searchOpinions = createServerFn({ method: "POST" })
  .validator((input: CLSearch) => input)
  .handler(async ({ data }) => {
    const q = data.q.trim();
    if (!q) return { ok: false as const, error: "Enter a query.", hits: [] as ResearchHit[], count: 0 };

    const range = validateDateRange(data.filedAfter, data.filedBefore);
    if (!range.ok) {
      return { ok: false as const, error: range.error, hits: [] as ResearchHit[], count: 0 };
    }

    const url = buildOpinionSearchUrl({
      q,
      presetId: data.presetId,
      courts: data.courts,
      filedAfter: range.filedAfter,
      filedBefore: range.filedBefore,
      orderBy: data.orderBy,
      pageSize: data.pageSize,
    });

    try {
      const res = await fetch(url, { headers: courtListenerHeaders() });
      if (!res.ok) {
        return {
          ok: false as const,
          error:
            res.status === 401 || res.status === 403
              ? `CourtListener ${res.status}. ${CL_NOT_CONFIGURED}`
              : `CourtListener ${res.status}. The research gateway is busy.`,
          hits: [] as ResearchHit[],
          count: 0,
        };
      }
      const body = (await res.json()) as CLRaw;
      const hits: ResearchHit[] = (body.results ?? []).map((r, i) => ({
        id: String(r.cluster_id ?? i),
        caseName: r.caseName ?? r.case_name ?? "Untitled",
        citations: Array.isArray(r.citation) ? r.citation.map(String) : r.citation ? [String(r.citation)] : [],
        court: r.court ?? "",
        dateFiled: r.dateFiled ?? r.date_filed ?? "",
        snippet: (r.snippet ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
        url: r.absolute_url
          ? r.absolute_url.startsWith("http")
            ? r.absolute_url
            : `https://www.courtlistener.com${r.absolute_url}`
          : "https://www.courtlistener.com/",
        citeCount: r.citeCount ?? r.cite_count ?? 0,
        ...enrichOpinionHit(r),
      }));
      return { ok: true as const, hits, count: body.count ?? hits.length };
    } catch {
      return {
        ok: false as const,
        error: "Could not reach CourtListener. Using the verified bank only.",
        hits: [] as ResearchHit[],
        count: 0,
      };
    }
  });

type OpinionReaderSource = OpinionSourceMetadata & { textField: OpinionTextField };
type OpinionReaderProvenance = {
  opinions: OpinionReaderSource[];
  ordering: OpinionOrderingStatus;
};

/**
 * Full opinion text for the reader. With a token: cluster -> sub_opinions
 * (max 3) API plain_text. Without one (or if the API path yields too
 * little): the public CourtListener page via the discovery allowlist
 * fetcher. Under 500 chars is an honest error — text is never invented.
 */
export const fetchOpinionFullText = createServerFn({ method: "POST" })
  .validator((input: { clusterId?: number | null; url: string }) => input)
  .handler(async ({ data }) => {
    const fail = (error: string) => ({
      ok: false as const,
      error,
      text: "",
      source: "",
      url: data.url,
      truncated: false,
      provenance: null,
    });
    let parsed: URL;
    try {
      parsed = new URL(data.url);
    } catch {
      return fail("That opinion link is not a valid URL.");
    }
    if (parsed.protocol !== "https:" || parsed.hostname !== "www.courtlistener.com") {
      return fail("Full-text reader only opens https://www.courtlistener.com opinion pages.");
    }
    const LIMIT = 150_000;
    const finish = (text: string, source: string, provenance: OpinionReaderProvenance | null = null) => ({
      ok: true as const,
      error: "",
      text: text.slice(0, LIMIT),
      source,
      url: data.url,
      truncated: text.length > LIMIT,
      provenance,
    });

    const token = (process.env.COURTLISTENER_API_TOKEN?.trim() || process.env.COURTLISTENER_API_KEY?.trim());
    const clusterId =
      typeof data.clusterId === "number" && Number.isInteger(data.clusterId) && data.clusterId > 0
        ? data.clusterId
        : null;
    if (token && clusterId) {
      try {
        const headers = courtListenerHeaders();
        const clusterRes = await fetch(
          `https://www.courtlistener.com/api/rest/v4/clusters/${clusterId}/`,
          { headers },
        );
        if (clusterRes.ok) {
          const subUrls = parseClusterSubOpinions(await clusterRes.json()).slice(0, 3);
          const sourceRecords: Array<OpinionReaderSource & { text: string }> = [];
          for (const subUrl of subUrls) {
            const subRes = await fetch(subUrl, { headers });
            if (!subRes.ok) continue;
            const payload: unknown = await subRes.json();
            const extracted = extractOpinionTextWithSource(payload);
            sourceRecords.push({
              ...parseOpinionSourceMetadata(payload),
              textField: extracted.field,
              text: extracted.text,
            });
          }
          const ordered = orderOpinionSources(sourceRecords);
          const joined = ordered.items.map((item) => item.text).filter(Boolean).join("\n\n---\n\n");
          if (joined.length >= 500) {
            const provenance: OpinionReaderProvenance = {
              opinions: ordered.items.map((item) => ({
                opinionId: item.opinionId,
                clusterId: item.clusterId,
                mainVersionId: item.mainVersionId,
                orderingKey: item.orderingKey,
                opinionType: item.opinionType,
                extractedByOcr: item.extractedByOcr,
                downloadUrl: item.downloadUrl,
                textField: item.textField,
              })),
              ordering: ordered.status,
            };
            return finish(joined, "CourtListener API opinion text (html_with_citations preferred)", provenance);
          }
        }
      } catch {
        // fall through to the public page
      }
    }

    try {
      const page = await fetchOpinionText(data.url);
      if (page.linkOnly || page.text.trim().length < 500) {
        return fail(
          token
            ? "Could not extract at least 500 characters of opinion text from CourtListener for this hit. Open the opinion on CourtListener and read it there — no text was invented."
            : `Could not extract at least 500 characters of opinion text from the public page. ${CL_NOT_CONFIGURED} Open the opinion on CourtListener and read it there.`,
        );
      }
      return finish(page.text.trim(), "Public CourtListener opinion page (Free Law Project)");
    } catch {
      return fail(
        token
          ? "Could not fetch the opinion text from CourtListener. Open the opinion on CourtListener and read it there — no text was invented."
          : `Could not fetch the opinion text. ${CL_NOT_CONFIGURED} Open the opinion on CourtListener and read it there.`,
      );
    }
  });

/* ---- NY Senate Open Legislation (official PEN/CPL/CVP text) ----
 * The API requires a free key; the old hard-coded key=DEMO returns 401.
 * Key is server-only env, never sent to the client or logged. Without it
 * every call returns notConfigured with the exact setup step. */

function nySenateKey(): string | null {
  return (
    process.env.NYSENATE_API_KEY?.trim() ||
    process.env.NY_SENATE_API_KEY?.trim() ||
    process.env.NYS_LEGISLATION_API_KEY?.trim() ||
    null
  );
}

const NOT_CONFIGURED =
  "NY Senate statute text is not configured yet: set NYSENATE_API_KEY in Vercel env (free key from https://legislation.nysenate.gov/register, never paste it in chat) and redeploy. The verified bank and official nysenate.gov links still work; no statute text is invented.";

async function nySenateGet(path: string, params: Record<string, string> = {}) {
  const key = nySenateKey();
  if (!key) return { configured: false as const, body: null, status: 0 };
  const url = new URL(`https://legislation.nysenate.gov/api/3/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("key", key);
  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json", "User-Agent": "NextLaw607/1.0 (NY criminal research)" },
  });
  const body: unknown = await res.json().catch(() => null);
  return { configured: true as const, body, status: res.status };
}

export const nyStatuteReadiness = createServerFn({ method: "GET" }).handler(async () =>
  nySenateReadiness(process.env),
);

export const fetchNyStatute = createServerFn({ method: "POST" })
  .validator((input: { lawId: string; section: string; date?: string }) => input)
  .handler(async ({ data }) => {
    const lawId = normalizeLawId(data.lawId);
    const section = normalizeSection(data.section);
    if (!lawId || !section) {
      return { ok: false as const, notConfigured: false, error: "Enter a law (PEN, CPL, or CVP/CPLR) and a section like 245.20.", text: "", title: "", url: "https://www.nysenate.gov/legislation", activeDate: null, parents: [], prev: null, next: null, truncated: false, snapshot: null };
    }
    const url = officialLawUrl(lawId, section);
    const fail = (error: string, notConfigured = false) => ({ ok: false as const, notConfigured, error, text: "", title: "", url, activeDate: null, parents: [], prev: null, next: null, truncated: false, snapshot: null });
    try {
      const params: Record<string, string> = {};
      if (data.date && /^\d{4}-\d{2}-\d{2}$/.test(data.date)) params.date = data.date;
      const { configured, body, status } = await nySenateGet(`laws/${lawId}/${encodeURIComponent(section)}`, params);
      if (!configured) return fail(NOT_CONFIGURED, true);
      const doc = parseLawDocument(body);
      if (!doc) return fail(`NY Senate returned no text for ${lawId} ${section} (HTTP ${status}). Open the official page to verify.`);
      const LIMIT = 60000;
      // Versioned snapshot: only this server fetch path writes, and only
      // official NY Senate text it just parsed (PEN/CPL/CVP, hash-deduped).
      // Best-effort — a snapshot failure never fails the statute fetch.
      let snapshot: { id: string; created: boolean; activeDate: string | null } | null = null;
      if (snapshotWriteAllowed()) {
        try {
          const { getSql } = await import("./db");
          const recorded = await recordSnapshot(await getSql(), `snap_${crypto.randomUUID()}`, {
            lawId: doc.lawId || lawId, section: doc.locationId || section,
            title: doc.title, activeDate: doc.activeDate, text: doc.text,
          });
          if (recorded) {
            snapshot = { id: recorded.snapshot.id, created: recorded.created, activeDate: recorded.snapshot.activeDate };
          }
        } catch {
          snapshot = null;
        }
      }
      return {
        ok: true as const,
        notConfigured: false,
        error: "",
        text: doc.text.slice(0, LIMIT),
        truncated: doc.text.length > LIMIT,
        title: doc.title || `${lawId} § ${section}`,
        url: doc.officialUrl,
        activeDate: doc.activeDate,
        parents: doc.parents,
        prev: doc.prev,
        next: doc.next,
        snapshot,
      };
    } catch {
      return fail("NY Senate API unreachable. Open the official page; no text was invented.");
    }
  });

export const fetchNyLawTree = createServerFn({ method: "POST" })
  .validator((input: { lawId: string; date?: string }) => input)
  .handler(async ({ data }) => {
    const lawId = normalizeLawId(data.lawId) ?? "CPL";
    try {
      const params: Record<string, string> = {};
      if (data.date && /^\d{4}-\d{2}-\d{2}$/.test(data.date)) params.date = data.date;
      const { configured, body, status } = await nySenateGet(`laws/${lawId}`, params);
      if (!configured) return { ok: false as const, notConfigured: true, error: NOT_CONFIGURED, tree: null };
      const tree = parseLawTree(body, lawId);
      if (!tree) return { ok: false as const, notConfigured: false, error: `NY Senate returned no table of contents for ${lawId} (HTTP ${status}).`, tree: null };
      // Corpus index: only a current (no as-of date) official TOC updates
      // the coverage denominator. Best-effort; never fails the TOC fetch.
      if (!data.date) {
        try {
          const { getSql } = await import("./db");
          await recordTocSections(await getSql(), tree.lawId, tree.toc);
        } catch { /* index refresh is best-effort */ }
      }
      return { ok: true as const, notConfigured: false, error: "", tree };
    } catch {
      return { ok: false as const, notConfigured: false, error: "NY Senate API unreachable.", tree: null };
    }
  });

export const searchNyLaw = createServerFn({ method: "POST" })
  .validator((input: { lawId: string; term: string }) => input)
  .handler(async ({ data }) => {
    const lawId = normalizeLawId(data.lawId) ?? "CPL";
    const term = data.term.trim().slice(0, 200);
    if (!term) return { ok: false as const, notConfigured: false, error: "Enter a search term.", hits: [] };
    try {
      const { configured, body, status } = await nySenateGet(`laws/${lawId}/search`, { term, limit: "25" });
      if (!configured) return { ok: false as const, notConfigured: true, error: NOT_CONFIGURED, hits: [] };
      const hits = parseLawSearch(body);
      return { ok: true as const, notConfigured: false, error: hits.length ? "" : `No ${lawId} hits for that term (HTTP ${status}).`, hits };
    } catch {
      return { ok: false as const, notConfigured: false, error: "NY Senate API unreachable.", hits: [] };
    }
  });

/* ---- Statute snapshot reads (public law text; capped, read-only) ----
 * Writes happen only inside fetchNyStatute above. These reads expose the
 * stored version history / full-text search / line diff. Search is
 * Postgres FTS (ts_rank_cd), not BM25 — labeled so in the UI. */

// Per-process write budget: dedup already bounds distinct rows, this bounds
// write churn from anonymous fetch loops. Fetch still works when exhausted.
let snapshotWriteWindowStart = 0;
let snapshotWritesInWindow = 0;
function snapshotWriteAllowed(): boolean {
  const now = Date.now();
  if (now - snapshotWriteWindowStart > 60_000) {
    snapshotWriteWindowStart = now;
    snapshotWritesInWindow = 0;
  }
  snapshotWritesInWindow += 1;
  return snapshotWritesInWindow <= 60;
}

export const listStatuteSnapshots = createServerFn({ method: "POST" })
  .validator((input: { lawId: string; section: string }) => input)
  .handler(async ({ data }) => {
    try {
      const { getSql } = await import("./db");
      const snapshots = await listSnapshotHistory(await getSql(), data.lawId, data.section);
      return { ok: true as const, error: "", snapshots };
    } catch {
      return { ok: false as const, error: "Snapshot history unavailable right now.", snapshots: [] };
    }
  });

export const getStatuteSnapshot = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => input)
  .handler(async ({ data }) => {
    try {
      const { getSql } = await import("./db");
      const snapshot = await getSnapshot(await getSql(), data.id);
      return snapshot
        ? { ok: true as const, error: "", snapshot }
        : { ok: false as const, error: "Snapshot not found.", snapshot: null };
    } catch {
      return { ok: false as const, error: "Snapshot unavailable right now.", snapshot: null };
    }
  });

export const searchStatuteSnapshots = createServerFn({ method: "POST" })
  .validator((input: { q: string; lawId?: string }) => input)
  .handler(async ({ data }) => {
    try {
      const { getSql } = await import("./db");
      const hits = await searchSnapshots(await getSql(), data.q, data.lawId);
      return { ok: true as const, error: "", hits };
    } catch {
      return { ok: false as const, error: "Snapshot search unavailable right now.", hits: [] };
    }
  });

export const diffStatuteSnapshots = createServerFn({ method: "POST" })
  .validator((input: { olderId: string; newerId: string }) => input)
  .handler(async ({ data }) => {
    try {
      const { getSql } = await import("./db");
      const result = await diffSnapshots(await getSql(), data.olderId, data.newerId);
      return result
        ? { ok: true as const, error: "", ...result }
        : { ok: false as const, error: "One of those snapshots was not found.", older: null, newer: null, diff: null };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Diff unavailable right now.",
        older: null, newer: null, diff: null,
      };
    }
  });

/* ---- Corpus coverage + bounded batch ingestion ----
 * Coverage is a public read of stored counts (denominator = stored
 * official TOC sections; null pct until a TOC is stored). Ingestion is
 * signed-in only (protects the shared NY Senate quota from anonymous
 * loops), capped at INGEST_BATCH_CAP sections per tap, sequential, with
 * a per-process cooldown. Text still enters only via recordSnapshot
 * after a server fetch of official NY Senate text — no client write. */

export const getStatuteCoverage = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { getSql } = await import("./db");
    return { ok: true as const, error: "", coverage: await snapshotCoverage(await getSql()) };
  } catch {
    return { ok: false as const, error: "Corpus coverage unavailable right now.", coverage: [] };
  }
});

let lastIngestAt = 0;
const INGEST_COOLDOWN_MS = 20_000;

export const ingestStatuteBatch = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { lawId: string }) => input)
  .handler(async ({ data }) => {
    const lawId = normalizeLawId(data.lawId);
    const empty = { attempted: 0, created: 0, refreshed: 0, failed: 0, sections: [] as string[] };
    if (!lawId || !["PEN", "CPL", "CVP"].includes(lawId)) {
      return { ok: false as const, notConfigured: false, error: "Choose PEN, CPL, or CVP/CPLR.", ...empty, coverage: [] };
    }
    if (!nySenateKey()) {
      return { ok: false as const, notConfigured: true, error: NOT_CONFIGURED, ...empty, coverage: [] };
    }
    const now = Date.now();
    if (now - lastIngestAt < INGEST_COOLDOWN_MS) {
      return { ok: false as const, notConfigured: false, error: "Ingestion is cooling down to protect the shared NY Senate quota — wait a few seconds and tap again. Nothing was fetched.", ...empty, coverage: [] };
    }
    lastIngestAt = now;
    try {
      const { getSql } = await import("./db");
      const sql = await getSql();
      let queue = await nextSectionsToIngest(sql, lawId, INGEST_BATCH_CAP);
      if (!queue.length) {
        // No stored TOC yet: fetch + record the official TOC first, then queue.
        const { body } = await nySenateGet(`laws/${lawId}`);
        const tree = parseLawTree(body, lawId);
        if (tree) await recordTocSections(sql, tree.lawId, tree.toc);
        queue = await nextSectionsToIngest(sql, lawId, INGEST_BATCH_CAP);
      }
      if (!queue.length) {
        return { ok: false as const, notConfigured: false, error: `No ${lawId} sections are queued — load the ${lawId} table of contents above first so the official section list is stored.`, ...empty, coverage: await snapshotCoverage(sql) };
      }
      let created = 0;
      let refreshed = 0;
      let failed = 0;
      const sections: string[] = [];
      for (const candidate of queue) {
        try {
          const { body, status } = await nySenateGet(
            `laws/${lawId}/${encodeURIComponent(candidate.section)}`);
          const doc = parseLawDocument(body);
          if (!doc || !doc.text) throw new Error(`NY Senate returned no text (HTTP ${status}).`);
          const recorded = await recordSnapshot(sql, `snap_${crypto.randomUUID()}`, {
            lawId: doc.lawId || lawId, section: doc.locationId || candidate.section,
            title: doc.title, activeDate: doc.activeDate, text: doc.text,
          });
          if (!recorded) throw new Error("Section text was not snapshot-eligible (empty or over the storage cap).");
          if (recorded.created) created += 1; else refreshed += 1;
          sections.push(`${lawId} ${candidate.section}`);
          await markSectionAttempt(sql, lawId, candidate.section, null);
        } catch (err) {
          failed += 1;
          await markSectionAttempt(sql, lawId, candidate.section,
            err instanceof Error ? err.message : "Ingest failed.").catch(() => {});
        }
      }
      return {
        ok: true as const, notConfigured: false, error: "",
        attempted: queue.length, created, refreshed, failed, sections,
        coverage: await snapshotCoverage(sql),
      };
    } catch {
      return { ok: false as const, notConfigured: false, error: "Batch ingestion failed before completing — coverage below may be stale; no text was invented.", ...empty, coverage: [] };
    }
  });
