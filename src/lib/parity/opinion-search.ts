/**
 * CourtListener opinion search filters, department parsing, and full-text
 * reader helpers — pure functions, no network.
 *
 * Clean-room: public Free Law Project / CourtListener data only. Nothing
 * here reproduces LexisNexis/Westlaw headnotes, annotations, citator data,
 * or UI. Honesty rules baked in:
 * - The citing-cases link is a raw CourtListener `cites:(clusterId)` search.
 *   It is treatment-unchecked — NOT Shepard's/KeyCite, and a citing case's
 *   existence says nothing about whether this opinion is still good law.
 * - Department is parsed ONLY from court metadata (court_id / court name)
 *   or a citation parenthetical like "(3d Dept 2023)". Never from the
 *   snippet: a snippet can quote another department's case. When the
 *   metadata does not say, department is null = "not in metadata — open
 *   the opinion"; it is never guessed.
 * - CourtListener's API requires a free token (anonymous calls return
 *   HTTP 401); callers must surface that as not-configured, not fake hits.
 * Not legal advice.
 */

/* ---------------- court presets + ordering ---------------- */

export type CourtPreset = {
  id: string;
  label: string;
  /** CourtListener court ids, comma-joined; null = no court filter. */
  courts: string | null;
};

export const COURT_PRESETS: CourtPreset[] = [
  { id: "ny-criminal", label: "NY criminal (CoA + AD + Supreme + 2d Cir.)", courts: "ny,nyappdiv,nysupct,ca2" },
  { id: "court-of-appeals", label: "NY Court of Appeals only", courts: "ny" },
  { id: "appellate-division", label: "Appellate Division only", courts: "nyappdiv" },
  { id: "ny-trial", label: "NY trial courts (Supreme Court)", courts: "nysupct" },
  { id: "federal-ny", label: "Federal NY (2d Cir. + SDNY/EDNY/NDNY/WDNY)", courts: "ca2,nysd,nyed,nynd,nywd" },
  { id: "scotus", label: "U.S. Supreme Court", courts: "scotus" },
  { id: "nationwide", label: "Nationwide (no court filter)", courts: null },
];

export const DEFAULT_PRESET_ID = "ny-criminal";

export function presetById(id: string | undefined | null): CourtPreset {
  return COURT_PRESETS.find((p) => p.id === id) ?? COURT_PRESETS[0];
}

export type OrderOption = { id: string; label: string };

/** CourtListener v4 search order_by values (verified against API docs). */
export const ORDER_OPTIONS: OrderOption[] = [
  { id: "score desc", label: "Relevance" },
  { id: "dateFiled desc", label: "Newest first" },
  { id: "dateFiled asc", label: "Oldest first" },
  { id: "citeCount desc", label: "Most cited" },
];

export function normalizeOrder(raw: string | undefined | null): string {
  return ORDER_OPTIONS.some((o) => o.id === raw) ? (raw as string) : "score desc";
}

/* ---------------- date-range validation ---------------- */

/** Strict YYYY-MM-DD that is a real calendar date (2026-02-30 is not). */
export function isRealIsoDate(raw: string | undefined | null): raw is string {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const [y, m, d] = raw.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export type DateRangeCheck =
  | { ok: true; filedAfter: string | null; filedBefore: string | null }
  | { ok: false; error: string };

export function validateDateRange(
  filedAfter: string | undefined | null,
  filedBefore: string | undefined | null,
): DateRangeCheck {
  const after = filedAfter?.trim() || null;
  const before = filedBefore?.trim() || null;
  if (after && !isRealIsoDate(after)) {
    return { ok: false, error: `"Filed after" date "${after}" is not a real YYYY-MM-DD date.` };
  }
  if (before && !isRealIsoDate(before)) {
    return { ok: false, error: `"Filed before" date "${before}" is not a real YYYY-MM-DD date.` };
  }
  if (after && before && after > before) {
    return { ok: false, error: `Date range is reversed: filed after ${after} but before ${before}.` };
  }
  return { ok: true, filedAfter: after, filedBefore: before };
}

/* ---------------- search URL ---------------- */

export function clampPageSize(raw: number | undefined | null): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 8;
  return Math.min(20, Math.max(1, Math.trunc(raw)));
}

