/**
 * Public case-law / statute source registry. Pure module: no fetch, no env
 * reads, no imports — safe in browser, server, and node:test.
 *
 * Honesty notes (live-checked 2026-12-23):
 * - CourtListener's REST API is NOT keyless anymore. Anonymous
 *   `GET /api/rest/v4/search/?q=...&type=o` returned HTTP 401
 *   ("Authentication credentials were not provided.") and v3 returned 403.
 *   A free Free Law Project account token (COURTLISTENER_API_TOKEN) is
 *   required for API search/citing data; the public web search link needs
 *   no key. Registry therefore marks it needsKey — claiming keyless API
 *   search would be fake.
 * - Caselaw Access Project full text needs CASELAW_ACCESS_API_KEY.
 * - Cornell LII, Justia, NY Courts, NY Senate, govinfo, and Google Scholar
 *   are link-out sources here. Scholar is link-only, never scraped.
 * - No Lexis/Westlaw, no paywall or login-wall scraping, ever.
 */

export type CaselawSourceId =
  | "courtlistener"
  | "cornell-lii"
  | "justia"
  | "google-scholar"
  | "nycourts"
  | "ny-senate"
  | "govinfo"
  | "caselaw-access";

/** How this app may use the source. */
export type CaselawAccess =
  /** Live API calls from the server (key per `needsKey`). */
  | "api"
  /** Server may fetch a public opinion/statute page (host allowlist). */
  | "public-fetch"
  /** Build a link for the user to open; never fetch/scrape it. */
  | "link-only";

export type CaselawSource = {
  id: CaselawSourceId;
  label: string;
  /** True when live/API use needs a key. Link-out may still be keyless. */
  needsKey: boolean;
  envVar?: string;
  setupSteps: string[];
  rateNote: string;
  tosNote: string;
  access: CaselawAccess;
  homepage: string;
  searchUrl: (query: string) => string;
};

const enc = (value: string) => encodeURIComponent(value.trim());

/** CourtListener public web search (no key; opens in the user's browser). */
export function courtListenerSearchUrl(query: string, court?: string): string {
  const url = new URL("https://www.courtlistener.com/");
  url.searchParams.set("q", query.trim());
  url.searchParams.set("type", "o");
  if (court?.trim()) url.searchParams.set("court", court.trim());
  return url.toString();
}

/** CourtListener REST v4 opinion search endpoint (token required, see header). */
export function courtListenerApiSearchUrl(query: string, court?: string): string {
  const url = new URL("https://www.courtlistener.com/api/rest/v4/search/");
  url.searchParams.set("q", query.trim());
  url.searchParams.set("type", "o");
  if (court?.trim()) url.searchParams.set("court", court.trim());
  url.searchParams.set("order_by", "score desc");
  return url.toString();
}

/** Web search for an exact citation, e.g. "40 NY2d 210". */
export function courtListenerCitationUrl(citation: string): string {
  return courtListenerSearchUrl(`"${normalizeCitation(citation)}"`);
}

/** Cornell LII site search (verified HTTP 200 for ?query= on 2026-12-23). */
export function cornellUrl(query: string): string {
  return `https://www.law.cornell.edu/search?query=${enc(query)}`;
}

/** Cornell LII U.S. Reports text, e.g. cornellSupremeCourtUrl(442, 200). */
export function cornellSupremeCourtUrl(volume: number, page: number): string {
  return `https://www.law.cornell.edu/supremecourt/text/${volume}/${page}`;
}

/**
 * Justia case-law search link. Justia bot-blocks server fetches (403 to
 * curl), so this is link-out only; the opinion pages themselves are on the
 * fetch allowlist for user-supplied URLs and may still refuse.
 */
export function justiaSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${enc(`site:law.justia.com ${query.trim()}`)}`;
}

/** Google Scholar case-law search — link only, never scraped. */
export function scholarUrl(query: string): string {
  const url = new URL("https://scholar.google.com/scholar");
  url.searchParams.set("q", query.trim());
  url.searchParams.set("as_sdt", "2006"); // case law
  return url.toString();
}

/** NY Courts (official reporter) search link-out, same pattern as public-sources.ts. */
export function nyCourtsSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${enc(`site:nycourts.gov/reporter ${query.trim()}`)}`;
}

/**
 * Official NY statute text, e.g. nySenateLawUrl("CPL", "710.20") ->
 * https://www.nysenate.gov/legislation/laws/CPL/710.20
 * Accepts common aliases ("Penal Law" -> PEN, "Criminal Procedure Law" -> CPL).
 */
export function nySenateLawUrl(law: string, section: string): string {
  const aliases: Record<string, string> = {
    "penal law": "PEN",
    "criminal procedure law": "CPL",
    "civil practice law and rules": "CVP",
    "vehicle and traffic law": "VAT",
    "family court act": "FCT",
    "general obligations law": "GOB",
  };
  const key = law.trim().toLowerCase();
  const lawId = (aliases[key] ?? law.trim()).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const cleanSection = section.trim().replace(/^§\s*/, "").replace(/\s+/g, "");
  return `https://www.nysenate.gov/legislation/laws/${encodeURIComponent(lawId)}/${encodeURIComponent(cleanSection)}`;
}

