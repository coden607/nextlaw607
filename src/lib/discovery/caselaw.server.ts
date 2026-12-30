/**
 * Server fetch layer for public case law. Plain async functions (no
 * createServerFn — caselaw-rpc.ts wraps these behind authMiddleware).
 *
 * Rules:
 * - CourtListener via its official REST v4 API only. Anonymous API search
 *   returned HTTP 401 live on 2026-12-23, so a free token
 *   (COURTLISTENER_API_TOKEN, passed in by the caller) is required for
 *   live results; without one the error says so instead of faking hits.
 * - Opinion/statute pages are fetched ONLY from an allowlist of public
 *   hosts. Google Scholar is link-only and is never fetched. No paywall,
 *   login-wall, Lexis, or Westlaw scraping.
 * - Every fetch is injectable (`fetchImpl`) for tests, time-capped,
 *   size-capped, spaced by a minimum interval, and cached in memory with
 *   its retrieval time. HTTP 429 surfaces as an honest rate-limit error.
 */
import { courtListenerApiSearchUrl, courtListenerSearchUrl } from "./caselaw-sources.ts";

export type CaselawFetchResponse = {
  ok: boolean;
  status: number;
  url?: string;
  headers: { get(name: string): string | null };
  text(): Promise<string>;
  json(): Promise<unknown>;
};

export type CaselawFetchImpl = (
  url: string,
  init?: {
    headers?: Record<string, string>;
    signal?: AbortSignal;
    redirect?: "follow" | "manual" | "error";
  },
) => Promise<CaselawFetchResponse>;

const defaultFetch: CaselawFetchImpl = (url, init) => fetch(url, init);

export type CaselawErrorCode =
  | "auth_required"
  | "rate_limited"
  | "http_error"
  | "timeout"
  | "network"
  | "not_allowed"
  | "bad_input";

export class CaselawFetchError extends Error {
  code: CaselawErrorCode;
  status?: number;
  retryAfterSeconds?: number;
  constructor(
    code: CaselawErrorCode,
    message: string,
    extra?: { status?: number; retryAfterSeconds?: number },
  ) {
    super(message);
    this.name = "CaselawFetchError";
    this.code = code;
    this.status = extra?.status;
    this.retryAfterSeconds = extra?.retryAfterSeconds;
  }
}

export type CaselawFetchOptions = {
  fetchImpl?: CaselawFetchImpl;
  /** Minimum spacing between outbound requests (ms). Default 1000. */
  minIntervalMs?: number;
  /** Cache lifetime (ms). Default: 10 min search, 60 min opinion text. */
  ttlMs?: number;
  timeoutMs?: number;
  /** Injectable clock for tests. */
  now?: () => number;
};

const USER_AGENT = "NextLaw607/1.0 (legal research workspace; public-source verification)";

/* ---------------- cache + request spacing ---------------- */

type CacheEntry = { retrievedAtMs: number; value: unknown };
const cache = new Map<string, CacheEntry>();

export function clearCaselawCache(): void {
  cache.clear();
}

function cacheGet<T>(key: string, ttlMs: number, now: () => number): (T & { cached: true }) | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (now() - entry.retrievedAtMs > ttlMs) {
    cache.delete(key);
    return null;
  }
  return { ...(entry.value as T), cached: true };
}

function cacheSet(key: string, value: unknown, now: () => number): void {
  // Bound memory: drop oldest entries past a modest size.
  if (cache.size > 200) {
    const oldest = [...cache.entries()].sort((a, b) => a[1].retrievedAtMs - b[1].retrievedAtMs);
    for (const [k] of oldest.slice(0, 50)) cache.delete(k);
  }
  cache.set(key, { retrievedAtMs: now(), value });
}

let lastRequestAtMs = 0;
let requestChain: Promise<unknown> = Promise.resolve();

