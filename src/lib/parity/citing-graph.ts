/**
 * Persisted CourtListener citing graph — core logic.
 *
 * Edges (cited cluster -> citing cluster) are captured ONLY by the server
 * checkTreatment path after a successful CourtListener `cites:(id)` search
 * (see ../discovery/caselaw-rpc.ts). There is deliberately no client-callable
 * write function: nobody can inject fake citing cases or treatment flags.
 *
 * Honest labels: signal/confidence come from the snippet heuristic in
 * ../discovery/treatment.ts over the CourtListener excerpt. This is NOT
 * Shepard's/KeyCite — no licensed citator data, headnotes, or annotations.
 * An empty stored graph means "not checked yet", never "no citing cases";
 * a stored graph is only as fresh as its last_seen_at and only covers the
 * citing cases CourtListener returned in past checks (page-capped).
 * Clean-room public sources only.
 */
import type { Sql } from "../db.ts";
import {
  goodLawStatus,
  type TreatmentConfidence,
  type TreatmentSignal,
} from "../discovery/treatment.ts";
import { classifyCourt, parseDepartment, type Department } from "./opinion-search.ts";

/** Hard global bound so the shared graph cannot grow without limit. */
export const CITING_GRAPH_GLOBAL_CAP = 50_000;
/** One check stores at most this many edges (CourtListener page cap is 20). */
export const CITING_GRAPH_BATCH_CAP = 20;

export const CITING_GRAPH_LABEL =
  "Stored citing graph from past CourtListener checks — snippet-heuristic treatment, not Shepard's/KeyCite; empty means not checked yet, not no citing cases";

const SIGNALS = new Set<string>([
  "followed", "distinguished", "criticized", "overruled", "reversed",
  "affirmed", "modified", "vacated", "cited", "unknown",
]);
const CONFIDENCES = new Set<string>(["high", "medium", "low"]);

export type CitingEdgeInput = {
  citingClusterId: number | null;
  caseName: string;
  citations: string[];
  court: string;
  courtId: string | null;
  dateFiled: string | null;
  url: string;
  snippet: string;
  signal: string;
  confidence: string;
  matchedPhrase: string | null;
};

export type CitingEdge = {
  id: string;
  citedClusterId: number;
  citingClusterId: number;
  caseName: string;
  citations: string[];
  court: string;
  courtId: string | null;
  dateFiled: string | null;
  url: string;
  snippet: string;
  signal: TreatmentSignal;
  confidence: TreatmentConfidence;
  matchedPhrase: string | null;
  /** Appellate Division department from metadata only; null = not in metadata. */
  department: Department | null;
  levelLabel: string;
  firstSeenAt: string;
  lastSeenAt: string;
};

function validClusterId(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v > 0;
}

/**
 * Validate one server-fetched citing hit for storage. Returns null (skip)
 * for missing/self cluster ids or non-CourtListener URLs — stored edges
 * must point at the public source they came from.
 */
