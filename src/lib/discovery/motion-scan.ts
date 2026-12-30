/**
 * Deterministic scan of a drafted motion (uploaded PDF/DOCX/TXT text).
 * Extracts citations for treatment/verification, flags unfinished markers,
 * and checks expected motion sections. Honest limits: this does NOT verify
 * a citation is good law — run each extracted citation through the
 * treatment check (treatment.ts) and verify before filing. Not legal advice.
 */
export type MotionCitation = { cite: string; kind: "ny" | "us" | "federal" | "statute" | "short"; index: number; pin: string | null; form: "full" | "short" | "slip" };
export type MotionScan = {
  citations: MotionCitation[];
  unfinished: { marker: string; index: number }[];
  sections: { name: string; present: boolean }[];
  warnings: string[];
};
// Reporter abbreviations appear both undotted (35 NY3d 123, official NY
// style) and dotted (40 N.Y.2d 210, 220 A.D.3d 456, 78 Misc.3d 789 —
// Bluebook style common in filed briefs). Both must extract; the cite is
// kept as written and downstream norm() strips dots for bank matching.
const NY_REPORTER =
  "(?:N\\.?Y\\.?3d|N\\.?Y\\.?2d|N\\.?Y\\.?|A\\.?D\\.?3d|A\\.?D\\.?2d|A\\.?D\\.?|Misc\\.?\\s?3d|Misc\\.?\\s?2d|Misc\\.?)";
const NY = new RegExp(`\\b\\d+\\s+${NY_REPORTER}\\s+\\d+\\b`, "g");
const US = /\b\d+\s+U\.?S\.?\s+\d+\b/g;
const STATUTE = /\b(?:CPL|Penal Law|PL|CPLR|U\.?S\.?C\.?)\s*§?\s*[\d.]+(?:\s*\([\w.]+\))*/g;
const FEDERAL = /\b\d+\s+(?:F\.4th|F\.3d|F\.2d|F\. Supp\. 3d|F\. Supp\. 2d|F\. Supp\.|S\. Ct\.)\s+\d+\b/g;
const SLIP = /\b\d{4}\s+NY Slip Op\.?\s+\d+\b/g;
const SHORT = /\b(?:Id\.|supra)(?:\s*,?\s+at\s+[\d*]+)?/g;
const SHORT_REPORTER = new RegExp(`\\b\\d+\\s+${NY_REPORTER}\\s+at\\s+\\d[\\d\\-–]*`, "g");
const PIN = /^\s*,?\s*(?:at\s+)?(\d[\d\-–]*)/;
const MARKERS = ["TO BE VERIFIED", "TODO", "TBD", "[insert", "XXX", "Lorem"];
const SECTIONS = ["notice of motion", "affirmation", "point", "conclusion", "certificate of service", "proposed order"];
export function scanMotion(text: string): MotionScan {
  const citations: MotionCitation[] = [];
  const collect = (re: RegExp, kind: MotionCitation["kind"], form: MotionCitation["form"] = "full") => {
    for (const m of text.matchAll(re)) {
      const index = m.index ?? 0;
      const after = text.slice(index + m[0].length, index + m[0].length + 24);
      const shortPin = m[0].match(/\bat\s+(\d[\d\-–]*)/)?.[1] ?? null;
      const pin = kind === "statute" ? null : (kind === "short" || form === "short") ? shortPin : (after.match(PIN)?.[1] ?? null);
      citations.push({ cite: m[0], kind, index, pin, form });
    }
  };
  collect(NY, "ny"); collect(US, "us"); collect(FEDERAL, "federal");
  collect(SLIP, "ny", "slip"); collect(STATUTE, "statute"); collect(SHORT, "short", "short"); collect(SHORT_REPORTER, "ny", "short");
  citations.sort((a, b) => a.index - b.index);
  const unfinished = MARKERS.flatMap((marker) =>
    [...text.matchAll(new RegExp(marker.replace(/[[\]]/g, "\\$&"), "gi"))].map((m) => ({ marker, index: m.index ?? 0 })));
  const lower = text.toLowerCase();
  const sections = SECTIONS.map((name) => ({ name, present: lower.includes(name) }));
  const warnings: string[] = [];
  if (!citations.length) warnings.push("No citations extracted — motion cites no authority or format unrecognized.");
  if (unfinished.length) warnings.push(`${unfinished.length} unfinished marker(s) — do not file until resolved.`);
  for (const s of sections) if (!s.present) warnings.push(`Section not found: ${s.name} (may be separate document).`);
  warnings.push("Citations extracted only — verify each with treatment check before filing; not Shepard's/KeyCite.");
  return { citations, unfinished, sections, warnings };
}
