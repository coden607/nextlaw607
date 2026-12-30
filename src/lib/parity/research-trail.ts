/**
 * Table of authorities + device-local research trails for Brief Check.
 * Trails store only scan metadata (citations, counts, sections) — never the
 * motion text. Not Shepard's/KeyCite; verify every authority officially.
 */
import type { BriefCheck } from "./brief-check.ts";
import type { QuoteVerification } from "./quote-verify.ts";

export type ResearchTrailEntry = {
  id: string;
  savedAt: string;
  label: string;
  summary: BriefCheck["summary"];
  unfinishedCount: number;
  sections: BriefCheck["sections"];
  citations: { cite: string; status: string; pin: string | null; occurrences: number; sourceUrl: string }[];
};

export function buildTableOfAuthorities(result: BriefCheck): string {
  const cases = result.citations.filter((c) => c.kind !== "statute");
  const statutes = result.citations.filter((c) => c.kind === "statute");
  const line = (c: BriefCheck["citations"][number]) =>
    `${c.bankTitle ?? c.cite}${c.pin ? `, at ${c.pin}` : ""} — cited ${c.occurrences}× — ${c.status === "in-verified-bank" ? "in verified bank" : "VERIFY LIVE"} — ${c.sourceUrl}`;
  return [
    "TABLE OF AUTHORITIES (draft — verify every cite in the official source; not Shepard's/KeyCite)",
    "",
    "Cases and other authorities:",
    ...(cases.length ? cases.map(line) : ["(none extracted)"]),
    "",
    "Statutes:",
    ...(statutes.length ? statutes.map(line) : ["(none extracted)"]),
    "",
    `${result.summary.total} unique citations · ${result.summary.inBank} in verified bank · ${result.summary.notInBank} verify live · ${result.unfinishedCount} unfinished markers`,
  ].join("\n");
}

export function buildBriefCheckReport(
  result: BriefCheck,
  label: string,
  quoteVerification: QuoteVerification[] = [],
): string {
  return [
    `# Brief Check report — ${label}`,
    "",
    "Not Shepard's or KeyCite. Bank match proves only presence in NextLaw's verified bank with a source link. Verify every authority in the official source before filing. Not legal advice.",
    "",
    `- Unique citations: ${result.summary.total} (${result.summary.inBank} in bank, ${result.summary.notInBank} verify live)`,
    `- With pin cite: ${result.summary.withPin} · short-form: ${result.summary.shortForm} · adverse-context signals: ${result.summary.adverseSignals}`,
    `- Unfinished markers: ${result.unfinishedCount}`,
    `- Sections: ${result.sections.map((s) => `${s.present ? "present" : "MISSING"} ${s.name}`).join("; ")}`,
    "",
    "## Warnings",
    ...(result.warnings.length ? result.warnings.map((w) => `- ${w}`) : ["- none"]),
    "",
    "## Quote verification",
    "",
    ...(quoteVerification.length
      ? quoteVerification.flatMap((q) => [
          `- ${q.cite}: **${q.status}** — ${q.reason}`,
          `  - Quote: “${q.quote}”`,
          ...(q.matchedPassage ? [`  - Matched passage: “${q.matchedPassage}”`] : []),
          `  - Source: ${q.sourceUrl}`,
          `  - Pin: ${q.pin ?? "none"} — ${q.pinStatus}: ${q.pinReason}`,
          `  - Adverse scan: ${q.adverseStatus} — ${q.adverseReason}`,
          ...q.adverseSignals.map(
            (signal) =>
              `    - ${signal.term} (${signal.label}) in ${signal.sourceTitle}: ${signal.sourceUrl} — “${signal.context}”`,
          ),
        ])
      : ["- Not run. Quote verification has not checked quoted language against fetched source text."]),
    "",
    "## Table of authorities",
    "",
    buildTableOfAuthorities(result),
  ].join("\n");
}

export function makeTrailEntry(result: BriefCheck, label: string, now = new Date()): ResearchTrailEntry {
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    savedAt: now.toISOString(),
    label: label.slice(0, 120) || "Untitled scan",
    summary: result.summary,
    unfinishedCount: result.unfinishedCount,
    sections: result.sections,
    citations: result.citations.map((c) => ({
      cite: c.cite, status: c.status, pin: c.pin, occurrences: c.occurrences, sourceUrl: c.sourceUrl,
    })),
  };
}

export function parseTrails(raw: string | null): ResearchTrailEntry[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    if (!Array.isArray(v)) return [];
    return v.filter(
      (e): e is ResearchTrailEntry =>
        !!e && typeof e === "object" && typeof (e as ResearchTrailEntry).id === "string" &&
        Array.isArray((e as ResearchTrailEntry).citations),
    ).slice(0, 50);
  } catch {
    return [];
  }
}
