/**
 * NY slip-opinion freshness feed — pure parser for the official Law
 * Reporting Bureau current-month Appellate Division slip indexes
 * (https://www.nycourts.gov/reporter/current/index/aidxtable_<dept>.shtml,
 * dept 1 index verified live Dec 30, 2026; depts 2-4 follow the same
 * published pattern and are reported honestly if a fetch fails).
 *
 * Clean-room: official public court index only. No LexisNexis/Westlaw
 * headnotes, annotations, citator data, or UI. Honesty rules:
 * - Slip opinions are uncorrected and subject to revision before
 *   publication in the Official Reports; the label says so.
 * - The index covers the current month only. An empty/short list is NOT
 *   proof nothing was decided — earlier months live in the archive.
 * - "Criminal signal" is a caption/docket heuristic (People v caption,
 *   indictment/SCI docket), not a subject classification. Civil cases
 *   with a People caption variant and criminal-adjacent matters
 *   (habeas, SORA, CPL 440 captions that do not start with People) can
 *   be missed or included; the unfiltered list is always available.
 * - Only https://www.nycourts.gov/reporter/ links from the index are
 *   surfaced; any other href is dropped, never fetched or linked.
 * Not legal advice.
 */
import type { Department } from "./opinion-search.ts";

export const SLIP_FEED_LABEL =
  "Official NY slip opinions (Law Reporting Bureau current-month index) — uncorrected and subject to revision before Official Reports publication; current month only, so absence here is not proof nothing was decided";

export const SLIP_INDEX_BASE = "https://www.nycourts.gov/reporter/current/index/";

export function slipIndexUrl(dept: Department): string {
  return `${SLIP_INDEX_BASE}aidxtable_${dept}.shtml`;
}

export function normalizeDepartment(raw: unknown): Department {
  return raw === 1 || raw === 2 || raw === 4 ? raw : 3;
}

export type SlipOpinion = {
  title: string;
  /** e.g. "2026 NY Slip Op 07768" */
  slipOp: string;
  /** ISO date decided, from the index heading; null if not parseable. */
  dateDecided: string | null;
  judge: string;
  docket: string;
  /** Official opinion URL, allowlisted to nycourts.gov/reporter/. */
  url: string;
  criminalSignal: boolean;
  criminalSignalReason: string | null;
};

export type SlipFeedParse = {
  opinions: SlipOpinion[];
  /** Month label from the index title, e.g. "December 2026". */
  indexMonth: string | null;
  latestDateDecided: string | null;
  criminalCount: number;
  truncated: boolean;
};

export const SLIP_FEED_CAP = 300;

const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–");
}

