/**
 * Versioned NY statute snapshots — core logic.
 *
 * Snapshots are a shared corpus of official public law text (PEN/CPL/CVP)
 * captured ONLY by the server fetch path after a successful NY Senate Open
 * Legislation response (see ../courtlistener.ts). There is deliberately no
 * client-callable write function: nobody can inject arbitrary text into the
 * corpus. Dedup by SHA-256 content hash per (law, section): unchanged text
 * refreshes last_seen_at; amended text becomes a new version row.
 *
 * Honest labels: `activeDate` is NY Senate metadata (version current
 * through), not an effective date; `fetchedAt` is when we retrieved it.
 * Search ranking is deterministic scored substring matching over stored
 * snapshots — it is not Postgres FTS/BM25 and is labeled as such in the UI.
 * Clean-room public law only; no Lexis/Westlaw content or annotations.
 */
import type { Sql } from "../db.ts";
import { normalizeLawId, normalizeSection, officialLawUrl } from "./ny-statutes.ts";

export const SNAPSHOT_LAWS = new Set(["PEN", "CPL", "CVP"]);
/** Refuse to store partial text as if it were the whole section. */
export const SNAPSHOT_MAX_CHARS = 200_000;
/** Hard global bound so the shared corpus cannot grow without limit. */
export const SNAPSHOT_GLOBAL_CAP = 20_000;

export type SnapshotMeta = {
  id: string;
  lawId: string;
  section: string;
  title: string;
  activeDate: string | null;
  contentHash: string;
  sourceUrl: string;
  charCount: number;
  fetchedAt: string;
  lastSeenAt: string;
};

export type Snapshot = SnapshotMeta & { text: string };

export type SnapshotInput = {
  lawId: string;
  section: string;
  title?: string;
  activeDate?: string | null;
  text: string;
};