export type OpinionSearchParams = {
  q: string;
  presetId?: string;
  /** Explicit court list overrides the preset (legacy callers). */
  courts?: string;
  filedAfter?: string | null;
  filedBefore?: string | null;
  orderBy?: string;
  pageSize?: number;
};

export function buildOpinionSearchUrl(params: OpinionSearchParams): string {
  const url = new URL("https://www.courtlistener.com/api/rest/v4/search/");
  url.searchParams.set("q", params.q);
  url.searchParams.set("type", "o");
  const courts = params.courts?.trim() || presetById(params.presetId).courts;
  if (courts) url.searchParams.set("court", courts);
  if (params.filedAfter) url.searchParams.set("filed_after", params.filedAfter);
  if (params.filedBefore) url.searchParams.set("filed_before", params.filedBefore);
  url.searchParams.set("order_by", normalizeOrder(params.orderBy));
  url.searchParams.set("page_size", String(clampPageSize(params.pageSize)));
  return url.toString();
}

/**
 * Public web link to later opinions citing this cluster. Treatment is NOT
 * checked by this link — it is not Shepard's/KeyCite.
 */
export function citingCasesWebUrl(clusterId: number | null | undefined): string | null {
  if (typeof clusterId !== "number" || !Number.isInteger(clusterId) || clusterId <= 0) return null;
  const q = encodeURIComponent(`cites:(${clusterId})`).replace(/\(/g, "%28").replace(/\)/g, "%29");
  return `https://www.courtlistener.com/?q=${q}&type=o`;
}

export const CITING_CASES_LABEL =
  "Citing cases (treatment unchecked — not Shepard's/KeyCite; read each citing case before relying on this opinion)";

/* ---------------- department parsing (metadata only) ---------------- */

export type Department = 1 | 2 | 3 | 4;

const DEPT_WORDS: Record<string, Department> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  "1st": 1,
  "2d": 2,
  "2nd": 2,
  "3d": 3,
  "3rd": 3,
  "4th": 4,
};

/**
 * Department from court_id, court name, or a citation parenthetical ONLY.
 * Deliberately takes no snippet: snippets quote other cases and would
 * misattribute the department. Returns null when metadata does not say.
 */