function cellText(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

/** Resolve an index href; only official reporter paths survive. */
export function resolveSlipOpinionUrl(href: string, dept: Department): string | null {
  const clean = decodeEntities(href.trim());
  if (!clean || /^(javascript|data|mailto):/i.test(clean)) return null;
  let url: URL;
  try {
    url = new URL(clean, slipIndexUrl(dept));
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "www.nycourts.gov") return null;
  if (!url.pathname.toLowerCase().startsWith("/reporter/")) return null;
  return url.toString();
}

export function criminalSignalFor(title: string, docket: string): string | null {
  if (/^people\s+(v\.?|ex\s+rel\.)(?:\s|$)/i.test(title.trim())) return "People caption";
  if (/\b(ind\.?\s*no\.?|sci\s*no\.?|indictment)\b/i.test(docket)) return "indictment/SCI docket";
  return null;
}

function isoDate(year: number, month: number, day: number): string | null {
  if (day < 1 || day > 31) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) {
    return null;
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Parse one department index page. Headings look like
 * "Cases Decided December 29th" (month sometimes omitted, taken from
 * the page title month); rows are Title | Judge | Docket | Slip Op.
 */
export function parseSlipIndex(html: string, dept: Department): SlipFeedParse {
  const titleText = cellText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const headingText = cellText(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");
  const monthMatch = `${titleText} ${headingText}`.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b/i,
  );
  const indexMonth = monthMatch ? `${monthMatch[1]} ${monthMatch[2]}` : null;
  const fallbackMonth = monthMatch ? MONTHS[monthMatch[1].toLowerCase()] : null;
  const fallbackYear = monthMatch ? Number(monthMatch[2]) : null;

  const opinions: SlipOpinion[] = [];
  const seen = new Set<string>();
  let currentDate: string | null = null;
  let truncated = false;

  // Walk headings and rows in document order.
  const tokenRe =
    /Cases\s+Decided\s+(?:(January|February|March|April|May|June|July|August|September|October|November|December)\s+)?(\d{1,2})(?:st|nd|rd|th)?\b|<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let m: RegExpExecArray | null;
  const applyHeading = (monthName: string | undefined, day: string) => {
    const month = monthName ? MONTHS[monthName.toLowerCase()] : fallbackMonth;
    // December headings on a January index belong to the prior year.
    let year = fallbackYear;
    if (year && month === 12 && fallbackMonth === 1) year -= 1;
    currentDate = month && year ? isoDate(year, month, Number(day)) : null;
  };
  while ((m = tokenRe.exec(html)) !== null) {
    if (m[3] === undefined) {
      applyHeading(m[1], m[2]);
      continue;
    }
    const row = m[3];
    // Headings may sit inside a colspan row, which the row token
    // consumes first — detect them here too.
    const rowHeading = cellText(row).match(
      /^Cases\s+Decided\s+(?:(January|February|March|April|May|June|July|August|September|October|November|December)\s+)?(\d{1,2})(?:st|nd|rd|th)?\b/i,
    );
    if (rowHeading) {
      applyHeading(rowHeading[1], rowHeading[2]);
      continue;
    }
    const slipMatch = cellText(row).match(/\b(\d{4})\s+NY\s+Slip\s+Op\s+(\d{4,6}(?:\(U\))?)\b/i);
    if (!slipMatch) continue;
    const anchor = row.match(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
    if (!anchor) continue;
    const title = cellText(anchor[2]);
    const url = resolveSlipOpinionUrl(anchor[1], dept);
    if (!title || !url) continue;
    const slipOp = `${slipMatch[1]} NY Slip Op ${slipMatch[2]}`;
    if (seen.has(slipOp)) continue;
    seen.add(slipOp);
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => cellText(c[1]));
    const judge = cells.length >= 4 ? cells[1] : "";
    const docket = cells.length >= 4 ? cells[2] : "";
    const reason = criminalSignalFor(title, docket);
    opinions.push({
      title,
      slipOp,
      dateDecided: currentDate,
      judge,
      docket,
      url,
      criminalSignal: reason !== null,
      criminalSignalReason: reason,
    });
    if (opinions.length >= SLIP_FEED_CAP) {
      truncated = true;
      break;
    }
  }

  const dates = opinions.map((o) => o.dateDecided).filter((d): d is string => Boolean(d));
  return {
    opinions,
    indexMonth,
    latestDateDecided: dates.length ? dates.sort().at(-1)! : null,
    criminalCount: opinions.filter((o) => o.criminalSignal).length,
    truncated,
  };
}

export type CourtListenerFeedHit = {
  caseName?: string;
  case_name?: string;
  citation?: string[] | string;
  dateFiled?: string;
  date_filed?: string;
  absolute_url?: string;
  cluster_id?: number;
  docketNumber?: string;
  docket_number?: string;
};

/**
 * Map a CourtListener newest-first hit into the feed shape. Used only
 * as a labeled fallback when the official index refuses the server
 * fetch (HTTP 403 from production, verified Dec 30, 2026):
 * CourtListener lags slip opinions, so the UI must say so and keep the
 * official index link. Returns null for hits without a usable
 * CourtListener URL or title — nothing is invented.
 */
export function mapCourtListenerHit(raw: CourtListenerFeedHit): SlipOpinion | null {
  const title = (raw.caseName ?? raw.case_name ?? "").trim();
  const url = raw.absolute_url
    ? raw.absolute_url.startsWith("http")
      ? raw.absolute_url
      : `https://www.courtlistener.com${raw.absolute_url}`
    : "";
  if (!title || !url.startsWith("https://www.courtlistener.com/")) return null;
  const citations = Array.isArray(raw.citation)
    ? raw.citation.map(String)
    : raw.citation
      ? [String(raw.citation)]
      : [];
  const slip = citations.find((c) => /NY\s+Slip\s+Op/i.test(c));
  const date = (raw.dateFiled ?? raw.date_filed ?? "").slice(0, 10);
  const docket = (raw.docketNumber ?? raw.docket_number ?? "").trim();
  const reason = criminalSignalFor(title, docket);
  return {
    title,
    slipOp: slip ?? citations[0] ?? `CourtListener cluster ${raw.cluster_id ?? "unknown"}`,
    dateDecided: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    judge: "",
    docket,
    url,
    criminalSignal: reason !== null,
    criminalSignalReason: reason,
  };
}

/** Whole days between an ISO date and today (UTC); null when unknown/future. */
export function daysSince(iso: string | null, todayIso: string): number | null {
  if (!iso) return null;
  const a = Date.parse(`${iso}T00:00:00Z`);
  const b = Date.parse(`${todayIso}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null;
  return Math.round((b - a) / 86_400_000);
}
