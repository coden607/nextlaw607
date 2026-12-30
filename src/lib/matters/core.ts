/**
 * Server matters / research trails / saved authorities core.
 *
 * Pure validation + ownership-scoped SQL against the shared Sql surface, so
 * tests can drive it with PGLite and production uses Neon. Every query is
 * scoped by the verified userId passed in by the RPC layer (authMiddleware);
 * a client-sent user id is never accepted. Trails are metadata-only: any
 * motion/brief text field is rejected outright.
 */
import type { Sql } from "../db.ts";

export const MATTER_CAP = 100;
export const TRAIL_CAP = 200;
export const AUTHORITY_CAP = 500;

export type ServerMatter = {
  id: string;
  caption: string;
  practice: string;
  county: string;
  status: string;
  facts: string;
  objectives: string;
  parties: { role: string; name: string; entity?: string }[];
  createdAt: string;
  updatedAt: string;
};

export type ServerTrail = {
  id: string;
  matterId: string | null;
  label: string;
  summary: { total: number; inBank: number; notInBank: number; adverseSignals: number; withPin: number; shortForm: number; quoteClaims: number };
  unfinishedCount: number;
  sections: { name: string; present: boolean }[];
  citations: { cite: string; status: string; pin: string | null; occurrences: number; sourceUrl: string }[];
  createdAt: string;
};

export type SavedAuthority = {
  id: string;
  matterId: string | null;
  cite: string;
  pin: string | null;
  sourceUrl: string;
  note: string;
  createdAt: string;
};

const PRACTICES = new Set(["contracts", "family", "criminal", "civil", "real-property", "employment"]);
const STATUSES = new Set(["intake", "research", "draft", "critique", "ready"]);

function str(v: unknown, cap: number, field: string): string {
  if (typeof v !== "string") throw new Error(`${field} must be text.`);
  return v.trim().slice(0, cap);
}

export function validateMatterInput(input: Record<string, unknown>) {
  const caption = str(input.caption ?? "", 200, "caption");
  if (!caption) throw new Error("Give the matter a caption.");
  const practice = str(input.practice ?? "criminal", 40, "practice");
  if (!PRACTICES.has(practice)) throw new Error("Unknown practice area.");
  const status = str(input.status ?? "intake", 40, "status");
  if (!STATUSES.has(status)) throw new Error("Unknown matter status.");
  const partiesRaw = Array.isArray(input.parties) ? input.parties : [];
  if (partiesRaw.length > 20) throw new Error("At most 20 parties per matter.");
  const parties = partiesRaw.map((p) => {
    const o = (p ?? {}) as Record<string, unknown>;
    return {
      role: str(o.role ?? "", 120, "party role"),
      name: str(o.name ?? "", 120, "party name"),
      ...(o.entity ? { entity: str(o.entity, 120, "party entity") } : {}),
    };
  }).filter((p) => p.name);
  return {
    caption,
    practice,
    status,
    county: str(input.county ?? "", 80, "county"),
    facts: str(input.facts ?? "", 20000, "facts"),
    objectives: str(input.objectives ?? "", 5000, "objectives"),
    parties,
  };
}

export function validateTrailInput(input: Record<string, unknown>) {
  // Metadata-only rule: motion/brief text must never reach the server trail.
  for (const banned of ["text", "body", "content", "motionText"]) {
    if (banned in input) throw new Error("Research trails store scan metadata only — no motion text.");
  }
  const label = str(input.label ?? "", 120, "label") || "Untitled scan";
  const rawSummary = (input.summary ?? {}) as Record<string, unknown>;
  if (typeof rawSummary !== "object" || Array.isArray(rawSummary)) throw new Error("summary must be an object.");
  const num = (v: unknown) => Math.max(0, Math.min(100000, Number(v) || 0));
  const summary = {
    total: num(rawSummary.total), inBank: num(rawSummary.inBank),
    notInBank: num(rawSummary.notInBank), adverseSignals: num(rawSummary.adverseSignals),
    withPin: num(rawSummary.withPin), shortForm: num(rawSummary.shortForm),
    quoteClaims: num(rawSummary.quoteClaims),
  };
  const sections = (Array.isArray(input.sections) ? input.sections : []).map((sec) => {
    const o = (sec ?? {}) as Record<string, unknown>;
    return { name: str(o.name ?? "", 80, "section name"), present: Boolean(o.present) };
  });
  if (sections.length > 50) throw new Error("At most 50 sections per trail.");
  if (JSON.stringify(summary).length + JSON.stringify(sections).length > 20000) {
    throw new Error("Trail metadata too large.");
  }
  const citationsRaw = Array.isArray(input.citations) ? input.citations : [];
  if (citationsRaw.length > 200) throw new Error("At most 200 citations per trail.");
  const citations = citationsRaw.map((c) => {
    const o = (c ?? {}) as Record<string, unknown>;
    return {
      cite: str(o.cite ?? "", 300, "cite"),
      status: str(o.status ?? "", 60, "status"),
      pin: o.pin == null ? null : str(o.pin, 60, "pin"),
      occurrences: Math.max(0, Math.min(10000, Number(o.occurrences) || 0)),
      sourceUrl: validateUrl(o.sourceUrl ?? ""),
    };
  }).filter((c) => c.cite);
  const unfinishedCount = Math.max(0, Math.min(10000, Number(input.unfinishedCount) || 0));
  return { label, summary, sections, citations, unfinishedCount };
}

