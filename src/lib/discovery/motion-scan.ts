/**
 * Deterministic scan of a drafted motion (uploaded PDF/DOCX/TXT text).
 * Extracts citations for treatment/verification, flags unfinished markers,
 * and checks expected motion sections. Honest limits: this does NOT verify
 * a citation is good law — run each extracted citation through the
 * treatment check (treatment.ts) and verify before filing. Not legal advice.
 */
export type MotionCitation = { cite: string; kind: "ny" | "us" | "statute"; index: number };
export type MotionScan = {
  citations: MotionCitation[];
  unfinished: { marker: string; index: number }[];
  sections: { name: string; present: boolean }[];
  warnings: string[];
};
const NY = /\b\d+\s+(?:NY3d|NY2d|NY|AD3d|AD2d|AD|Misc 3d|Misc 2d|Misc)\s+\d+\b/g;
const US = /\b\d+\s+U\.?S\.?\s+\d+\b/g;
const STATUTE = /\b(?:CPL|Penal Law|PL|CPLR|U\.?S\.?C\.?)\s*§?\s*[\d.]+(?:\([\w.]+\))*/g;
const MARKERS = ["TO BE VERIFIED", "TODO", "TBD", "[insert", "XXX", "Lorem"];
const SECTIONS = ["notice of motion", "affirmation", "point", "conclusion", "certificate of service", "proposed order"];
export function scanMotion(text: string): MotionScan {
  const citations: MotionCitation[] = [];
  const collect = (re: RegExp, kind: MotionCitation["kind"]) => {
    for (const m of text.matchAll(re)) citations.push({ cite: m[0], kind, index: m.index ?? 0 });
  };
  collect(NY, "ny"); collect(US, "us"); collect(STATUTE, "statute");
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