export function validateCitingEdge(citedClusterId: number, input: CitingEdgeInput) {
  if (!validClusterId(citedClusterId) || !validClusterId(input.citingClusterId)) return null;
  if (input.citingClusterId === citedClusterId) return null;
  if (!/^https:\/\/www\.courtlistener\.com\//.test(input.url ?? "")) return null;
  const dateFiled =
    input.dateFiled && /^\d{4}-\d{2}-\d{2}$/.test(input.dateFiled) ? input.dateFiled : null;
  return {
    citedClusterId,
    citingClusterId: input.citingClusterId,
    caseName: (input.caseName ?? "").trim().slice(0, 300) || "Untitled opinion",
    citations: (input.citations ?? []).map((c) => String(c).slice(0, 120)).slice(0, 8),
    court: (input.court ?? "").trim().slice(0, 200),
    courtId: input.courtId?.trim().slice(0, 60) || null,
    dateFiled,
    url: input.url.slice(0, 500),
    snippet: (input.snippet ?? "").trim().slice(0, 600),
    signal: (SIGNALS.has(input.signal) ? input.signal : "unknown") as TreatmentSignal,
    confidence: (CONFIDENCES.has(input.confidence)
      ? input.confidence
      : "low") as TreatmentConfidence,
    matchedPhrase: input.matchedPhrase?.trim().slice(0, 120) || null,
  };
}

type Row = {
  id: string; cited_cluster_id: number | string; citing_cluster_id: number | string;
  case_name: string; citations_json: string; court: string; court_id: string | null;
  date_filed: string | null; url: string; snippet: string; signal: string;
  confidence: string; matched_phrase: string | null;
  first_seen_at: string; last_seen_at: string; inserted?: boolean;
};

function toEdge(r: Row): CitingEdge {
  let citations: string[] = [];
  try {
    const parsed: unknown = JSON.parse(r.citations_json);
    if (Array.isArray(parsed)) citations = parsed.map(String);
  } catch { citations = []; }
  const { level, levelLabel } = classifyCourt(r.court_id, r.court);
  return {
    id: r.id,
    citedClusterId: Number(r.cited_cluster_id),
    citingClusterId: Number(r.citing_cluster_id),
    caseName: r.case_name, citations, court: r.court, courtId: r.court_id,
    dateFiled: r.date_filed, url: r.url, snippet: r.snippet,
    signal: r.signal as TreatmentSignal,
    confidence: r.confidence as TreatmentConfidence,
    matchedPhrase: r.matched_phrase,
    department: level === "ny-appellate-division"
      ? parseDepartment({ courtId: r.court_id, court: r.court, citations })
      : null,
    levelLabel,
    firstSeenAt: String(r.first_seen_at), lastSeenAt: String(r.last_seen_at),
  };
}

/**
 * Record the citing edges from one server CourtListener check. Dedupes
 * within the batch and against stored rows (refreshing last_seen_at).
 * Returns how many edges were stored and how many were newly created.
 */
export async function recordCitingEdges(
  sql: Sql, citedClusterId: number, inputs: readonly CitingEdgeInput[],
  makeId: () => string,
): Promise<{ stored: number; created: number }> {
  const seen = new Set<number>();
  const valid = [];
  for (const input of inputs.slice(0, CITING_GRAPH_BATCH_CAP)) {
    const v = validateCitingEdge(citedClusterId, input);
    if (!v || seen.has(v.citingClusterId)) continue;
    seen.add(v.citingClusterId);
    valid.push(v);
  }
  if (!valid.length) return { stored: 0, created: 0 };
  const count = await sql<{ n: number }>`select count(*)::int as n from citing_edges`;
  const atCap = Number(count[0]?.n ?? 0) >= CITING_GRAPH_GLOBAL_CAP;
  let stored = 0;
  let created = 0;
  for (const v of valid) {
    if (atCap) {
      // At the global cap, only refresh edges that already exist.
      const existing = await sql`select id from citing_edges
        where cited_cluster_id = ${v.citedClusterId}
          and citing_cluster_id = ${v.citingClusterId}`;
      if (!existing.length) continue;
    }
    const rows = await sql<Row>`insert into citing_edges
        (id, cited_cluster_id, citing_cluster_id, case_name, citations_json,
         court, court_id, date_filed, url, snippet, signal, confidence, matched_phrase)
      values (${makeId()}, ${v.citedClusterId}, ${v.citingClusterId}, ${v.caseName},
        ${JSON.stringify(v.citations)}, ${v.court}, ${v.courtId}, ${v.dateFiled},
        ${v.url}, ${v.snippet}, ${v.signal}, ${v.confidence}, ${v.matchedPhrase})
      on conflict (cited_cluster_id, citing_cluster_id) do update set
        last_seen_at = now(), case_name = excluded.case_name,
        citations_json = excluded.citations_json, court = excluded.court,
        court_id = excluded.court_id, date_filed = excluded.date_filed,
        url = excluded.url, snippet = excluded.snippet,
        signal = excluded.signal, confidence = excluded.confidence,
        matched_phrase = excluded.matched_phrase
      returning *, (xmax = 0) as inserted`;
    stored += 1;
    if (rows[0]?.inserted) created += 1;
  }
  return { stored, created };
}

export type CitingGraphDepth2 = {
  label: string;
  /** Stored edges citing the depth-1 citing cases (capped list). */
  total: number;
  counts: Partial<Record<TreatmentSignal, number>>;
  /** Depth-1 citing cases that themselves have stored citing edges. */
  parentsChecked: number;
  parentsTotal: number;
  truncated: boolean;
  edges: CitingEdge[];
};

export const CITING_GRAPH_DEPTH2_LABEL =
  "Depth-2 stored citing graph (cases citing the citing cases) from past CourtListener checks only — a citing case with no depth-2 edges has simply not been checked itself, which is not proof it is good law; snippet-heuristic treatment, not Shepard's/KeyCite";

export type CitingGraphSummary = {
  citedClusterId: number;
  label: string;
  total: number;
  counts: Partial<Record<TreatmentSignal, number>>;
  /** Signal of the most recently filed citing case, else "unknown". */
  latestSignal: TreatmentSignal;
  status: "good" | "caution" | "negative" | "unknown";
  statusLabel: string;
  redFlags: string[];
  /** Freshest last_seen_at across stored edges; null when graph is empty. */
  lastCheckedAt: string | null;
  edges: CitingEdge[];
  depth2: CitingGraphDepth2;
};

/** Stored citing graph for one cluster, newest citing case first. */
export async function getCitingGraph(
  sql: Sql, citedClusterId: number, limit = 50,
): Promise<CitingGraphSummary> {
  const empty: CitingGraphSummary = {
    citedClusterId, label: CITING_GRAPH_LABEL, total: 0, counts: {},
    latestSignal: "unknown", status: "unknown",
    statusLabel: "No stored citing graph yet — this cluster has not been checked, which is not proof of good law or of no citing cases.",
    redFlags: [], lastCheckedAt: null, edges: [],
    depth2: { label: CITING_GRAPH_DEPTH2_LABEL, total: 0, counts: {},
      parentsChecked: 0, parentsTotal: 0, truncated: false, edges: [] },
  };
  if (!validClusterId(citedClusterId)) return empty;
  const rows = await sql<Row>`select * from citing_edges
    where cited_cluster_id = ${citedClusterId}
    order by date_filed desc nulls last, last_seen_at desc
    limit ${Math.max(1, Math.min(50, limit))}`;
  if (!rows.length) return empty;
  const edges = rows.map(toEdge);
  const counts: Partial<Record<TreatmentSignal, number>> = {};
  for (const e of edges) counts[e.signal] = (counts[e.signal] ?? 0) + 1;
  const rollup = goodLawStatus(edges);
  // Depth-2: stored edges whose cited cluster is one of the depth-1 citing
  // cases. Read-only over past checks; no new CourtListener call. Root and
  // depth-1 clusters are excluded so cycles/back-edges cannot inflate it.
  const parentIds = [...new Set(edges.map((e) => e.citingClusterId))];
  const exclude = new Set([citedClusterId, ...parentIds]);
  const depth2Edges: CitingEdge[] = [];
  let parentsChecked = 0;
  for (const parentId of parentIds.slice(0, 20)) {
    const childRows = await sql<Row>`select * from citing_edges
      where cited_cluster_id = ${parentId}
      order by date_filed desc nulls last, last_seen_at desc limit 25`;
    const childEdges = childRows.map(toEdge).filter((e) => !exclude.has(e.citingClusterId));
    if (childEdges.length) parentsChecked += 1;
    depth2Edges.push(...childEdges);
  }
  depth2Edges.sort((a, b) => (b.dateFiled ?? "").localeCompare(a.dateFiled ?? ""));
  const depth2Counts: Partial<Record<TreatmentSignal, number>> = {};
  for (const e of depth2Edges) depth2Counts[e.signal] = (depth2Counts[e.signal] ?? 0) + 1;
  return {
    citedClusterId, label: CITING_GRAPH_LABEL, total: edges.length, counts,
    latestSignal: edges[0].signal,
    status: rollup.status, statusLabel: rollup.label, redFlags: rollup.redFlags,
    lastCheckedAt: edges.map((e) => e.lastSeenAt).sort().at(-1) ?? null,
    edges,
    depth2: {
      label: CITING_GRAPH_DEPTH2_LABEL,
      total: depth2Edges.length, counts: depth2Counts,
      parentsChecked, parentsTotal: parentIds.length,
      truncated: parentIds.length > 20 || depth2Edges.length > 25,
      edges: depth2Edges.slice(0, 25),
    },
  };
}