export function validateUrl(v: unknown): string {
  const url = str(v ?? "", 500, "sourceUrl");
  if (!url) return "";
  let parsed: URL;
  try { parsed = new URL(url); } catch { throw new Error("sourceUrl must be a valid URL."); }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("sourceUrl must be http(s).");
  }
  return url;
}

export function validateAuthorityInput(input: Record<string, unknown>) {
  const cite = str(input.cite ?? "", 300, "cite");
  if (!cite) throw new Error("Give the authority a citation.");
  return {
    cite,
    pin: input.pin == null || input.pin === "" ? null : str(input.pin, 60, "pin"),
    sourceUrl: validateUrl(input.sourceUrl ?? ""),
    note: str(input.note ?? "", 2000, "note"),
  };
}

async function assertUnderCap(sql: Sql, table: string, userId: string, cap: number, label: string) {
  const rows = await sql.query<{ n: number }>(
    `select count(*)::int as n from ${table} where user_id = $1`, [userId],
  );
  if (Number(rows[0]?.n ?? 0) >= cap) throw new Error(`Limit reached: at most ${cap} ${label} per account.`);
}

async function requireOwnedMatter(sql: Sql, userId: string, matterId: string | null | undefined) {
  if (!matterId) return null;
  const rows = await sql`select id from matters where id = ${matterId} and user_id = ${userId}`;
  if (!rows.length) throw new Error("Matter not found.");
  return matterId;
}

type MatterRow = {
  id: string; caption: string; practice: string; county: string; status: string;
  facts: string; objectives: string; parties: ServerMatter["parties"];
  created_at: string; updated_at: string;
};
const toMatter = (r: MatterRow): ServerMatter => ({
  id: r.id, caption: r.caption, practice: r.practice, county: r.county,
  status: r.status, facts: r.facts, objectives: r.objectives,
  parties: Array.isArray(r.parties) ? r.parties : [],
  createdAt: String(r.created_at), updatedAt: String(r.updated_at),
});

export async function listMatters(sql: Sql, userId: string): Promise<ServerMatter[]> {
  const rows = await sql<MatterRow>`select * from matters where user_id = ${userId} order by updated_at desc`;
  return rows.map(toMatter);
}

export async function createMatter(sql: Sql, userId: string, id: string, input: Record<string, unknown>) {
  const v = validateMatterInput(input);
  await assertUnderCap(sql, "matters", userId, MATTER_CAP, "matters");
  const rows = await sql<MatterRow>`insert into matters
    (id, user_id, caption, practice, county, status, facts, objectives, parties)
    values (${id}, ${userId}, ${v.caption}, ${v.practice}, ${v.county}, ${v.status},
      ${v.facts}, ${v.objectives}, ${JSON.stringify(v.parties)}::jsonb)
    returning *`;
  return toMatter(rows[0]);
}

export async function updateMatter(sql: Sql, userId: string, id: string, input: Record<string, unknown>) {
  const v = validateMatterInput(input);
  const rows = await sql<MatterRow>`update matters set caption = ${v.caption},
      practice = ${v.practice}, county = ${v.county}, status = ${v.status},
      facts = ${v.facts}, objectives = ${v.objectives},
      parties = ${JSON.stringify(v.parties)}::jsonb, updated_at = now()
    where id = ${id} and user_id = ${userId} returning *`;
  if (!rows.length) throw new Error("Matter not found.");
  return toMatter(rows[0]);
}

export async function deleteMatter(sql: Sql, userId: string, id: string) {
  const rows = await sql`delete from matters where id = ${id} and user_id = ${userId} returning id`;
  if (!rows.length) throw new Error("Matter not found.");
  return { id };
}