export function nySenateSearchUrl(query: string): string {
  return `https://www.nysenate.gov/search/legislation?search_api_fulltext=${enc(query)}`;
}

/** govinfo (official federal publications, incl. U.S. Reports) search. */
export function govinfoSearchUrl(query: string): string {
  return `https://www.govinfo.gov/app/search/${encodeURIComponent(
    JSON.stringify({ query: query.trim() }),
  )}`;
}

/** Caselaw Access Project API search (full text needs a key). */
export function caselawAccessSearchUrl(query: string): string {
  return `https://api.case.law/v1/cases/?search=${enc(query)}`;
}

export const CASELAW_SOURCES: CaselawSource[] = [
  {
    id: "courtlistener",
    label: "CourtListener (Free Law Project)",
    needsKey: true,
    envVar: "COURTLISTENER_API_TOKEN",
    setupSteps: [
      "Create a free account at https://www.courtlistener.com/sign-in/ (register if needed).",
      "Open your profile API page and copy the API token.",
      "Set COURTLISTENER_API_TOKEN in the server environment (never commit it, never send it to the browser).",
      "Until then, use the keyless web search link — API search returns HTTP 401 without a token (live-checked 2026-12-23).",
    ],
    rateNote:
      "Free token: about 5 requests/minute, 50/hour, 125/day per account (Free Law Project limits; membership raises them). This app caches and spaces requests and surfaces HTTP 429 honestly instead of retrying blindly.",
    tosNote:
      "Public opinions via the official API only. Do not rotate/share tokens to dodge rate limits. Search queries may be logged by CourtListener unless logging is turned off in the account profile — do not send confidential names in queries.",
    access: "api",
    homepage: "https://www.courtlistener.com/",
    searchUrl: (query) => courtListenerSearchUrl(query),
  },
  {
    id: "cornell-lii",
    label: "Cornell Legal Information Institute",
    needsKey: false,
    setupSteps: ["No key or account needed — search links and public opinion pages work as-is."],
    rateNote:
      "Link-out plus occasional public-page fetch for quote verification; no bulk scraping.",
    tosNote:
      "Free public legal information. Confirm current primary text before filing; LII is a republication, not the official reporter.",
    access: "public-fetch",
    homepage: "https://www.law.cornell.edu/",
    searchUrl: cornellUrl,
  },
  {
    id: "justia",
    label: "Justia Law",
    needsKey: false,
    setupSteps: ["No key or account needed — use the search link; open the opinion to verify."],
    rateNote:
      "Link-out only for search. Justia bot-blocks automated fetches, so a fetched opinion page may honestly fail.",
    tosNote:
      "Free public case law for research; verify every authority against the opinion / official reporter before citing.",
    access: "link-only",
    homepage: "https://law.justia.com/",
    searchUrl: justiaSearchUrl,
  },
  {
    id: "google-scholar",
    label: "Google Scholar (case law)",
    needsKey: false,
    setupSteps: ["No key needed — link opens Scholar case-law search in the browser."],
    rateNote:
      "Link-only. Scholar is never scraped by this app (its terms forbid automated querying).",
    tosNote:
      "Discovery aid only. Scholar snippets are not authority — open and read the opinion itself.",
    access: "link-only",
    homepage: "https://scholar.google.com/",
    searchUrl: scholarUrl,
  },
  {
    id: "nycourts",
    label: "NY Courts / Official Reports (nycourts.gov)",
    needsKey: false,
    setupSteps: [
      "No key or account needed — official NY slip opinions and reporter archives are public.",
    ],
    rateNote:
      "Link-out plus occasional public-page fetch for quote verification; no bulk scraping.",
    tosNote:
      "Official source for NY decisions. Slip opinions are uncorrected and subject to revision — check the official report before filing.",
    access: "public-fetch",
    homepage: "https://www.nycourts.gov/reporter/",
    searchUrl: nyCourtsSearchUrl,
  },
  {
    id: "ny-senate",
    label: "NY Senate Open Legislation (official statutes)",
    needsKey: false,
    setupSteps: [
      "No key needed for statute pages, e.g. https://www.nysenate.gov/legislation/laws/CPL/710.20",
    ],
    rateNote:
      "Link-out plus occasional public-page fetch for quote verification; respect the site and cache results.",
    tosNote:
      "Official NY statute text. Check the section's effective-date / amendment notes — the page shows current text, not necessarily the version in effect on the offense date.",
    access: "public-fetch",
    homepage: "https://www.nysenate.gov/legislation",
    searchUrl: nySenateSearchUrl,
  },
  {
    id: "govinfo",
    label: "govinfo (official federal publications)",
    needsKey: false,
    setupSteps: ["No key needed for search links and public PDFs (e.g. U.S. Reports)."],
    rateNote:
      "Link-out plus occasional public-page fetch; PDFs are not text-extracted by the quote verifier.",
    tosNote:
      "Official federal source (GPO). U.S. Reports PDFs are the authoritative slip/bound opinion text.",
    access: "public-fetch",
    homepage: "https://www.govinfo.gov/",
    searchUrl: govinfoSearchUrl,
  },
  {
    id: "caselaw-access",
    label: "Caselaw Access Project (Harvard Law Library)",
    needsKey: true,
    envVar: "CASELAW_ACCESS_API_KEY",
    setupSteps: [
      "Register for a free API key at https://case.law/ (Caselaw Access Project).",
      "Set CASELAW_ACCESS_API_KEY in the server environment (never commit it).",
      "Without a key, only limited metadata is available — full opinion text requires the key, so this app does not pretend otherwise.",
    ],
    rateNote: "Keyed API with per-key limits; this app does not call it until a key is configured.",
    tosNote:
      "Use per CAP terms; historical reporter text may carry the publisher's headnotes — cite the court's opinion, not headnotes.",
    access: "api",
    homepage: "https://case.law/",
    searchUrl: caselawAccessSearchUrl,
  },
];

