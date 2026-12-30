/**
 * NY Senate Open Legislation statute explorer — pure parsers.
 *
 * Clean-room: official public statute text only (PEN / CPL / CVP first for
 * NY criminal work). This module never talks to the network; the server
 * functions in ../courtlistener.ts fetch with the server-only
 * NYSENATE_API_KEY and hand the JSON here. Without that key the API
 * returns HTTP 401 (verified live Dec 29, 2026 — the old hard-coded
 * `key=DEMO` never worked), so callers must label the feature
 * not-configured instead of faking text. No Lexis/Westlaw content,
 * headnotes, or annotations. Not legal advice.
 */

export type NyLaw = { lawId: string; name: string; short: string };

/** NY criminal-first law catalog. CVP is the CPLR's Open Legislation id. */
export const NY_CRIMINAL_LAWS: NyLaw[] = [
  { lawId: "PEN", name: "Penal Law", short: "Penal" },
  { lawId: "CPL", name: "Criminal Procedure Law", short: "CPL" },
  { lawId: "CVP", name: "Civil Practice Law and Rules (CPLR)", short: "CPLR" },
];

const ALIASES: Record<string, string> = {
  PL: "PEN",
  PENAL: "PEN",
  "PENAL LAW": "PEN",
  CPLR: "CVP",
  "CRIMINAL PROCEDURE LAW": "CPL",
  "CIVIL PRACTICE LAW AND RULES": "CVP",
};

/** Normalize a user-typed law id/alias; null when it is not a plausible id. */
export function normalizeLawId(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, " ");
  if (!cleaned) return null;
  if (ALIASES[cleaned]) return ALIASES[cleaned];
  return /^[A-Z]{3}$/.test(cleaned) ? cleaned : null;
}

/** Sections look like 30.30, 245.20, 125.25, 70.00, A710, -CH40. Reject junk. */
export function normalizeSection(raw: string): string | null {
  const cleaned = raw.trim().replace(/^§\s*/, "").toUpperCase();
  return /^-?[A-Z0-9][A-Z0-9.-]*$/.test(cleaned) && cleaned.length <= 24 ? cleaned : null;
}

export function officialLawUrl(lawId: string, section?: string): string {
  const base = `https://www.nysenate.gov/legislation/laws/${encodeURIComponent(lawId)}`;
  return section ? `${base}/${encodeURIComponent(section)}` : base;
}

