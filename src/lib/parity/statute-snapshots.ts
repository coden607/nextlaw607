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
 * Search is Postgres FTS (migration 0011: english stemming, weighted
 * title/section over body, ts_rank_cd) over stored snapshots only — it
 * is not BM25, and a miss means "not in the stored corpus", never
 * "not in the law". Labeled as such in the UI.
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

/**
 * Postgres full-text search over stored snapshots (migration 0011).
 *
 * Query handling: `websearch_to_tsquery` gives users quoted phrases,
 * OR, and -exclusion with english stemming (disclosing matches
 * disclose/disclosure). For plain word queries we ALSO union a prefix
 * tsquery (certificat:* matches certificate) so partial words still
 * find text, as substring search used to; the prefix union is skipped
 * when the query uses websearch operators, so an exclusion or phrase
 * can never be silently broadened. Prefix terms are built only from
 * strictly sanitized [a-z0-9] tokens — user input never reaches
 * to_tsquery raw.
 *
 * Ranking is ts_rank_cd (cover density, title/section weighted A over
 * body B, normalized 0-1) with deterministic tie-breaks. This is
 * Postgres FTS, not BM25. Snippets come from ts_headline with no
 * markup injected; title/section-only matches fall back to the
 * opening text. A miss means the section is not in the stored corpus
 * yet — never that the term is absent from the law.
 */