/** Serialize outbound requests and space them by `minIntervalMs`. */
function schedule<T>(minIntervalMs: number, now: () => number, run: () => Promise<T>): Promise<T> {
  const task = requestChain.then(async () => {
    const wait = lastRequestAtMs + minIntervalMs - now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastRequestAtMs = now();
    return run();
  });
  // Keep the chain alive after failures.
  requestChain = task.then(
    () => undefined,
    () => undefined,
  );
  return task;
}

async function fetchWithTimeout(
  fetchImpl: CaselawFetchImpl,
  url: string,
  headers: Record<string, string>,
  timeoutMs: number,
): Promise<CaselawFetchResponse> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(
        new CaselawFetchError(
          "timeout",
          `Request to ${new URL(url).hostname} timed out after ${Math.round(timeoutMs / 1000)}s. Try again or open the source link directly.`,
        ),
      );
    }, timeoutMs);
  });
  try {
    return await Promise.race([
      fetchImpl(url, { headers, signal: controller.signal, redirect: "follow" }),
      timeout,
    ]);
  } catch (err) {
    if (err instanceof CaselawFetchError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new CaselawFetchError("timeout", `Request to ${new URL(url).hostname} timed out.`);
    }
    throw new CaselawFetchError(
      "network",
      `Could not reach ${new URL(url).hostname} (${err instanceof Error ? err.message : "network error"}). No results were invented.`,
    );
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function httpError(response: CaselawFetchResponse, service: string): CaselawFetchError {
  if (response.status === 429) {
    const retryAfter = Number(response.headers.get("retry-after") ?? "");
    return new CaselawFetchError(
      "rate_limited",
      `${service} rate limit hit (HTTP 429). Wait${Number.isFinite(retryAfter) && retryAfter > 0 ? ` about ${retryAfter}s` : " a bit"} and try again — results were not fabricated.`,
      {
        status: 429,
        retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
      },
    );
  }
  if (response.status === 401 || response.status === 403) {
    return new CaselawFetchError(
      "auth_required",
      service === "CourtListener"
        ? `CourtListener refused the API request (HTTP ${response.status}). Its API now requires a free account token — set COURTLISTENER_API_TOKEN on the server, or use the keyless web search link.`
        : `${service} refused the request (HTTP ${response.status}) — the page may bot-block automated fetches. Open the source link directly to read it.`,
      { status: response.status },
    );
  }
  return new CaselawFetchError(
    "http_error",
    `${service} returned HTTP ${response.status}. No results were invented.`,
    { status: response.status },
  );
}

/* ---------------- CourtListener search + citing cases ---------------- */

export type CourtListenerHit = {
  clusterId: number | null;
  caseName: string;
  citations: string[];
  court: string;
  courtId: string | null;
  dateFiled: string | null;
  snippet: string;
  url: string;
  citeCount: number;
  docketNumber: string | null;
};

export type CourtListenerSearchResult = {
  query: string;
  court: string | null;
  count: number;
  results: CourtListenerHit[];
  /** Keyless public web search for the same query. */
  webUrl: string;
  retrievedAt: string;
  cached: boolean;
};

type RawHit = {
  absolute_url?: string;
  caseName?: string;
  case_name?: string;
  citation?: string[] | string;
  court?: string;
  court_id?: string;
  dateFiled?: string;
  date_filed?: string;
  snippet?: string;
  citeCount?: number;
  cite_count?: number;
  cluster_id?: number;
  docketNumber?: string;
  docket_number?: string;
};

export function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function mapHit(raw: RawHit): CourtListenerHit {
  const citations = Array.isArray(raw.citation)
    ? raw.citation.map(String)
    : raw.citation
      ? [String(raw.citation)]
      : [];
  return {
    clusterId: typeof raw.cluster_id === "number" ? raw.cluster_id : null,
    caseName: raw.caseName ?? raw.case_name ?? "Untitled opinion",
    citations,
    court: raw.court ?? "",
    courtId: raw.court_id ?? null,
    dateFiled: raw.dateFiled ?? raw.date_filed ?? null,
    snippet: stripHtml(raw.snippet ?? "").slice(0, 600),
    url: raw.absolute_url
      ? raw.absolute_url.startsWith("http")
        ? raw.absolute_url
        : `https://www.courtlistener.com${raw.absolute_url}`
      : "https://www.courtlistener.com/",
    citeCount: raw.citeCount ?? raw.cite_count ?? 0,
    docketNumber: raw.docketNumber ?? raw.docket_number ?? null,
  };
}

async function courtListenerSearch(
  apiUrl: string,
  webUrl: string,
  queryLabel: string,
  court: string | null,
  options: CaselawFetchOptions & { token?: string },
): Promise<CourtListenerSearchResult> {
  const now = options.now ?? Date.now;
  const ttlMs = options.ttlMs ?? 10 * 60_000;
  const cacheKey = `cl-search:${apiUrl}`;
  const hit = cacheGet<CourtListenerSearchResult>(cacheKey, ttlMs, now);
  if (hit) return hit;

  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": USER_AGENT,
  };
  const token = options.token?.trim();
  if (token) headers.Authorization = `Token ${token}`;

  const response = await schedule(options.minIntervalMs ?? 1000, now, () =>
    fetchWithTimeout(
      options.fetchImpl ?? defaultFetch,
      apiUrl,
      headers,
      options.timeoutMs ?? 20_000,
    ),
  );
  if (!response.ok) throw httpError(response, "CourtListener");

  const body = (await response.json()) as { count?: number; results?: RawHit[] };
  const results = (body.results ?? []).map(mapHit);
  const result: CourtListenerSearchResult = {
    query: queryLabel,
    court,
    count: typeof body.count === "number" ? body.count : results.length,
    results,
    webUrl,
    retrievedAt: new Date(now()).toISOString(),
    cached: false,
  };
  cacheSet(cacheKey, result, now);
  return result;
}

