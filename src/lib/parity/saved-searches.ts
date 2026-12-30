/**
 * Saved searches + in-app new-opinion alerts — core logic.
 *
 * A saved search (query + court preset) is stored per account. "Check now"
 * re-runs it against CourtListener newest-first (server-side, see
 * ./saved-searches-rpc.ts) and diffs the returned cluster ids against the
 * seen set from earlier checks:
 * - First check establishes the baseline: current hits are recorded as
 *   seen and reported as baseline, NOT as "new" alerts.
 * - Later checks report only cluster ids never seen before for this
 *   saved search, then fold them into the seen set.
 *
 * Honest labels: in-app only — no background job, email, or push; nothing
 * is checked until the owner taps. CourtListener coverage lags slip
 * opinions, so "no new hits" never proves nothing was decided, and a hit's
 * presence says nothing about treatment/good law (not Shepard's/KeyCite).
 * Clean-room public sources only.
 */
import type { Sql } from "../db.ts";
import { COURT_PRESETS, DEFAULT_PRESET_ID } from "./opinion-search.ts";

export const SAVED_SEARCH_CAP = 25;
/** Seen-id memory per saved search (newest kept). */
export const SEEN_ID_CAP = 500;
/** Stored last-alert hits per saved search. */
export const LAST_NEW_CAP = 20;

export const SAVED_SEARCH_LABEL =
  "In-app alerts only: a saved search is re-checked against CourtListener when you tap Check now — no background job, email, or push, and CourtListener lags slip opinions, so no new hits is not proof nothing was decided";

export type SavedSearchHit = {
  clusterId: number;
  caseName: string;
  citations: string[];
  court: string;
  dateFiled: string | null;
  url: string;
};

export type SavedSearch = {
  id: string;
  label: string;
  query: string;
  presetId: string;
  lastNew: SavedSearchHit[];
  lastNewCount: number;
  checkCount: number;
  lastCheckedAt: string | null;
  seenCount: number;
  createdAt: string;
  updatedAt: string;
};

function str(v: unknown, cap: number, field: string): string {
  if (typeof v !== "string") throw new Error(`${field} must be text.`);
  return v.trim().slice(0, cap);
}

export function validateSavedSearchInput(input: Record<string, unknown>) {
  const query = str(input.query ?? "", 300, "query");
  if (query.length < 2) throw new Error("Give the saved search a query of at least 2 characters.");
  const presetId = str(input.presetId ?? DEFAULT_PRESET_ID, 60, "presetId");
  if (!COURT_PRESETS.some((p) => p.id === presetId)) throw new Error("Unknown court preset.");
  const label = str(input.label ?? "", 120, "label") || query.slice(0, 120);
  return { label, query, presetId };
}