export function parseDepartment(input: {
  courtId?: string | null;
  court?: string | null;
  citations?: string[];
}): Department | null {
  const courtId = (input.courtId ?? "").toLowerCase();
  const idMatch = courtId.match(/nyappdiv(1st|2d|2nd|3d|3rd|4th)/);
  if (idMatch) return DEPT_WORDS[idMatch[1]];

  const court = input.court ?? "";
  const nameMatch = court.match(/\b(first|second|third|fourth)\s+department\b/i);
  if (nameMatch) return DEPT_WORDS[nameMatch[1].toLowerCase()];
  const nameOrdinal = court.match(/\b(1st|2d|2nd|3d|3rd|4th)\s+dept\.?\b/i);
  if (nameOrdinal) return DEPT_WORDS[nameOrdinal[1].toLowerCase()];

  for (const citation of input.citations ?? []) {
    const paren = citation.match(/\((1st|2d|2nd|3d|3rd|4th)\s+Dept\.?(?:\s|\))/i);
    if (paren) return DEPT_WORDS[paren[1].toLowerCase()];
    const parenWord = citation.match(/\((first|second|third|fourth)\s+department\b/i);
    if (parenWord) return DEPT_WORDS[parenWord[1].toLowerCase()];
  }
  return null;
}

export function departmentLabel(dept: Department | null): string {
  return dept ? `${["", "1st", "2d", "3d", "4th"][dept]} Dept` : "dept not in metadata — open the opinion";
}

/* ---------------- court classification ---------------- */

export type CourtLevel =
  | "ny-court-of-appeals"
  | "ny-appellate-division"
  | "ny-trial"
  | "federal-circuit"
  | "federal-district"
  | "scotus"
  | "other";

export type CourtClassification = { level: CourtLevel; levelLabel: string };

export function classifyCourt(courtId: string | null | undefined, court?: string | null): CourtClassification {
  const id = (courtId ?? "").toLowerCase();
  if (id === "ny") {
    return { level: "ny-court-of-appeals", levelLabel: "NY Court of Appeals — binding statewide" };
  }
  if (id.startsWith("nyappdiv")) {
    return { level: "ny-appellate-division", levelLabel: "Appellate Division" };
  }
  if (id === "nysupct") {
    return {
      level: "ny-trial",
      levelLabel: "NY Supreme Court (trial level — not binding on other trial courts)",
    };
  }
  if (id === "ca2") return { level: "federal-circuit", levelLabel: "2d Circuit (federal)" };
  if (id === "nysd" || id === "nyed" || id === "nynd" || id === "nywd") {
    return { level: "federal-district", levelLabel: "Federal district court (NY)" };
  }
  if (id === "scotus") return { level: "scotus", levelLabel: "U.S. Supreme Court" };
  return { level: "other", levelLabel: court?.trim() || "Court not in metadata" };
}

/**
 * How an Appellate Division department relates to the reader's home
 * department. Sister-department precedent is persuasive, not controlling,
 * for a trial court in the home department — but see Mountain View Coach
 * Lines, 54 NY2d 691 (1981): a trial court must follow its own
 * department; where its department has not spoken, it follows another
 * department's precedent until its own department or the Court of
 * Appeals says otherwise. This label is orientation, not a holding.
 */
export type HomeDepartmentRelation = {
  relation: "home" | "sister" | "unknown";
  label: string;
};

export function homeDepartmentRelation(
  dept: Department | null,
  home: Department,
): HomeDepartmentRelation {
  if (dept === null) {
    return { relation: "unknown", label: "department unknown — relation to home department cannot be judged from metadata" };
  }
  if (dept === home) {
    return { relation: "home", label: `home department (${departmentLabel(home)}) — controlling on trial courts there, subject to Court of Appeals review` };
  }
  return {
    relation: "sister",
    label: `sister department (${departmentLabel(dept)} vs home ${departmentLabel(home)}) — persuasive; Mountain View Coach Lines caveat applies where the home department has not spoken`,
  };
}

/* ---------------- hit enrichment ---------------- */

export type RawOpinionHit = {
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
  status?: string;
};

export type EnrichedOpinionHit = {
  clusterId: number | null;
  courtId: string | null;
  level: CourtLevel;
  levelLabel: string;
  department: Department | null;
  citingUrl: string | null;
  status: string | null;
  docketNumber: string | null;
};

/** Metadata enrichment for one raw CourtListener search hit. */
export function enrichOpinionHit(raw: RawOpinionHit): EnrichedOpinionHit {
  const citations = Array.isArray(raw.citation)
    ? raw.citation.map(String)
    : raw.citation
      ? [String(raw.citation)]
      : [];
  const courtId = raw.court_id?.trim() || null;
  const { level, levelLabel } = classifyCourt(courtId, raw.court);
  const clusterId =
    typeof raw.cluster_id === "number" && Number.isInteger(raw.cluster_id) && raw.cluster_id > 0
      ? raw.cluster_id
      : null;
  return {
    clusterId,
    courtId,
    level,
    levelLabel,
    department:
      level === "ny-appellate-division"
        ? parseDepartment({ courtId, court: raw.court, citations })
        : null,
    citingUrl: citingCasesWebUrl(clusterId),
    status: raw.status?.trim() || null,
    docketNumber: raw.docketNumber?.trim() || raw.docket_number?.trim() || null,
  };
}

/* ---------------- full-text reader helpers ---------------- */

/**
 * Sub-opinion API URLs from a cluster payload. Allowlist only:
 * https://www.courtlistener.com/api/rest/v4/opinions/<id>/ — anything
 * else in the payload is dropped, never fetched.
 */
export function parseClusterSubOpinions(body: unknown): string[] {
  if (!body || typeof body !== "object") return [];
  const sub = (body as { sub_opinions?: unknown }).sub_opinions;
  if (!Array.isArray(sub)) return [];
  const urls: string[] = [];
  for (const item of sub) {
    if (typeof item !== "string") continue;
    if (/^https:\/\/www\.courtlistener\.com\/api\/rest\/v4\/opinions\/\d+\/?$/.test(item)) {
      urls.push(item.endsWith("/") ? item : `${item}/`);
    }
  }
  return urls;
}

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote|section|article)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Opinion text from a CourtListener opinion API payload. html_with_citations
 * is preferred because it preserves CourtListener's linked citation markup;
 * plain_text and other HTML fields are fallbacks. Returns "" when no usable
 * text exists — callers must report that honestly, never invent text.
 */