/**
 * Live CourtListener opinion search. Requires a token in practice (see
 * header); pass `token` from COURTLISTENER_API_TOKEN server-side only.
 */
export async function searchCourtListener(
  query: string,
  options: CaselawFetchOptions & { court?: string; token?: string; pageSize?: number } = {},
): Promise<CourtListenerSearchResult> {
  const q = query.trim();
  if (!q) throw new CaselawFetchError("bad_input", "Enter a search query.");
  const url = new URL(courtListenerApiSearchUrl(q, options.court));
  url.searchParams.set("page_size", String(Math.min(Math.max(options.pageSize ?? 10, 1), 20)));
  return courtListenerSearch(
    url.toString(),
    courtListenerSearchUrl(q, options.court),
    q,
    options.court?.trim() || null,
    options,
  );
}

export type CitingCasesResult = CourtListenerSearchResult & { clusterId: number };

/**
 * Later opinions that cite the given CourtListener cluster, newest first,
 * via CourtListener's `cites:(clusterId)` search. Snippets are the citing
 * context the treatment classifier reads — they are evidence excerpts,
 * not a citator's editorial treatment flags.
 */
export async function citingCases(
  clusterId: number,
  options: CaselawFetchOptions & { token?: string; pageSize?: number } = {},
): Promise<CitingCasesResult> {
  if (!Number.isInteger(clusterId) || clusterId <= 0) {
    throw new CaselawFetchError("bad_input", "A positive CourtListener cluster id is required.");
  }
  const q = `cites:(${clusterId})`;
  const url = new URL(courtListenerApiSearchUrl(q));
  url.searchParams.set("order_by", "dateFiled desc");
  url.searchParams.set("page_size", String(Math.min(Math.max(options.pageSize ?? 20, 1), 20)));
  const result = await courtListenerSearch(
    url.toString(),
    courtListenerSearchUrl(q),
    q,
    null,
    options,
  );
  return { ...result, clusterId };
}