/** Validate one server-fetched CourtListener hit for storage; null = skip. */
export function validateSavedSearchHit(input: Partial<SavedSearchHit>): SavedSearchHit | null {
  const clusterId = input.clusterId;
  if (typeof clusterId !== "number" || !Number.isInteger(clusterId) || clusterId <= 0) return null;
  if (!/^https:\/\/www\.courtlistener\.com\//.test(input.url ?? "")) return null;
  return {
    clusterId,
    caseName: (input.caseName ?? "").trim().slice(0, 300) || "Untitled opinion",
    citations: (input.citations ?? []).map((c) => String(c).slice(0, 120)).slice(0, 8),
    court: (input.court ?? "").trim().slice(0, 200),
    dateFiled:
      input.dateFiled && /^\d{4}-\d{2}-\d{2}$/.test(input.dateFiled) ? input.dateFiled : null,
    url: (input.url as string).slice(0, 500),
  };
}

/**
 * Diff fresh hits against the seen set. Pure. On the baseline check
 * (checkCount 0) nothing is "new" — current hits become the baseline.
 * Returns the new hits plus the next seen set (fresh ids first, capped).
 */
export function diffSavedSearchHits(
  seenIds: readonly number[],
  hits: readonly SavedSearchHit[],
  isBaseline: boolean,
): { newHits: SavedSearchHit[]; nextSeenIds: number[] } {
  const seen = new Set(seenIds);
  const deduped: SavedSearchHit[] = [];
  const inBatch = new Set<number>();
  for (const hit of hits) {
    if (inBatch.has(hit.clusterId)) continue;
    inBatch.add(hit.clusterId);
    deduped.push(hit);
  }
  const newHits = isBaseline ? [] : deduped.filter((h) => !seen.has(h.clusterId));
  const nextSeenIds = [
    ...deduped.map((h) => h.clusterId),
    ...seenIds.filter((id) => !inBatch.has(id)),
  ].slice(0, SEEN_ID_CAP);
  return { newHits, nextSeenIds };
}

type Row = {
  id: string; label: string; query: string; preset_id: string;
  seen_cluster_ids: unknown; last_new: unknown; last_new_count: number;
  check_count: number; last_checked_at: string | null;
  created_at: string; updated_at: string;
};

function parseJsonArray(v: unknown): unknown[] {
  if (Array.isArray(v)) return v;
  if (typeof v === "string") {
    try {
      const parsed: unknown = JSON.parse(v);
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }
  return [];
}

function toSavedSearch(r: Row): SavedSearch {
  const lastNew = parseJsonArray(r.last_new)
    .map((h) => validateSavedSearchHit((h ?? {}) as Partial<SavedSearchHit>))
    .filter((h): h is SavedSearchHit => h !== null)
    .slice(0, LAST_NEW_CAP);
  return {
    id: r.id, label: r.label, query: r.query, presetId: r.preset_id,
    lastNew, lastNewCount: Number(r.last_new_count) || 0,
    checkCount: Number(r.check_count) || 0,
    lastCheckedAt: r.last_checked_at ? String(r.last_checked_at) : null,
    seenCount: parseJsonArray(r.seen_cluster_ids).length,
    createdAt: String(r.created_at), updatedAt: String(r.updated_at),
  };
}

export async function listSavedSearches(sql: Sql, userId: string): Promise<SavedSearch[]> {
  const rows = await sql<Row>`select * from saved_searches
    where user_id = ${userId} order by updated_at desc limit ${SAVED_SEARCH_CAP}`;
  return rows.map(toSavedSearch);
}

export async function createSavedSearch(
  sql: Sql, userId: string, id: string, input: Record<string, unknown>,
): Promise<SavedSearch> {
  const v = validateSavedSearchInput(input);
  const count = await sql<{ n: number }>`select count(*)::int as n from saved_searches
    where user_id = ${userId}`;
  if (Number(count[0]?.n ?? 0) >= SAVED_SEARCH_CAP) {
    throw new Error(`At most ${SAVED_SEARCH_CAP} saved searches per account — delete one first.`);
  }
  const rows = await sql<Row>`insert into saved_searches (id, user_id, label, query, preset_id)
    values (${id}, ${userId}, ${v.label}, ${v.query}, ${v.presetId})
    returning *`;
  return toSavedSearch(rows[0]);
}

export async function deleteSavedSearch(sql: Sql, userId: string, id: string): Promise<boolean> {
  const rows = await sql`delete from saved_searches
    where id = ${id} and user_id = ${userId} returning id`;
  return rows.length > 0;
}

/** Own row only — another account's id reads as not found. */
export async function getSavedSearch(
  sql: Sql, userId: string, id: string,
): Promise<(SavedSearch & { seenIds: number[] }) | null> {
  const rows = await sql<Row>`select * from saved_searches
    where id = ${id} and user_id = ${userId}`;
  if (!rows.length) return null;
  const seenIds = parseJsonArray(rows[0].seen_cluster_ids)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
  return { ...toSavedSearch(rows[0]), seenIds };
}

export type SavedSearchCheckResult = {
  savedSearch: SavedSearch;
  /** True on the first check: hits recorded as baseline, none called new. */
  baseline: boolean;
  newHits: SavedSearchHit[];
  /** Hits CourtListener returned this check (valid, deduped). */
  checkedHits: number;
  label: string;
};

/**
 * Record one completed CourtListener check for an owned saved search.
 * Callers must only pass hits from a successful server fetch — a failed
 * fetch must never reach here, or "no new" would be a false claim.
 */
export async function recordSavedSearchCheck(
  sql: Sql, userId: string, id: string, rawHits: readonly Partial<SavedSearchHit>[],
): Promise<SavedSearchCheckResult | null> {
  const existing = await getSavedSearch(sql, userId, id);
  if (!existing) return null;
  const hits = rawHits
    .map((h) => validateSavedSearchHit(h))
    .filter((h): h is SavedSearchHit => h !== null);
  const baseline = existing.checkCount === 0;
  const { newHits, nextSeenIds } = diffSavedSearchHits(existing.seenIds, hits, baseline);
  const storedNew = newHits.slice(0, LAST_NEW_CAP);
  const rows = await sql<Row>`update saved_searches set
      seen_cluster_ids = ${JSON.stringify(nextSeenIds)}::jsonb,
      last_new = ${JSON.stringify(storedNew)}::jsonb,
      last_new_count = ${newHits.length},
      check_count = check_count + 1,
      last_checked_at = now(), updated_at = now()
    where id = ${id} and user_id = ${userId}
    returning *`;
  if (!rows.length) return null;
  return {
    savedSearch: toSavedSearch(rows[0]),
    baseline,
    newHits: storedNew,
    checkedHits: hits.length,
    label: SAVED_SEARCH_LABEL,
  };
}