export type OpinionTextField = "html_with_citations" | "plain_text" | "html" | "html_lawbox" | "html_columbia" | "none";

export type OpinionSourceMetadata = {
  opinionId: number | null;
  clusterId: number | null;
  mainVersionId: number | null;
  orderingKey: string | null;
  opinionType: string | null;
  extractedByOcr: boolean | null;
  downloadUrl: string | null;
};

function positiveId(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value;
  if (typeof value !== "string") return null;
  const match = value.trim().match(/(?:^|\/)(\d+)\/?$/);
  if (!match) return null;
  const parsed = Number(match[1]);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export type OpinionOrderingStatus = "ordered_by_key" | "ordering_key_incomplete" | "duplicate_ordering_keys";

export function orderOpinionSources<T extends { orderingKey: string | null }>(
  items: T[],
): { items: T[]; status: OpinionOrderingStatus } {
  if (items.some((item) => !item.orderingKey)) {
    return { items, status: "ordering_key_incomplete" };
  }
  const keys = items.map((item) => item.orderingKey as string);
  if (new Set(keys).size !== keys.length) {
    return { items, status: "duplicate_ordering_keys" };
  }
  return {
    items: [...items].sort((a, b) => (a.orderingKey ?? "").localeCompare(b.orderingKey ?? "")),
    status: "ordered_by_key",
  };
}

export function parseOpinionSourceMetadata(body: unknown): OpinionSourceMetadata {
  if (!body || typeof body !== "object") {
    return { opinionId: null, clusterId: null, mainVersionId: null, orderingKey: null, opinionType: null, extractedByOcr: null, downloadUrl: null };
  }
  const rec = body as Record<string, unknown>;
  return {
    opinionId: positiveId(rec.id),
    clusterId: positiveId(rec.cluster_id ?? rec.cluster),
    mainVersionId: positiveId(rec.main_version_id ?? rec.main_version),
    orderingKey: rec.ordering_key == null || rec.ordering_key === "" ? null : String(rec.ordering_key),
    opinionType: typeof rec.type === "string" ? rec.type : null,
    extractedByOcr: typeof rec.extracted_by_ocr === "boolean" ? rec.extracted_by_ocr : null,
    downloadUrl: typeof rec.download_url === "string" ? rec.download_url : null,
  };
}

export function extractOpinionTextWithSource(body: unknown): { text: string; field: OpinionTextField } {
  if (!body || typeof body !== "object") return { text: "", field: "none" };
  const rec = body as Record<string, unknown>;
  const citationHtml = rec.html_with_citations;
  if (typeof citationHtml === "string" && citationHtml.trim()) {
    const text = stripHtmlToText(citationHtml);
    if (text) return { text, field: "html_with_citations" };
  }
  const plain = typeof rec.plain_text === "string" ? rec.plain_text.trim() : "";
  if (plain) return { text: plain, field: "plain_text" };
  for (const field of ["html", "html_lawbox", "html_columbia"] as const) {
    const html = rec[field];
    if (typeof html === "string" && html.trim()) {
      const text = stripHtmlToText(html);
      if (text) return { text, field };
    }
  }
  return { text: "", field: "none" };
}

/** html_with_citations is the preferred CourtListener text field for source-aware reading. */
export function extractOpinionText(body: unknown): string {
  return extractOpinionTextWithSource(body).text;
}

export type OpinionFindResult = {
  count: number;
  contexts: string[];
};

/** Case-insensitive find inside opinion text: total count + first contexts. */
export function findInOpinion(text: string, term: string, maxContexts = 5): OpinionFindResult {
  const needle = term.trim().toLowerCase();
  if (!needle || !text) return { count: 0, contexts: [] };
  const haystack = text.toLowerCase();
  const contexts: string[] = [];
  let count = 0;
  let from = 0;
  for (;;) {
    const at = haystack.indexOf(needle, from);
    if (at === -1) break;
    count += 1;
    if (contexts.length < maxContexts) {
      const start = Math.max(0, at - 80);
      const end = Math.min(text.length, at + needle.length + 80);
      contexts.push(
        `${start > 0 ? "…" : ""}${text.slice(start, end).replace(/\s+/g, " ")}${end < text.length ? "…" : ""}`,
      );
    }
    from = at + needle.length;
  }
  return { count, contexts };
}
