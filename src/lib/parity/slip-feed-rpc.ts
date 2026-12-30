/**
 * Server fetch for the official NY slip-opinion index (one department
 * at a time). Fixed allowlisted URLs only — the client picks a
 * department number, never a URL. Responses are cached in memory for
 * 15 minutes per department so page views do not hammer nycourts.gov;
 * a failed fetch returns an honest error with the official index link,
 * never invented opinions. Read-only public data, no auth required
 * (same posture as opinion search).
 */
import { createServerFn } from "@tanstack/react-start";
import {
  daysSince, normalizeDepartment, parseSlipIndex, SLIP_FEED_LABEL,
  slipIndexUrl, type SlipOpinion,
} from "./slip-feed";
import type { Department } from "./opinion-search";

const CACHE_MS = 15 * 60_000;
const FETCH_TIMEOUT_MS = 10_000;
const MAX_HTML_CHARS = 2_000_000;

type CachedFeed = {
  fetchedAt: number;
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

export const getSlipFeed = createServerFn({ method: "GET" })
  .validator((input: { dept?: unknown }) => input ?? {})
  .handler(async ({ data }) => {
    const dept = normalizeDepartment(data.dept);
    const sourceUrl = slipIndexUrl(dept);
    const base = {
      dept,
      sourceUrl,
      label: SLIP_FEED_LABEL,
      today: todayIsoET(),
    };
    const hit = cache.get(dept);
    if (hit && Date.now() - hit.fetchedAt < CACHE_MS) {
      return {
        ...base, ok: true as const, error: "", cached: true,
        fetchedAt: new Date(hit.fetchedAt).toISOString(),
        indexMonth: hit.indexMonth, latestDateDecided: hit.latestDateDecided,
        latestDaysAgo: daysSince(hit.latestDateDecided, base.today),
        opinions: hit.opinions, criminalCount: hit.criminalCount,
        truncated: hit.truncated,
      };
    }
    try {
      const res = await fetch(sourceUrl, {
        headers: {
          Accept: "text/html",
          "User-Agent": "NextLaw607/1.0 (NY criminal research; educational)",
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (!res.ok) {
        return {
          ...base, ok: false as const, cached: false, fetchedAt: "",
          error: `Official slip index returned HTTP ${res.status} for the ${dept} department — open the official index directly. No opinions are invented.`,
          indexMonth: null, latestDateDecided: null, latestDaysAgo: null,
          opinions: [] as SlipOpinion[], criminalCount: 0, truncated: false,
        };
      }
      const html = (await res.text()).slice(0, MAX_HTML_CHARS);
      const parsed = parseSlipIndex(html, dept);
      const entry: CachedFeed = { fetchedAt: Date.now(), ...parsed };
      cache.set(dept, entry);
      return {
        ...base, ok: true as const, error: "", cached: false,
        fetchedAt: new Date(entry.fetchedAt).toISOString(),
        indexMonth: entry.indexMonth,
        latestDateDecided: entry.latestDateDecided,
        latestDaysAgo: daysSince(entry.latestDateDecided, base.today),
        opinions: entry.opinions, criminalCount: entry.criminalCount,
        truncated: entry.truncated,
      };
    } catch {
      return {
        ...base, ok: false as const, cached: false, fetchedAt: "",
        error: "Could not reach the official NY slip index — open it directly. No opinions are invented.",
        indexMonth: null, latestDateDecided: null, latestDaysAgo: null,
        opinions: [] as SlipOpinion[], criminalCount: 0, truncated: false,
      };
    }
  });