export async function searchSnapshots(
  sql: Sql, rawQuery: string, rawLawId?: string, limit = 25,
): Promise<SnapshotSearchHit[]> {
  const query = rawQuery.trim().slice(0, 200);
  if (!/[a-z0-9]/i.test(query)) return [];
  const lawId = rawLawId ? normalizeLawId(rawLawId) : null;
  const usesOperators = /["]|\bor\b|(^|\s)-\S/i.test(query);
  const prefixTerms = usesOperators
    ? []
    : [...new Set(query.toLowerCase().split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 3))].slice(0, 8);
  const prefixQuery = prefixTerms.length
    ? prefixTerms.map((t) => `${t}:*`).join(" & ")
    : null;
  const cap = Math.max(1, Math.min(25, limit));
  const rows = await sql.query<Row & { rank: number; snippet: string }>(
    `with q as (
       select websearch_to_tsquery('english', $1) as web,
              case when $2::text is null then ''::tsquery
                   else to_tsquery('simple', $2) end as pre
     )
     select s.id, s.law_id, s.section, s.title, s.active_date,
       s.content_hash, s.source_url, length(s.text) as char_count,
       s.fetched_at, s.last_seen_at,
       greatest(ts_rank_cd(s.search_tsv, q.web, 32),
                ts_rank_cd(s.search_tsv_simple, q.pre, 32)) as rank,
       ts_headline('english', s.text, q.web || q.pre,
         'StartSel="", StopSel="", MaxWords=35, MinWords=15, ShortWord=3, '
         || 'MaxFragments=1, FragmentDelimiter= … ') as snippet,
       left(s.text, 240) as opening
     from statute_snapshots s, q
     where (s.search_tsv @@ q.web or s.search_tsv_simple @@ q.pre)
       ${lawId ? "and s.law_id = $3" : ""}
     order by rank desc, s.law_id asc, s.section asc, s.fetched_at desc
     limit ${cap}`,
    lawId ? [query, prefixQuery, lawId] : [query, prefixQuery],
  );
  return rows.map((row) => ({
    ...toMeta(row),
    score: Math.round(Number(row.rank ?? 0) * 10000) / 10000,
    snippet: (row.snippet?.trim() ? row.snippet : (row as { opening?: string }).opening ?? "")
      .replace(/\s+/g, " ")
      .trim(),
  }));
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

/* ---- Corpus index + bounded ingestion queue (migration 0010) ----
 * The TOC index is the coverage denominator. It is written only by the
 * server TOC fetch; the ingest queue below only *selects* sections — the
 * actual text still enters solely through recordSnapshot after a server
 * NY Senate fetch. Batch size is capped so one tap cannot burn the shared
 * API quota or run unbounded. */

export const INGEST_BATCH_CAP = 10;
const TOC_ENTRY_CAP = 5000;

export type TocSectionInput = {
  locationId: string;
  title?: string;
  docType?: string;
  repealed?: boolean;
  activeDate?: string | null;
};

/**
 * Upsert SECTION entries from a server-fetched official TOC. Non-section
 * nodes, junk sections, and non-catalog laws are skipped. Existing rows
 * keep their ingest history; rows missing from this tree are NOT deleted
 * (an as-of-date tree must not erase known sections). Returns rows stored.
 */
export async function recordTocSections(
  sql: Sql, rawLawId: string, entries: readonly TocSectionInput[],
): Promise<number> {
  const lawId = normalizeLawId(rawLawId);
  if (!lawId || !SNAPSHOT_LAWS.has(lawId)) return 0;
  let order = 0;
  let stored = 0;
  for (const entry of entries.slice(0, TOC_ENTRY_CAP)) {
    if (entry.docType && entry.docType !== "SECTION") continue;
    const section = normalizeSection(entry.locationId ?? "");
    if (!section) continue;
    order += 1;
    const activeDate =
      entry.activeDate && /^\d{4}-\d{2}-\d{2}$/.test(entry.activeDate) ? entry.activeDate : null;
    await sql`insert into statute_corpus_sections
        (law_id, section, title, repealed, toc_order, toc_active_date)
      values (${lawId}, ${section}, ${(entry.title ?? "").trim().slice(0, 300)},
        ${Boolean(entry.repealed)}, ${order}, ${activeDate})
      on conflict (law_id, section) do update set
        title = case when excluded.title <> '' then excluded.title
                     else statute_corpus_sections.title end,
        repealed = excluded.repealed,
        toc_order = excluded.toc_order,
        toc_active_date = coalesce(excluded.toc_active_date,
                                   statute_corpus_sections.toc_active_date),
        toc_seen_at = now()`;
    stored += 1;
  }
  return stored;
}

export type LawCoverage = {
  lawId: string;
  /** Non-repealed SECTION rows in the stored official TOC (denominator). */
  tocSections: number;
  repealedSections: number;
  /** Distinct TOC sections with at least one stored snapshot version. */
  ingestedSections: number;
  snapshotVersions: number;
  /** ingested/toc as 0-100, or null when no TOC is stored yet (unknown). */
  coveragePct: number | null;
  lastIngestedAt: string | null;
};

/** Honest per-law coverage; pct is null (not 0) until a TOC is stored. */
export async function snapshotCoverage(sql: Sql): Promise<LawCoverage[]> {
  const rows = await sql<{
    law_id: string; toc_sections: number; repealed_sections: number;
    ingested_sections: number; snapshot_versions: number;
    last_ingested_at: string | null;
  }>`select c.law_id,
      count(distinct c.section) filter (where not c.repealed)::int as toc_sections,
      count(distinct c.section) filter (where c.repealed)::int as repealed_sections,
      count(distinct s.section) filter (where not c.repealed)::int as ingested_sections,
      count(s.id)::int as snapshot_versions,
      max(c.last_ingested_at) as last_ingested_at
    from statute_corpus_sections c
    left join statute_snapshots s
      on s.law_id = c.law_id and s.section = c.section
    group by c.law_id`;
  const byLaw = new Map(rows.map((r) => [r.law_id, r]));
  // Snapshot-only laws (fetched before any TOC was stored) still report
  // their version count with an unknown denominator.
  const snapOnly = await sql<{ law_id: string; n: number }>`
    select law_id, count(*)::int as n from statute_snapshots group by law_id`;
  const snapByLaw = new Map(snapOnly.map((r) => [r.law_id, Number(r.n)]));
  return ["PEN", "CPL", "CVP"].map((lawId) => {
    const r = byLaw.get(lawId);
    const tocSections = Number(r?.toc_sections ?? 0);
    const ingestedSections = Number(r?.ingested_sections ?? 0);
    return {
      lawId,
      tocSections,
      repealedSections: Number(r?.repealed_sections ?? 0),
      ingestedSections,
      snapshotVersions: Math.max(Number(r?.snapshot_versions ?? 0), snapByLaw.get(lawId) ?? 0),
      coveragePct: tocSections > 0
        ? Math.round((ingestedSections / tocSections) * 1000) / 10
        : null,
      lastIngestedAt: r?.last_ingested_at ? String(r.last_ingested_at) : null,
    };
  });
}

export type IngestCandidate = {
  lawId: string;
  section: string;
  title: string;
  /** missing = no snapshot yet; refresh = oldest-seen stored version. */
  reason: "missing" | "refresh";
};

/**
 * Next bounded batch for one law: missing sections first in TOC order
 * (sections that failed within the last day go last so one bad section
 * cannot block the queue), then oldest-seen sections as refresh checks
 * so amendments surface. Repealed sections are never queued.
 */
export async function nextSectionsToIngest(
  sql: Sql, rawLawId: string, limit = INGEST_BATCH_CAP,
): Promise<IngestCandidate[]> {
  const lawId = normalizeLawId(rawLawId);
  if (!lawId || !SNAPSHOT_LAWS.has(lawId)) return [];
  const cap = Math.max(1, Math.min(INGEST_BATCH_CAP, Math.floor(limit) || INGEST_BATCH_CAP));
  const missing = await sql<{ section: string; title: string }>`
    select c.section, c.title from statute_corpus_sections c
    where c.law_id = ${lawId} and not c.repealed
      and not exists (select 1 from statute_snapshots s
                      where s.law_id = c.law_id and s.section = c.section)
    order by (c.last_error is not null
              and c.last_attempt_at > now() - interval '1 day') asc,
             c.toc_order asc, c.section asc
    limit ${cap}`;
  const out: IngestCandidate[] = missing.map((r) => ({
    lawId, section: r.section, title: r.title, reason: "missing" as const,
  }));
  if (out.length < cap) {
    const stale = await sql<{ section: string; title: string }>`
      select c.section, c.title,
        (select max(s.last_seen_at) from statute_snapshots s
         where s.law_id = c.law_id and s.section = c.section) as seen
      from statute_corpus_sections c
      where c.law_id = ${lawId} and not c.repealed
        and exists (select 1 from statute_snapshots s
                    where s.law_id = c.law_id and s.section = c.section)
      order by seen asc nulls first, c.toc_order asc
      limit ${cap - out.length}`;
    for (const r of stale) out.push({ lawId, section: r.section, title: r.title, reason: "refresh" });
  }
  return out;
}

/** Record a batch-ingest attempt outcome for one corpus section. */
export async function markSectionAttempt(
  sql: Sql, rawLawId: string, rawSection: string, error: string | null,
): Promise<void> {
  const lawId = normalizeLawId(rawLawId);
  const section = normalizeSection(rawSection);
  if (!lawId || !section) return;
  if (error) {
    await sql`update statute_corpus_sections
      set last_attempt_at = now(), last_error = ${error.slice(0, 300)}
      where law_id = ${lawId} and section = ${section}`;
  } else {
    await sql`update statute_corpus_sections
      set last_attempt_at = now(), last_ingested_at = now(), last_error = null
      where law_id = ${lawId} and section = ${section}`;
  }
}
