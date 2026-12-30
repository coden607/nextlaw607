/**
 * Server fetch for the NY slip-opinion freshness feed (one department
 * at a time). Primary source: the official Law Reporting Bureau
 * current-month index at fixed allowlisted nycourts.gov URLs — the
 * client picks a department number, never a URL. Production verified
 * Dec 30, 2026: nycourts.gov returns HTTP 403 to the server fetch for
 * every department, so on any official-fetch failure this falls back
 * to CourtListener newest-first Appellate Division opinions, clearly
 * labeled as lagging slip opinions, with the official index link kept.
 * If both fail: honest error, never invented opinions. Responses are
 * cached in memory 15 minutes per department. Read-only public data,
 * no auth required (same posture as opinion search).
 */
import { createServerFn } from "@tanstack/react-start";
import {
  daysSince, mapCourtListenerHit, normalizeDepartment, parseSlipIndex,
  SLIP_FEED_LABEL, slipIndexUrl, type CourtListenerFeedHit, type SlipOpinion,
} from "./slip-feed";
import { buildOpinionSearchUrl, type Department } from "./opinion-search";

const CACHE_MS = 15 * 60_000;
const FETCH_TIMEOUT_MS = 10_000;
const MAX_HTML_CHARS = 2_000_000;

type CachedFeed = {
  fetchedAt: number;
  source: "official" | "courtlistener-fallback";
  note: string;
  indexMonth: string | null;
  latestDateDecided: string | null;
  opinions: SlipOpinion[];
  criminalCount: number;
  truncated: boolean;
};

const cache = new Map<Department, CachedFeed>();

function todayIsoET(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
}

async function fetchOfficial(dept: Department): Promise<CachedFeed> {
  const res = await fetch(slipIndexUrl(dept), {
    headers: {
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "en-US,en;q=0.9",
      Referer: "https://www.nycourts.gov/Reporter/index.htm",
      "User-Agent": "NextLaw607/1.0 (NY criminal research; educational)",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = (await res.text()).slice(0, MAX_HTML_CHARS);
  const parsed = parseSlipIndex(html, dept);
  if (!parsed.opinions.length) throw new Error("official index parsed empty");
  return { fetchedAt: Date.now(), source: "official", note: "", ...parsed };
}

async function fetchCourtListenerFallback(
  dept: Department,
  officialError: string,
): Promise<CachedFeed> {
  const url = buildOpinionSearchUrl({
    q: "the",
    courts: "nyappdiv",
    orderBy: "dateFiled desc",
    pageSize: 20,
  });
  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "NextLaw607/1.0 (NY criminal research; educational)",
  };
  const token =
    process.env.COURTLISTENER_API_TOKEN?.trim() || process.env.COURTLISTENER_API_KEY?.trim();
  if (token) headers.Authorization = `Token ${token}`;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`CourtListener HTTP ${res.status}`);
  const body = (await res.json()) as { results?: CourtListenerFeedHit[] };
  const opinions = (body.results ?? [])
    .map(mapCourtListenerHit)
    .filter((o): o is SlipOpinion => o !== null);
  if (!opinions.length) throw new Error("CourtListener returned no usable opinions");
  const dates = opinions.map((o) => o.dateDecided).filter((d): d is string => Boolean(d));
  return {
    fetchedAt: Date.now(),
    source: "courtlistener-fallback",
    note: `Official slip index refused the server fetch (${officialError}), so this list is CourtListener newest-first Appellate Division opinions (all departments — CourtListener metadata does not reliably split departments) and lags slip opinions. Department ${dept} selection applies to the official index link; check it directly for the freshest ${dept} department decisions.`,
    indexMonth: null,
    latestDateDecided: dates.length ? dates.sort().at(-1)! : null,
    opinions,
    criminalCount: opinions.filter((o) => o.criminalSignal).length,
    truncated: false,
  };
}

export const getSlipFeed = createServerFn({ method: "GET" })
  .validator((input: { dept?: unknown }) => input ?? {})
  .handler(async ({ data }) => {
    const dept = normalizeDepartment(data.dept);
    const base = {
      dept,
      sourceUrl: slipIndexUrl(dept),
      label: SLIP_FEED_LABEL,
      today: todayIsoET(),
    };
    const present = (entry: CachedFeed, cached: boolean) => ({
      ...base, ok: true as const, error: "", cached,
      source: entry.source, note: entry.note,
      fetchedAt: new Date(entry.fetchedAt).toISOString(),
      indexMonth: entry.indexMonth,
      latestDateDecided: entry.latestDateDecided,
      latestDaysAgo: daysSince(entry.latestDateDecided, base.today),
      opinions: entry.opinions, criminalCount: entry.criminalCount,
      truncated: entry.truncated,
    });
    const hit = cache.get(dept);
    if (hit && Date.now() - hit.fetchedAt < CACHE_MS) return present(hit, true);
    let officialError = "unreachable";
    try {
      const entry = await fetchOfficial(dept);
      cache.set(dept, entry);
      return present(entry, false);
    } catch (e) {
      officialError = e instanceof Error ? e.message : "unreachable";
    }
    try {
      const entry = await fetchCourtListenerFallback(dept, officialError);
      cache.set(dept, entry);
      return present(entry, false);
    } catch {
      return {
        ...base, ok: false as const, cached: false, fetchedAt: "",
        source: "official" as const, note: "",
        error: `Official slip index refused the server fetch (${officialError}) and the CourtListener fallback also failed — open the official index directly. No opinions are invented.`,
        indexMonth: null, latestDateDecided: null, latestDaysAgo: null,
        opinions: [] as SlipOpinion[], criminalCount: 0, truncated: false,
      };
    }
  });