/** SHA-256 hex of the cleaned statute text (WebCrypto: Node + browser). */
export async function hashSnapshotText(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Validate a server-fetched document for snapshotting. Returns null (skip
 * silently — the fetch itself still succeeds) for non-catalog laws, junk
 * sections, empty text, or text too long to store whole.
 */
export function validateSnapshotInput(input: SnapshotInput) {
  const lawId = normalizeLawId(input.lawId);
  const section = normalizeSection(input.section);
  if (!lawId || !SNAPSHOT_LAWS.has(lawId) || !section) return null;
  const text = input.text.trim();
  if (!text || text.length > SNAPSHOT_MAX_CHARS) return null;
  const activeDate =
    input.activeDate && /^\d{4}-\d{2}-\d{2}$/.test(input.activeDate) ? input.activeDate : null;
  return {
    lawId,
    section,
    title: (input.title ?? "").trim().slice(0, 300),
    activeDate,
    text,
    sourceUrl: officialLawUrl(lawId, section),
  };
}

type Row = {
  id: string; law_id: string; section: string; title: string;
  active_date: string | null; text?: string; content_hash: string;
  source_url: string; char_count?: number; fetched_at: string; last_seen_at: string;
  inserted?: boolean;
};

const toMeta = (r: Row): SnapshotMeta => ({
  id: r.id, lawId: r.law_id, section: r.section, title: r.title,
  activeDate: r.active_date, contentHash: r.content_hash, sourceUrl: r.source_url,
  charCount: Number(r.char_count ?? r.text?.length ?? 0),
  fetchedAt: String(r.fetched_at), lastSeenAt: String(r.last_seen_at),
});

/**
 * Record one server-fetched statute version. Returns the snapshot meta and
 * whether this call created a new version row (false = identical text was
 * already stored; last_seen_at refreshed). Returns null when the input is
 * not snapshot-eligible or the global cap is reached.
 */
export async function recordSnapshot(
  sql: Sql, id: string, input: SnapshotInput,
): Promise<{ snapshot: SnapshotMeta; created: boolean } | null> {
  const v = validateSnapshotInput(input);
  if (!v) return null;
  const contentHash = await hashSnapshotText(v.text);
  const existing = await sql<Row>`select id from statute_snapshots
    where law_id = ${v.lawId} and section = ${v.section} and content_hash = ${contentHash}`;
  if (!existing.length) {
    const count = await sql<{ n: number }>`select count(*)::int as n from statute_snapshots`;
    if (Number(count[0]?.n ?? 0) >= SNAPSHOT_GLOBAL_CAP) return null;
  }
  const rows = await sql<Row>`insert into statute_snapshots
      (id, law_id, section, title, active_date, text, content_hash, source_url)
    values (${id}, ${v.lawId}, ${v.section}, ${v.title}, ${v.activeDate},
      ${v.text}, ${contentHash}, ${v.sourceUrl})
    on conflict (law_id, section, content_hash) do update set
      last_seen_at = now(),
      title = case when excluded.title <> '' then excluded.title else statute_snapshots.title end,
      active_date = coalesce(excluded.active_date, statute_snapshots.active_date)
    returning *, length(text) as char_count, (xmax = 0) as inserted`;
  const row = rows[0];
  return { snapshot: toMeta(row), created: Boolean(row.inserted) };
}

/** Version history for one section, newest version first. Metadata only. */
export async function listSnapshotHistory(
  sql: Sql, rawLawId: string, rawSection: string, limit = 50,
): Promise<SnapshotMeta[]> {
  const lawId = normalizeLawId(rawLawId);
  const section = normalizeSection(rawSection);
  if (!lawId || !section) return [];
  const rows = await sql<Row>`select id, law_id, section, title, active_date,
      content_hash, source_url, length(text) as char_count, fetched_at, last_seen_at
    from statute_snapshots where law_id = ${lawId} and section = ${section}
    order by active_date desc nulls last, fetched_at desc
    limit ${Math.max(1, Math.min(50, limit))}`;
  return rows.map(toMeta);
}

export async function getSnapshot(sql: Sql, id: string): Promise<Snapshot | null> {
  if (!id || id.length > 100) return null;
  const rows = await sql<Row>`select *, length(text) as char_count
    from statute_snapshots where id = ${id}`;
  return rows.length ? { ...toMeta(rows[0]), text: rows[0].text ?? "" } : null;
}

export type SnapshotSearchHit = SnapshotMeta & { score: number; snippet: string };

function countOccurrences(haystack: string, needle: string): number {
  let n = 0;
  let i = haystack.indexOf(needle);
  while (i !== -1 && n < 50) {
    n += 1;
    i = haystack.indexOf(needle, i + needle.length);
  }
  return n;
}

/**
 * Deterministic scored-substring search over stored snapshots (NOT FTS/BM25).
 * SQL narrows to rows containing any term (newest 200), then JS ranks:
 * exact phrase +10, title term +5 each, body occurrences capped at 10/term.
 * Ties break by law, section, then newest fetch — fully deterministic.
 */
export async function searchSnapshots(
  sql: Sql, rawQuery: string, rawLawId?: string, limit = 25,
): Promise<SnapshotSearchHit[]> {
  const query = rawQuery.trim().slice(0, 200).toLowerCase();
  const terms = [...new Set(query.split(/[^a-z0-9.]+/).filter((t) => t.length >= 2))].slice(0, 8);
  if (!terms.length) return [];
  const lawId = rawLawId ? normalizeLawId(rawLawId) : null;
  const patterns = terms.map((t) => `%${t.replace(/[%_\\]/g, "\\$&")}%`);
  const rows = await sql.query<Row>(
    `select *, length(text) as char_count from statute_snapshots
     where (${patterns.map((_, i) => `lower(text) like $${i + 1} or lower(title) like $${i + 1}`).join(" or ")})
       ${lawId ? `and law_id = $${patterns.length + 1}` : ""}
     order by fetched_at desc limit 200`,
    lawId ? [...patterns, lawId] : patterns,
  );
  const hits: SnapshotSearchHit[] = [];
  for (const row of rows) {
    const text = (row.text ?? "").toLowerCase();
    const title = row.title.toLowerCase();
    let score = 0;
    if (query.length >= 3 && text.includes(query)) score += 10;
    for (const term of terms) {
      if (title.includes(term)) score += 5;
      score += Math.min(10, countOccurrences(text, term));
    }
    if (score <= 0) continue;
    const firstTerm = terms.find((t) => text.includes(t));
    const at = firstTerm ? text.indexOf(firstTerm) : 0;
    const snippet = (row.text ?? "")
      .slice(Math.max(0, at - 80), at + 160)
      .replace(/\s+/g, " ")
      .trim();
    hits.push({ ...toMeta(row), score, snippet });
  }
  hits.sort((a, b) =>
    b.score - a.score ||
    a.lawId.localeCompare(b.lawId) ||
    a.section.localeCompare(b.section) ||
    b.fetchedAt.localeCompare(a.fetchedAt));
  return hits.slice(0, Math.max(1, Math.min(25, limit)));
}

export type DiffLine = { kind: "same" | "added" | "removed"; text: string };
export type SnapshotDiff = {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
  truncated: boolean;
};

/**
 * Line diff via LCS. For very long texts the DP table is capped: above
 * 1500 lines per side it falls back to set membership (still exact about
 * which lines were added/removed, just not order-aware) and says so via
 * `truncated` only when the returned line list itself is capped.
 */
export function diffLines(aText: string, bText: string, maxLines = 600): SnapshotDiff {
  const a = aText.split("\n");
  const b = bText.split("\n");
  let lines: DiffLine[];
  if (a.length <= 1500 && b.length <= 1500) {
    const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
      new Array<number>(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i -= 1) {
      for (let j = b.length - 1; j >= 0; j -= 1) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    lines = [];
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { lines.push({ kind: "same", text: a[i] }); i += 1; j += 1; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { lines.push({ kind: "removed", text: a[i] }); i += 1; }
      else { lines.push({ kind: "added", text: b[j] }); j += 1; }
    }
    while (i < a.length) { lines.push({ kind: "removed", text: a[i] }); i += 1; }
    while (j < b.length) { lines.push({ kind: "added", text: b[j] }); j += 1; }
  } else {
    const aSet = new Set(a);
    const bSet = new Set(b);
    lines = [
      ...a.filter((l) => !bSet.has(l)).map((text) => ({ kind: "removed" as const, text })),
      ...b.filter((l) => !aSet.has(l)).map((text) => ({ kind: "added" as const, text })),
    ];
  }
  const added = lines.filter((l) => l.kind === "added").length;
  const removed = lines.filter((l) => l.kind === "removed").length;
  const unchanged = lines.filter((l) => l.kind === "same").length;
  // Changed lines first-class: keep all changes, cap unchanged context.
  const changed = lines.filter((l) => l.kind !== "same");
  const kept = changed.length >= maxLines ? changed.slice(0, maxLines) : lines.slice(0, maxLines);
  return { lines: kept, added, removed, unchanged, truncated: kept.length < lines.length };
}

export async function diffSnapshots(
  sql: Sql, olderId: string, newerId: string,
): Promise<{ older: SnapshotMeta; newer: SnapshotMeta; diff: SnapshotDiff } | null> {
  const [older, newer] = await Promise.all([getSnapshot(sql, olderId), getSnapshot(sql, newerId)]);
  if (!older || !newer) return null;
  if (older.lawId !== newer.lawId || older.section !== newer.section) {
    throw new Error("Snapshots are for different sections — diff only versions of the same section.");
  }
  const { text: _olderText, ...olderMeta } = older;
  const { text: _newerText, ...newerMeta } = newer;
  return { older: olderMeta, newer: newerMeta, diff: diffLines(older.text, newer.text) };
}