type TrailRow = {
  id: string; matter_id: string | null; label: string;
  summary: ServerTrail["summary"]; unfinished_count: number;
  sections: ServerTrail["sections"]; citations: ServerTrail["citations"]; created_at: string;
};
const toTrail = (r: TrailRow): ServerTrail => ({
  id: r.id, matterId: r.matter_id, label: r.label,
  summary: r.summary ?? { total: 0, inBank: 0, notInBank: 0, adverseSignals: 0, withPin: 0, shortForm: 0, quoteClaims: 0 }, unfinishedCount: Number(r.unfinished_count),
  sections: Array.isArray(r.sections) ? r.sections : [],
  citations: Array.isArray(r.citations) ? r.citations : [],
  createdAt: String(r.created_at),
});

export async function listTrails(sql: Sql, userId: string): Promise<ServerTrail[]> {
  const rows = await sql<TrailRow>`select * from research_trails
    where user_id = ${userId} order by created_at desc limit ${TRAIL_CAP}`;
  return rows.map(toTrail);
}

export async function createTrail(
  sql: Sql, userId: string, id: string,
  input: Record<string, unknown> & { matterId?: string | null },
) {
  const v = validateTrailInput(input);
  const matterId = await requireOwnedMatter(sql, userId, input.matterId);
  await assertUnderCap(sql, "research_trails", userId, TRAIL_CAP, "research trails");
  const rows = await sql<TrailRow>`insert into research_trails
    (id, user_id, matter_id, label, summary, unfinished_count, sections, citations)
    values (${id}, ${userId}, ${matterId}, ${v.label},
      ${JSON.stringify(v.summary)}::jsonb, ${v.unfinishedCount},
      ${JSON.stringify(v.sections)}::jsonb, ${JSON.stringify(v.citations)}::jsonb)
    returning *`;
  return toTrail(rows[0]);
}

export async function deleteTrail(sql: Sql, userId: string, id: string) {
  const rows = await sql`delete from research_trails where id = ${id} and user_id = ${userId} returning id`;
  if (!rows.length) throw new Error("Research trail not found.");
  return { id };
}

type AuthorityRow = {
  id: string; matter_id: string | null; cite: string; pin: string | null;
  source_url: string; note: string; created_at: string;
};
const toAuthority = (r: AuthorityRow): SavedAuthority => ({
  id: r.id, matterId: r.matter_id, cite: r.cite, pin: r.pin,
  sourceUrl: r.source_url, note: r.note, createdAt: String(r.created_at),
});

export async function listAuthorities(sql: Sql, userId: string): Promise<SavedAuthority[]> {
  const rows = await sql<AuthorityRow>`select * from saved_authorities
    where user_id = ${userId} order by created_at desc limit ${AUTHORITY_CAP}`;
  return rows.map(toAuthority);
}

export async function createAuthority(
  sql: Sql, userId: string, id: string,
  input: Record<string, unknown> & { matterId?: string | null },
) {
  const v = validateAuthorityInput(input);
  const matterId = await requireOwnedMatter(sql, userId, input.matterId);
  await assertUnderCap(sql, "saved_authorities", userId, AUTHORITY_CAP, "saved authorities");
  const rows = await sql<AuthorityRow>`insert into saved_authorities
    (id, user_id, matter_id, cite, pin, source_url, note)
    values (${id}, ${userId}, ${matterId}, ${v.cite}, ${v.pin}, ${v.sourceUrl}, ${v.note})
    returning *`;
  return toAuthority(rows[0]);
}

export async function deleteAuthority(sql: Sql, userId: string, id: string) {
  const rows = await sql`delete from saved_authorities where id = ${id} and user_id = ${userId} returning id`;
  if (!rows.length) throw new Error("Saved authority not found.");
  return { id };
}

export async function exportAccountData(sql: Sql, userId: string) {
  const { listSavedSearches } = await import("../parity/saved-searches.ts");
  const [matters, trails, authorities, savedSearches] = await Promise.all([
    listMatters(sql, userId), listTrails(sql, userId), listAuthorities(sql, userId),
    listSavedSearches(sql, userId),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    note: "NextLaw607 account export. Research trails are scan metadata only; no motion text is stored.",
    matters, researchTrails: trails, savedAuthorities: authorities, savedSearches,
  };
}

/** Account-deletion cascade (called from Better Auth beforeDelete). */
export async function deleteAllUserData(sql: Sql, userId: string) {
  await sql`delete from saved_authorities where user_id = ${userId}`;
  await sql`delete from research_trails where user_id = ${userId}`;
  await sql`delete from matters where user_id = ${userId}`;
  await sql`delete from discovery_sets where user_id = ${userId}`;
  // Last: newest table, so a pre-migration DB still cascades the rest
  // before any undefined-table error reaches the auth beforeDelete hook.
  await sql`delete from saved_searches where user_id = ${userId}`;
}