export function caselawSource(id: CaselawSourceId): CaselawSource {
  const source = CASELAW_SOURCES.find((s) => s.id === id);
  if (!source) throw new Error(`Unknown caselaw source: ${id}`);
  return source;
}

/**
 * Is a source usable live right now, given server env? Keyless sources are
 * always usable (link/fetch); keyed sources only when their env var is set.
 * Never returns the key value.
 */
export function caselawSourceConfigured(
  source: CaselawSource,
  env: Record<string, string | undefined>,
): boolean {
  if (!source.needsKey) return true;
  return Boolean(source.envVar && env[source.envVar]?.trim());
}

/**
 * Normalize a citation for matching/search: collapse whitespace, strip
 * surrounding punctuation/quotes, canonicalize common NY reporter spacing
 * ("40 N.Y.2d 210" -> "40 NY2d 210", "442 U.S. 200" -> "442 US 200").
 * Case names are preserved as typed apart from whitespace.
 */
export function normalizeCitation(cite: string): string {
  return (cite ?? "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["'([]+/, "")
    .replace(/["')\].,;]+$/, "")
    .replace(/\bN\.?\s?Y\.?\s?(2d|3d)\b/gi, (_m, series: string) => `NY${series.toLowerCase()}`)
    .replace(/\bN\.?\s?Y\.?(?=[\s,;)\]]|$)/g, "NY")
    .replace(/\bU\.?\s?S\.?(?=[\s,;)\]]|$)/g, "US")
    .replace(/\bA\.?\s?D\.?\s?(2d|3d)\b/gi, (_m, series: string) => `AD${series.toLowerCase()}`)
    .replace(/\s+/g, " ")
    .trim();
}

/** Lowercase, punctuation-insensitive form used for quote matching. */
export function normalizeForQuoteMatch(text: string): string {
  return (text ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, "-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export type QuoteVerification = {
  verified: boolean;
  /** Source excerpt around the match (original casing), or null. */
  excerpt: string | null;
  /** Why it failed, when it did. */
  reason?: string;
};

/**
 * Verify that `quote` actually appears in `sourceText`, tolerant of
 * whitespace, line breaks, smart quotes, and punctuation differences —
 * but not of different words. A quote that is too short to be meaningful
 * is never "verified".
 */
export function verifyQuoteInSource(quote: string, sourceText: string): QuoteVerification {
  const needle = normalizeForQuoteMatch(quote);
  if (needle.length < 12 || needle.split(" ").length < 3) {
    return { verified: false, excerpt: null, reason: "Quote too short to verify meaningfully." };
  }
  if (!sourceText?.trim()) {
    return { verified: false, excerpt: null, reason: "No source text to verify against." };
  }

  // Build the normalized haystack while remembering, for each normalized
  // character, where it came from in the original — so the excerpt can be
  // cut from the original text with its real punctuation/casing.
  const chars: string[] = [];
  const origin: number[] = [];
  let pendingSpaceAt: number | null = null;
  for (let i = 0; i < sourceText.length; i++) {
    const normalized = normalizeForQuoteMatch(sourceText[i]);
    if (!normalized) {
      if (chars.length && pendingSpaceAt === null) pendingSpaceAt = i;
      continue;
    }
    if (pendingSpaceAt !== null) {
      chars.push(" ");
      origin.push(pendingSpaceAt);
      pendingSpaceAt = null;
    }
    for (const ch of normalized) {
      chars.push(ch);
      origin.push(i);
    }
  }
  const haystack = chars.join("");
  const at = haystack.indexOf(needle);
  if (at === -1) {
    return {
      verified: false,
      excerpt: null,
      reason:
        "Quote not found in the fetched source text (wording differs or the page is not the opinion).",
    };
  }
  const start = origin[at];
  const end = origin[at + needle.length - 1] + 1;
  const contextStart = Math.max(0, start - 120);
  const contextEnd = Math.min(sourceText.length, end + 120);
  const excerpt =
    (contextStart > 0 ? "…" : "") +
    sourceText.slice(contextStart, contextEnd).replace(/\s+/g, " ").trim() +
    (contextEnd < sourceText.length ? "…" : "");
  return { verified: true, excerpt };
}
