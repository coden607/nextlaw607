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
import type { ResearchHit } from "./types";

const NY_COURTS = "ny,nyappdiv,nysupct,ca2";

type CLSearch = {
  q: string;
  courts?: string;
  type?: "o" | "r" | "oa";
};

type CLRaw = {
  count?: number;
  results?: Array<{
    absolute_url?: string;
    caseName?: string;
    citation?: string[];
    court?: string;
    dateFiled?: string;
    snippet?: string;
    citeCount?: number;
    cluster_id?: number;
    docketNumber?: string;
  }>;
};

export const searchOpinions = createServerFn({ method: "POST" })
  .validator((input: CLSearch) => input)
  .handler(async ({ data }) => {
    const q = data.q.trim();
    if (!q) return { ok: false as const, error: "Enter a query.", hits: [] as ResearchHit[], count: 0 };

    const url = new URL("https://www.courtlistener.com/api/rest/v4/search/");
    url.searchParams.set("q", q);
    url.searchParams.set("type", data.type ?? "o");
    url.searchParams.set("court", data.courts ?? NY_COURTS);
    url.searchParams.set("order_by", "score desc");
    url.searchParams.set("page_size", "8");

    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": "NextLaw607/1.0 (General Counsel terminal; educational research)",
    };
    const token = process.env.COURTLISTENER_API_TOKEN;
    if (token) headers.Authorization = `Token ${token}`;

    try {
      const res = await fetch(url.toString(), { headers });
      if (!res.ok) {
        return {
          ok: false as const,
          error: `CourtListener ${res.status}. ${
            res.status === 401 || res.status === 403
              ? "A Free Law Project token raises the rate limit; unauthenticated search is throttled."
              : "The research gateway is busy."
          }`,
          hits: [] as ResearchHit[],
          count: 0,
        };
      }
      const body = (await res.json()) as CLRaw;
      const hits: ResearchHit[] = (body.results ?? []).map((r, i) => ({
        id: String(r.cluster_id ?? i),
        caseName: r.caseName ?? "Untitled",
        citations: r.citation ?? [],
        court: r.court ?? "",
        dateFiled: r.dateFiled ?? "",
        snippet: (r.snippet ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
        url: r.absolute_url
          ? `https://www.courtlistener.com${r.absolute_url}`
          : "https://www.courtlistener.com/",
        citeCount: r.citeCount ?? 0,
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
      return { ok: false as const, notConfigured: false, error: "Enter a law (PEN, CPL, or CVP/CPLR) and a section like 245.20.", text: "", title: "", url: "https://www.nysenate.gov/legislation", activeDate: null, parents: [], prev: null, next: null, truncated: false };
    }
    const url = officialLawUrl(lawId, section);
    const fail = (error: string, notConfigured = false) => ({ ok: false as const, notConfigured, error, text: "", title: "", url, activeDate: null, parents: [], prev: null, next: null, truncated: false });
    try {
      const params: Record<string, string> = {};
      if (data.date && /^\d{4}-\d{2}-\d{2}$/.test(data.date)) params.date = data.date;
      const { configured, body, status } = await nySenateGet(`laws/${lawId}/${encodeURIComponent(section)}`, params);
      if (!configured) return fail(NOT_CONFIGURED, true);
      const doc = parseLawDocument(body);
      if (!doc) return fail(`NY Senate returned no text for ${lawId} ${section} (HTTP ${status}). Open the official page to verify.`);
      const LIMIT = 60000;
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