/** API text carries literal "\n" sequences; turn them into real newlines. */
export function cleanLawText(text: string): string {
  return text
    .replace(/\\r\\n|\\n|\\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export type TocEntry = {
  locationId: string;
  title: string;
  docType: string;
  docLevelId: string;
  depth: number;
  repealed: boolean;
  activeDate: string | null;
};

type RawDoc = {
  locationId?: string;
  title?: string;
  docType?: string;
  docLevelId?: string;
  activeDate?: string | null;
  repealed?: boolean;
  documents?: { items?: RawDoc[] };
};

export type LawTree = {
  lawId: string;
  name: string;
  /** Date the returned law content was current through, when provided. */
  activeDate: string | null;
  toc: TocEntry[];
  sectionCount: number;
};

/** Flatten the recursive law-tree document structure into a TOC. */
export function parseLawTree(body: unknown, fallbackLawId: string): LawTree | null {
  const result = (body as { result?: Record<string, unknown> })?.result;
  if (!result || typeof result !== "object") return null;
  const info = (result.info ?? {}) as { lawId?: string; name?: string };
  const version = (result.lawVersion ?? {}) as { activeDate?: string };
  const root = result.documents as RawDoc | undefined;
  if (!root) return null;
  const toc: TocEntry[] = [];
  const walk = (doc: RawDoc, depth: number) => {
    if (doc.locationId) {
      toc.push({
        locationId: doc.locationId,
        title: (doc.title ?? "").trim(),
        docType: doc.docType ?? "",
        docLevelId: doc.docLevelId ?? "",
        depth,
        repealed: Boolean(doc.repealed),
        activeDate: doc.activeDate ?? null,
      });
    }
    for (const child of doc.documents?.items ?? []) walk(child, depth + 1);
  };
  walk(root, 0);
  return {
    lawId: info.lawId ?? fallbackLawId,
    name: info.name ?? fallbackLawId,
    activeDate: version.activeDate ?? null,
    toc,
    sectionCount: toc.filter((t) => t.docType === "SECTION").length,
  };
}

export type LawDocument = {
  lawId: string;
  lawName: string;
  locationId: string;
  title: string;
  docType: string;
  activeDate: string | null;
  text: string;
  parents: { locationId: string; title: string; docType: string }[];
  prev: { locationId: string; title: string } | null;
  next: { locationId: string; title: string } | null;
  officialUrl: string;
};

export function parseLawDocument(body: unknown): LawDocument | null {
  const r = (body as { result?: Record<string, unknown> })?.result;
  if (!r || typeof r !== "object" || typeof r.text !== "string") return null;
  const sibling = (v: unknown) => {
    const s = v as { locationId?: string; title?: string } | null;
    return s?.locationId ? { locationId: s.locationId, title: (s.title ?? "").trim() } : null;
  };
  const lawId = String(r.lawId ?? "");
  const locationId = String(r.locationId ?? "");
  return {
    lawId,
    lawName: String(r.lawName ?? lawId),
    locationId,
    title: String(r.title ?? "").trim(),
    docType: String(r.docType ?? ""),
    activeDate: (r.activeDate as string | null) ?? null,
    text: cleanLawText(r.text),
    parents: Array.isArray(r.parents)
      ? r.parents.map((p) => {
          const parent = p as { locationId?: string; title?: string; docType?: string };
          return {
            locationId: parent.locationId ?? "",
            title: (parent.title ?? "").trim(),
            docType: parent.docType ?? "",
          };
        })
      : [],
    prev: sibling(r.prevSibling),
    next: sibling(r.nextSibling),
    officialUrl: officialLawUrl(lawId, locationId),
  };
}

export type LawSearchHit = {
  lawId: string;
  locationId: string;
  title: string;
  docType: string;
  activeDate: string | null;
  snippet: string;
  officialUrl: string;
};

/** Parse /laws/{lawId}/search results (items may nest under result). */
export function parseLawSearch(body: unknown): LawSearchHit[] {
  const result = (body as { result?: unknown })?.result;
  const items = Array.isArray(result)
    ? result
    : ((result as { items?: unknown[] })?.items ?? []);
  const hits: LawSearchHit[] = [];
  for (const item of items) {
    const hit = item as {
      result?: Record<string, unknown>;
      lawId?: string;
      locationId?: string;
      title?: string;
      docType?: string;
      activeDate?: string | null;
      text?: string;
      highlights?: string[];
    };
    const doc = (hit.result ?? hit) as Record<string, unknown>;
    const lawId = String(doc.lawId ?? hit.lawId ?? "");
    const locationId = String(doc.locationId ?? hit.locationId ?? "");
    if (!lawId || !locationId) continue;
    const rawSnippet =
      (Array.isArray(hit.highlights) ? hit.highlights.join(" … ") : "") ||
      String(doc.text ?? "").slice(0, 400);
    hits.push({
      lawId,
      locationId,
      title: String(doc.title ?? "").trim(),
      docType: String(doc.docType ?? ""),
      activeDate: (doc.activeDate as string | null) ?? null,
      snippet: cleanLawText(rawSnippet.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").slice(0, 400),
      officialUrl: officialLawUrl(lawId, locationId),
    });
  }
  return hits;
}

/** Local TOC filter: exact section first, then title term matches. */
export function filterToc(toc: TocEntry[], q: string, limit = 60): TocEntry[] {
  const query = q.trim().toLowerCase();
  if (!query) return toc.slice(0, limit);
  const terms = query.split(/[^a-z0-9.]+/).filter(Boolean);
  return toc
    .map((entry) => {
      const hay = `${entry.locationId} ${entry.docType} ${entry.title}`.toLowerCase();
      let score = 0;
      if (entry.locationId.toLowerCase() === query) score += 100;
      if (entry.docType === "SECTION") score += 2;
      for (const term of terms) if (hay.includes(term)) score += 1;
      return { entry, score };
    })
    .filter((x) => x.score > 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.entry);
}

/** Key presence only, never the value. */
export function nySenateReadiness(env: Record<string, string | undefined>) {
  const hasKey = Boolean(
    env.NYSENATE_API_KEY?.trim() ||
      env.NY_SENATE_API_KEY?.trim() ||
      env.NYS_LEGISLATION_API_KEY?.trim(),
  );
  return {
    hasKey,
    mode: hasKey ? "configured" : "not-configured",
    nextStep: hasKey
      ? "Key configured server-side. Load a PEN/CPL/CVP table of contents to verify."
      : "Register for a free key at https://legislation.nysenate.gov/register, set NYSENATE_API_KEY in Vercel env (server-only, never in chat), redeploy, then load a table of contents. Until then only the verified bank and official nysenate.gov links work — no statute text is invented.",
    registerUrl: "https://legislation.nysenate.gov/register",
  };
}