export type ClusterOpinionTextResult = {
  clusterId: number;
  /** Concatenated opinion text (majority/concurrence/dissent as returned). */
  text: string;
  opinionCount: number;
  retrievedAt: string;
  cached: boolean;
  truncated: boolean;
};

/**
 * Full opinion text for a CourtListener cluster via the official REST v4
 * opinions endpoint, for treatment classification over the full citing
 * context instead of the search snippet alone. Plain text is preferred;
 * HTML variants are stripped. Empty text (CourtListener has no text for
 * the cluster) is returned honestly — callers keep the snippet signal.
 */
export async function fetchClusterOpinionText(
  clusterId: number,
  options: CaselawFetchOptions & { token?: string; maxChars?: number } = {},
): Promise<ClusterOpinionTextResult> {
  if (!Number.isInteger(clusterId) || clusterId <= 0) {
    throw new CaselawFetchError("bad_input", "A positive CourtListener cluster id is required.");
  }
  const now = options.now ?? Date.now;
  const ttlMs = options.ttlMs ?? 60 * 60_000;
  const cacheKey = `cl-opinion:${clusterId}`;
  const hit = cacheGet<ClusterOpinionTextResult>(cacheKey, ttlMs, now);
  if (hit) return hit;

  const url = new URL("https://www.courtlistener.com/api/rest/v4/opinions/");
  url.searchParams.set("cluster", String(clusterId));
  url.searchParams.set("fields", "id,type,plain_text,html_with_citations,html");
  url.searchParams.set("page_size", "10");
  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": USER_AGENT,
  };
  const token = options.token?.trim();
  if (token) headers.Authorization = `Token ${token}`;

  const response = await schedule(options.minIntervalMs ?? 1000, now, () =>
    fetchWithTimeout(
      options.fetchImpl ?? defaultFetch,
      url.toString(),
      headers,
      options.timeoutMs ?? 20_000,
    ),
  );
  if (!response.ok) throw httpError(response, "CourtListener");

  const body = (await response.json()) as {
    results?: {
      plain_text?: string;
      html_with_citations?: string;
      html?: string;
    }[];
  };
  const parts: string[] = [];
  for (const opinion of body.results ?? []) {
    const plain = (opinion.plain_text ?? "").trim();
    if (plain) {
      parts.push(plain);
      continue;
    }
    const html = opinion.html_with_citations || opinion.html || "";
    if (html.trim()) parts.push(htmlToText(html));
  }
  const joined = parts.join("\n\n");
  const maxChars = options.maxChars ?? 400_000;
  const result: ClusterOpinionTextResult = {
    clusterId,
    text: joined.slice(0, maxChars),
    opinionCount: (body.results ?? []).length,
    retrievedAt: new Date(now()).toISOString(),
    cached: false,
    truncated: joined.length > maxChars,
  };
  cacheSet(cacheKey, result, now);
  return result;
}

/* ---------------- opinion / statute page fetch (allowlist) ---------------- */

/** Hosts whose public pages may be fetched for quote verification. */
export const OPINION_FETCH_ALLOWLIST = [
  "courtlistener.com",
  "law.cornell.edu",
  "law.justia.com",
  "nycourts.gov",
  "nysenate.gov",
  "govinfo.gov",
] as const;

