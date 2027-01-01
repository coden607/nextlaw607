/**
 * Deterministic scan of a drafted motion (uploaded PDF/DOCX/TXT text).
 * Extracts citations for treatment/verification, flags unfinished markers,
 * and checks expected motion sections. Honest limits: this does NOT verify
 * a citation is good law — run each extracted citation through the
 * treatment check (treatment.ts) and verify before filing. Not legal advice.
 */
export type MotionCitation = { cite: string; kind: "ny" | "us" | "federal" | "statute" | "short" | "other"; index: number; pin: string | null; form: "full" | "short" | "slip" };
export type MotionScan = {
  citations: MotionCitation[];
  unfinished: { marker: string; index: number }[];
  sections: { name: string; present: boolean }[];
  warnings: string[];
};
// Reporter abbreviations appear undotted (35 NY3d 123, official NY
// style), dotted (40 N.Y.2d 210, 220 A.D.3d 456, 78 Misc.3d 789 —
// Bluebook style common in filed briefs), and letter-spaced from OCR /
// voice dictation (41 N Y 3d 200, 220 A D 3d 456 — audit 2027-01-01:
// the spaced Bay cite extracted nothing). Parallel regional cites
// (123 NE3d 456, 140 NYS3d 789) are extracted as their own citations and
// must never be mistaken for a pin cite. All styles must extract; the
// cite is kept as written and downstream norm() strips dots/spaces.
const NY_REPORTER =
  "(?:N\\.?\\s?Y\\.?\\s?S\\.?\\s?3d|N\\.?\\s?Y\\.?\\s?S\\.?\\s?2d|N\\.?\\s?Y\\.?\\s?S\\.?|N\\.?\\s?E\\.?\\s?3d|N\\.?\\s?E\\.?\\s?2d|N\\.?\\s?E\\.?|N\\.?\\s?Y\\.?\\s?3d|N\\.?\\s?Y\\.?\\s?2d|N\\.?\\s?Y\\.?|A\\.?\\s?D\\.?\\s?3d|A\\.?\\s?D\\.?\\s?2d|A\\.?\\s?D\\.?|Misc\\.?\\s?3d|Misc\\.?\\s?2d|Misc\\.?)";
const NY = new RegExp(`\\b\\d+\\s+${NY_REPORTER}\\s+\\d+(?:\\s*\\([UA]\\))?(?!\\d)`, "g");
const US = /\b\d+\s+U\.?\s?S\.?\s+\d+\b/g;
// Written law beyond CPL/Penal/CPLR: the laws NY criminal briefs actually
// cite (VTL for DWI, Executive/Correction Law, Family Court Act, NYCRR
// court rules, federal rules, constitutions, U.S. Code with title number).
const SECTION = "\\d+(?:\\.\\d+)*(?:-[a-z])?";
const SUBDIV = "(?:\\s*(?:\\([\\w.]+\\)|\\[[\\w.]+\\]))*";
const STATUTE = new RegExp(
  `\\b(?:CPLR|CPL|Penal Law|PL|Vehicle and Traffic Law|VTL|Executive Law|Correction Law|Family Court Act|General Business Law|General Obligations Law|Civil Rights Law|Domestic Relations Law|Education Law|Labor Law|Real Property Law|Social Services Law|Public Health Law)\\s*§?\\s*${SECTION}${SUBDIV}`,
  "g",
);
const USC = new RegExp(`\\b\\d+\\s+U\\.?S\\.?C\\.?\\s*§?\\s*${SECTION}${SUBDIV}`, "g");
const NYCRR = new RegExp(`\\b\\d+\\s+NYCRR\\s+${SECTION}${SUBDIV}`, "g");
const FED_RULES = new RegExp(
  `\\bFed\\.?\\s+R\\.?\\s+(?:Crim|Civ|Evid|App)\\.?\\s+P\\.?\\s+${SECTION}${SUBDIV}`,
  "g",
);
const CONSTITUTION =
  /\b(?:N\.?Y\.?\s+Const\.?,?\s+art\.?\s+[IVX]+,?\s*§\s*\d+|U\.?S\.?\s+Const\.?,?\s+amend\.?\s+[IVX]+(?:,?\s*§\s*\d+)?)/g;
const FEDERAL =
  /\b\d+\s+(?:F\.?4th|F\.?3d|F\.?2d|F\.?\s?Supp\.?\s?3d|F\.?\s?Supp\.?\s?2d|F\.?\s?Supp\.?|S\.?\s?Ct\.?|L\.?\s?Ed\.?\s?2d|L\.?\s?Ed\.?)\s+\d+\b/g;
const SLIP = /\b\d{4}\s+NY Slip Op\.?\s+\d+(?:\s*\([UA]\))?/g;
// WL cites appear in briefs for unreported decisions; the court is not in
// the cite itself, so kind is honestly "other", never guessed NY/federal.
const WL = /\b\d{4}\s+WL\s+\d+\b/g;
const LEXIS = /\b\d{4}\s+(?:NY(?:\s+(?:Misc|App Div))?|U\.S\.(?:\s+Dist)?)\s+LEXIS\s+\d+\b/g;
const SHORT = /\b(?:Id\.|id\.(?=\s+at\s)|supra(?:\s+note\s+\d+)?)(?:\s*,?\s+at\s+[\d*][\d\-–]*)?/g;
const SHORT_REPORTER = new RegExp(`\\b\\d+\\s+${NY_REPORTER}\\s+at\\s+\\d[\\d\\-–]*`, "g");
const PIN = /^\s*,?\s*(?:at\s+)?(\*?\d[\d\-–]*)/;
// A number right after a cite is a pin only if it is not the volume of a
// parallel cite ("35 NY3d 123, 123 NE3d 456" — 123 is a volume, not a pin).
const PARALLEL_AFTER_PIN = new RegExp(
  `^\\s+(?:${NY_REPORTER}|U\\.?S\\.?|F\\.?4th|F\\.?3d|F\\.?2d|S\\.?\\s?Ct\\.?|L\\.?\\s?Ed\\.?|WL)\\b`,
);
const MARKERS = ["TO BE VERIFIED", "TODO", "TBD", "[insert", "XXX", "Lorem"];
const SECTIONS = ["notice of motion", "affirmation", "point", "conclusion", "certificate of service", "proposed order"];
export function scanMotion(text: string): MotionScan {
  const citations: MotionCitation[] = [];
  const collect = (re: RegExp, kind: MotionCitation["kind"], form: MotionCitation["form"] = "full") => {
    for (const m of text.matchAll(re)) {
      const index = m.index ?? 0;
      const after = text.slice(index + m[0].length, index + m[0].length + 32);
      const shortPin = m[0].match(/\bat\s+(\*?\d[\d\-–]*)/)?.[1] ?? null;
      let pin: string | null = null;
      if (kind !== "statute") {
        if (kind === "short" || form === "short") pin = shortPin;
        else {
          const pm = after.match(PIN);
          if (pm && !PARALLEL_AFTER_PIN.test(after.slice(pm[0].length))) pin = pm[1];
        }
      }
      citations.push({ cite: m[0].trim(), kind, index, pin, form });
    }
  };
  collect(NY, "ny"); collect(US, "us"); collect(FEDERAL, "federal");
  collect(SLIP, "ny", "slip"); collect(WL, "other", "slip"); collect(LEXIS, "other", "slip");
  collect(USC, "statute"); collect(NYCRR, "statute"); collect(FED_RULES, "statute");
  collect(CONSTITUTION, "statute"); collect(STATUTE, "statute");
  collect(SHORT, "short", "short"); collect(SHORT_REPORTER, "ny", "short");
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