export function isAllowedOpinionUrl(rawUrl: string): boolean {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  if (url.port && url.port !== "443") return false;
  const host = url.hostname.toLowerCase();
  return OPINION_FETCH_ALLOWLIST.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`),
  );
}

export function isScholarUrl(rawUrl: string): boolean {
  try {
    return new URL(rawUrl).hostname.toLowerCase() === "scholar.google.com";
  } catch {
    return false;
  }
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ldquo: "“",
  rdquo: "”",
  lsquo: "‘",
  rsquo: "’",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  sect: "§",
};

export function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote|section|article)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z]+);/gi, (m, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? m)
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n\n")
    .trim();
}

export type OpinionTextResult = {
  url: string;
  finalUrl: string;
  text: string;
  contentType: string | null;
  retrievedAt: string;
  cached: boolean;
  truncated: boolean;
  /** True for Google Scholar: link returned, nothing fetched. */
  linkOnly: boolean;
  note?: string;
};

/**
 * Fetch a public opinion/statute page from the allowlist and return its
 * text. Scholar URLs return link-only. Anything else is refused — this is
 * the SSRF/paywall guard, not a general web fetcher.
 */
export async function fetchOpinionText(
  rawUrl: string,
  options: CaselawFetchOptions & { maxBytes?: number } = {},
): Promise<OpinionTextResult> {
  const now = options.now ?? Date.now;
  if (isScholarUrl(rawUrl)) {
    return {
      url: rawUrl,
      finalUrl: rawUrl,
      text: "",
      contentType: null,
      retrievedAt: new Date(now()).toISOString(),
      cached: false,
      truncated: false,
      linkOnly: true,
      note: "Google Scholar is link-only in this app (never scraped). Open the link, then verify the quote in the opinion itself.",
    };
  }
  if (!isAllowedOpinionUrl(rawUrl)) {
    throw new CaselawFetchError(
      "not_allowed",
      `Refusing to fetch ${safeHost(rawUrl)} — only public pages on ${OPINION_FETCH_ALLOWLIST.join(", ")} may be fetched for verification. Paste an opinion link from one of those sources, or open it yourself and check the quote.`,
    );
  }

  const ttlMs = options.ttlMs ?? 60 * 60_000;
  const cacheKey = `opinion:${rawUrl}`;
  const hit = cacheGet<OpinionTextResult>(cacheKey, ttlMs, now);
  if (hit) return hit;

  const maxBytes = options.maxBytes ?? 2_000_000;
  const response = await schedule(options.minIntervalMs ?? 1000, now, () =>
    fetchWithTimeout(
      options.fetchImpl ?? defaultFetch,
      rawUrl,
      { Accept: "text/html, text/plain;q=0.9", "User-Agent": USER_AGENT },
      options.timeoutMs ?? 20_000,
    ),
  );
  if (!response.ok) throw httpError(response, safeHost(rawUrl));
  if (response.url && !isAllowedOpinionUrl(response.url)) {
    throw new CaselawFetchError(
      "not_allowed",
      `Refusing redirected page on ${safeHost(response.url)} — outside the public-source allowlist.`,
    );
  }

  const contentType = response.headers.get("content-type");
  if (contentType && /application\/pdf/i.test(contentType)) {
    const result: OpinionTextResult = {
      url: rawUrl,
      finalUrl: response.url ?? rawUrl,
      text: "",
      contentType,
      retrievedAt: new Date(now()).toISOString(),
      cached: false,
      truncated: false,
      linkOnly: true,
      note: "That link is a PDF — this verifier reads HTML/text pages. Open the PDF and check the quote there, or use an HTML opinion page (Cornell LII / NY Courts / Justia).",
    };
    cacheSet(cacheKey, result, now);
    return result;
  }

  const raw = await response.text();
  const truncated = raw.length > maxBytes;
  const text = htmlToText(truncated ? raw.slice(0, maxBytes) : raw);
  const result: OpinionTextResult = {
    url: rawUrl,
    finalUrl: response.url ?? rawUrl,
    text,
    contentType,
    retrievedAt: new Date(now()).toISOString(),
    cached: false,
    truncated,
    linkOnly: false,
    ...(truncated
      ? {
          note: `Page truncated at ${maxBytes.toLocaleString()} bytes before text extraction — a quote past that point will not verify here.`,
        }
      : {}),
  };
  cacheSet(cacheKey, result, now);
  return result;
}

function safeHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return "that URL";
  }
}
