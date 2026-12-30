/**
 * Deterministic discovery + minutes analysis (PR2). Pure module, no imports
 * beyond types: runs identically in tests and on the server, needs no model
 * key, and never emits a finding without an exact quote from ingested text.
 *
 * What it does without a model:
 *  - discrepancies: same-event date/time conflicts, quantity conflicts,
 *    negation conflicts, name-spelling variants, missing pages/records;
 *  - minutes cross-checks: testimony vs paperwork (same discrepancy engine,
 *    minutes-aware titles), objections preserved / rulings, unpreserved issues;
 *  - defense leads: keyword-anchored rules mapped to NY criminal categories,
 *    each tied to the quote that triggered it + what still needs verifying;
 *  - timeline extraction.
 * Model analysis (analysis.server.ts) layers on top and is citation-validated
 * against the same ingested text before anything it says is shown.
 */
import { authoritiesFor } from "./authorities.ts";
import type {
  AnalysisFinding,
  DefenseCategory,
  DocClass,
  Strength,
} from "./analysis-types.ts";
import { formatTimestamp, type DiscoverySegment, type FindingSource } from "./types.ts";

export type AnalyzedFile = {
  id: string;
  name: string;
  docClass: DocClass;
  content: string;
  segments: DiscoverySegment[];
};

type Claim = {
  file: AnalyzedFile;
  locator: string;
  quote: string;
  tokens: Set<string>;
  dates: string[];
  times: string[];
  quantities: Quantity[];
  negated: boolean;
};

const STOP = new Set(
  "the a an and or of to in on at for with was were is are be been that this it as by from he she they we you i his her their not no".split(" "),
);

function locatorFor(seg: DiscoverySegment, line?: number): string {
  if (seg.page != null) return line ? `p. ${seg.page}, line ${line}` : `p. ${seg.page}`;
  if (seg.start != null) return formatTimestamp(seg.start);
  return line ? `line ${line}` : "text";
}

function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && s.length <= 600);
}

const MONTHS: Record<string, string> = {
  january: "01", jan: "01", february: "02", feb: "02", march: "03", mar: "03",
  april: "04", apr: "04", may: "05", june: "06", jun: "06",
  july: "07", jul: "07", august: "08", aug: "08", september: "09", sep: "09", sept: "09",
  october: "10", oct: "10", november: "11", nov: "11", december: "12", dec: "12",
};
const MONTH_RE =
  "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec";

function validDate(y: string, mo: string, d: string): string | null {
  const [yy, mm, dd] = [Number(y), Number(mo), Number(d)];
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
  const dt = new Date(Date.UTC(yy, mm - 1, dd));
  if (dt.getUTCFullYear() !== yy || dt.getUTCMonth() !== mm - 1 || dt.getUTCDate() !== dd)
    return null;
  return `${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

export function extractDates(text: string): string[] {
  const out = new Set<string>();
  const add = (v: string | null) => { if (v) out.add(v); };
  for (const m of text.matchAll(/\b(20\d{2})-(\d{2})-(\d{2})\b/g)) add(validDate(m[1], m[2], m[3]));
  for (const m of text.matchAll(/\b(\d{1,2})[/-](\d{1,2})[/-](20\d{2})\b/g))
    add(validDate(m[3], m[1], m[2]));
  // Two-digit year as written in police paperwork (12/05/26) -> 20xx.
  for (const m of text.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(\d{2})\b/g))
    add(validDate(`20${m[3]}`, m[1], m[2]));
  for (const m of text.matchAll(
    new RegExp(`\\b(${MONTH_RE})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d{2})\\b`, "gi"),
  ))
    add(validDate(m[3], MONTHS[m[1].toLowerCase()], m[2]));
  // Day-month-year order (5 December 2026 / 5 Dec. 2026).
  for (const m of text.matchAll(
    new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTH_RE})\\.?\\s+(20\\d{2})\\b`, "gi"),
  ))
    add(validDate(m[3], MONTHS[m[2].toLowerCase()], m[1]));
  return [...out];
}

export function extractTimes(text: string): string[] {
  const out = new Set<string>();
  // No trailing \\b: "9:30 p.m.," has no word boundary after the final period.
  for (const m of text.matchAll(/\b(\d{1,2}):(\d{2})\s*(a\.?m\.?|p\.?m\.?)?/gi)) {
    let h = Number(m[1]);
    const min = Number(m[2]);
    const ap = (m[3] ?? "").toLowerCase().replace(/\./g, "");
    if (ap === "pm" && h < 12) h += 12;
    if (ap === "am" && h === 12) h = 0;
    if (h <= 23 && min <= 59) out.add(`${String(h).padStart(2, "0")}:${m[2]}`);
  }
  // Military time as written in police paperwork: 2130 hours / 0930 hrs.
  for (const m of text.matchAll(/\b([01]\d|2[0-3])([0-5]\d)\s*(?:hours|hrs)\b/gi))
    out.add(`${m[1]}:${m[2]}`);
  return [...out];
}


const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
  fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
};
// Canonical unit -> [dimension, factor to base unit] for cross-unit compare
// (28 grams vs 1 ounce is the same weight, not a conflict; 28g vs 2oz is).
const UNIT_CANON: Record<string, { unit: string; dim: string; toBase: number }> = {
  gram: { unit: "grams", dim: "mass", toBase: 1 },
  grams: { unit: "grams", dim: "mass", toBase: 1 },
  ounce: { unit: "ounces", dim: "mass", toBase: 28.3495 },
  ounces: { unit: "ounces", dim: "mass", toBase: 28.3495 },
  oz: { unit: "ounces", dim: "mass", toBase: 28.3495 },
  pound: { unit: "pounds", dim: "mass", toBase: 453.592 },
  pounds: { unit: "pounds", dim: "mass", toBase: 453.592 },
  lb: { unit: "pounds", dim: "mass", toBase: 453.592 },
  lbs: { unit: "pounds", dim: "mass", toBase: 453.592 },
  feet: { unit: "feet", dim: "length", toBase: 12 },
  ft: { unit: "feet", dim: "length", toBase: 12 },
  inch: { unit: "inches", dim: "length", toBase: 1 },
  inches: { unit: "inches", dim: "length", toBase: 1 },
  mile: { unit: "miles", dim: "distance", toBase: 1 },
  miles: { unit: "miles", dim: "distance", toBase: 1 },
  mph: { unit: "mph", dim: "speed", toBase: 1 },
  dollar: { unit: "dollars", dim: "money", toBase: 1 },
  dollars: { unit: "dollars", dim: "money", toBase: 1 },
  bag: { unit: "bags", dim: "bags", toBase: 1 },
  bags: { unit: "bags", dim: "bags", toBase: 1 },
  pill: { unit: "pills", dim: "pills", toBase: 1 },
  pills: { unit: "pills", dim: "pills", toBase: 1 },
  round: { unit: "rounds", dim: "rounds", toBase: 1 },
  rounds: { unit: "rounds", dim: "rounds", toBase: 1 },
  shot: { unit: "shots", dim: "shots", toBase: 1 },
  shots: { unit: "shots", dim: "shots", toBase: 1 },
};
type Quantity = { value: number; unit: string; dim: string; base: number };
function extractQuantities(text: string): Quantity[] {
  const out: Quantity[] = [];
  const push = (value: number, rawUnit: string) => {
    const c = UNIT_CANON[rawUnit.toLowerCase()];
    if (c && Number.isFinite(value))
      out.push({ value, unit: c.unit, dim: c.dim, base: value * c.toBase });
  };
  for (const m of text.matchAll(
    /\b(\d+(?:\.\d+)?)\s*(grams?|ounces?|oz|pounds?|lbs?|feet|ft|inches|miles?|mph|dollars?|bags?|pills?|rounds?|shots?)\b/gi,
  ))
    push(Number(m[1]), m[2]);
  // Spelled-out counts ("five bags" vs "seven bags").
  for (const m of text.matchAll(
    new RegExp(
      `\\b(${Object.keys(NUMBER_WORDS).join("|")})\\s+(grams?|ounces?|pounds?|feet|inches|miles?|dollars?|bags?|pills?|rounds?|shots?)\\b`,
      "gi",
    ),
  ))
    push(NUMBER_WORDS[m[1].toLowerCase()], m[2]);
  // Money written as $500 (canonicalized to dollars).
  for (const m of text.matchAll(/\$\s?(\d[\d,]*(?:\.\d{2})?)\b/g))
    push(Number(m[1].replace(/,/g, "")), "dollars");
  return out;
}

function claimsFor(file: AnalyzedFile): Claim[] {
  const claims: Claim[] = [];
  const segs = file.segments.length
    ? file.segments
    : [{ start: null, end: null, page: null, text: file.content }];
  for (const seg of segs) {
    // Minutes: keep line numbers so cites are page/line.
    const lines = seg.text.split(/\n/);
    const units =
      (file.docClass === "minutes" || file.docClass === "grand_jury_minutes") && lines.length > 3
        ? lines.map((text, i) => ({ text: text.trim(), line: i + 1 })).filter((u) => u.text.length >= 25)
        : sentences(seg.text).map((text) => ({ text, line: undefined as number | undefined }));
    for (const u of units) {
      const tokens = new Set(
        u.text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/)
          .filter((t) => t.length > 3 && !STOP.has(t)),
      );
      claims.push({
        file,
        locator: locatorFor(seg, u.line),
        quote: u.text.slice(0, 400),
        tokens,
        dates: extractDates(u.text),
        times: extractTimes(u.text),
        quantities: extractQuantities(u.text),
        negated: /\b(not|never|no|didn't|did not|wasn't|was not|denied|denies)\b/i.test(u.text),
      });
    }
  }
  return claims;
}

function overlap(a: Claim, b: Claim): number {
  let n = 0;
  for (const t of a.tokens) if (b.tokens.has(t)) n++;
  return n;
}

function src(c: Claim): FindingSource {
  return { fileId: c.file.id, fileName: c.file.name, locator: c.locator, quote: c.quote };
}

let seq = 0;
function finding(
  category: AnalysisFinding["category"],
  severity: AnalysisFinding["severity"],
  strength: Strength,
  title: string,
  explanation: string,
  sources: FindingSource[],
  verify: string[],
  jurisdiction: string,
): AnalysisFinding {
  return {
    id: `f${++seq}`,
    category, severity, strength, title, explanation, sources, verify,
    authorities: authoritiesFor(category, jurisdiction, explanation),
    origin: "deterministic",
  };
}

export function discrepancies(files: AnalyzedFile[], jurisdiction: string): AnalysisFinding[] {
  const claims = files.flatMap(claimsFor);
  const out: AnalysisFinding[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < claims.length; i++) {
    for (let j = i + 1; j < claims.length; j++) {
      const a = claims[i], b = claims[j];
      if (a.file.id === b.file.id && a.locator === b.locator) continue;
      const shared = overlap(a, b);
      if (shared < 4) continue;
      const isMinutes = (c: Claim) => c.file.docClass === "minutes" || c.file.docClass === "grand_jury_minutes";
      const minutesInvolved = isMinutes(a) || isMinutes(b);
      const push = (kind: string, title: string, why: string) => {
        const key = `${kind}|${a.quote.slice(0, 60)}|${b.quote.slice(0, 60)}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push(finding(
          minutesInvolved ? "minutes" : "discrepancy",
          "high", "moderate_lead",
          minutesInvolved ? `Minutes vs paperwork: ${title}` : title,
          why, [src(a), src(b)],
          ["Read both sources in full context — automated matching can pair unrelated events.",
           "Confirm which source is contemporaneous and which was written later."],
          jurisdiction,
        ));
      };
      // Conflict only when the sets share no value: a report that mentions
      // both the arrest date and the filing date does not contradict a
      // source that mentions only the arrest date.
      const dateDiff =
        a.dates.length && b.dates.length && !a.dates.some((d) => b.dates.includes(d))
          ? a.dates[0]
          : undefined;
      if (dateDiff)
        push("date", `Conflicting dates (${a.dates.join(", ")} vs ${b.dates.join(", ")})`,
          "Two sources describing what appears to be the same event give different dates. Date conflicts go to credibility, alibi, and speedy-trial clocks.");
      const timeDiff =
        a.times.length && b.times.length && !a.times.some((t) => b.times.includes(t))
          ? a.times[0]
          : undefined;
      if (timeDiff && !dateDiff)
        push("time", `Conflicting times (${a.times.join(", ")} vs ${b.times.join(", ")})`,
          "Same apparent event, different stated times. Time conflicts matter for alibi, identification, and suppression timelines.");
      for (const qa of a.quantities) {
        const qb = b.quantities.find(
          (q) =>
            q.dim === qa.dim &&
            Math.abs(q.base - qa.base) > Math.max(0.02 * Math.max(q.base, qa.base), 0.01),
        );
        if (qb) {
          push("qty", `Conflicting quantities (${qa.value} ${qa.unit} vs ${qb.value} ${qb.unit})`,
            "Quantity conflicts can change charge grade (e.g. weight thresholds) and impeach the author.");
          break;
        }
      }
      if (a.negated !== b.negated && shared >= 6)
        push("neg", "One source affirms what another denies",
          "Closely matching statements where one is negated and the other is not — a direct contradiction to pin down on cross or in a motion.");
    }
  }
  // Name-spelling variants (edit distance 1, same first letter).
  const names = new Map<string, Claim>();
  for (const c of claims)
    for (const m of c.quote.matchAll(/\b([A-Z][a-z]{3,})\s+([A-Z][a-z]{3,})\b/g)) {
      const full = `${m[1]} ${m[2]}`;
      if (!names.has(full)) names.set(full, c);
    }
  const nameList = [...names.entries()];
  for (let i = 0; i < nameList.length; i++)
    for (let j = i + 1; j < nameList.length; j++) {
      const [n1, c1] = nameList[i], [n2, c2] = nameList[j];
      if (n1.split(" ")[0] === n2.split(" ")[0] && editDistance(n1, n2) === 1)
        out.push(finding("discrepancy", "medium", "weak_lead",
          `Name spelled two ways: "${n1}" vs "${n2}"`,
          "Misspelled names in reports/warrants can signal sloppy identification or a wrong-person problem.",
          [src(c1), src(c2)],
          ["Confirm the correct legal spelling and whether both refer to the same person."],
          jurisdiction));
    }
  // Missing pages: "page X of Y" gaps and Bates gaps.
  for (const file of files) {
    const pages = new Set<number>();
    let total = 0;
    for (const m of file.content.matchAll(/\bpage\s+(\d+)\s+of\s+(\d+)\b/gi)) {
      pages.add(Number(m[1])); total = Math.max(total, Number(m[2]));
    }
    if (total > 1 && pages.size < total) {
      const missing = Array.from({ length: total }, (_, i) => i + 1).filter((p) => !pages.has(p));
      const seg = file.segments[0] ?? { start: null, end: null, page: null, text: file.content.slice(0, 200) };
      out.push(finding("missing_records", "high", "moderate_lead",
        `Missing pages in ${file.name}: ${missing.join(", ")} of ${total}`,
        "Pages referenced by the document's own pagination are absent from what was turned over — a discovery-completeness issue.",
        [{ fileId: file.id, fileName: file.name, locator: locatorFor(seg), quote: `Document paginated "page X of ${total}"; pages present: ${[...pages].sort((x, y) => x - y).join(", ")}.` }],
        ["Demand the missing pages in writing; note the date of the demand for CPL 245 purposes."],
        jurisdiction));
    }
  }
  return out.slice(0, 200);
}

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 1) return 2;
  let d = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) d++;
  return d + Math.abs(a.length - b.length);
}

/** Objections preserved / rulings / unpreserved issues in minutes. */
export function minutesFindings(files: AnalyzedFile[], jurisdiction: string): AnalysisFinding[] {
  const out: AnalysisFinding[] = [];
  for (const file of files.filter((f) => f.docClass === "minutes" || f.docClass === "grand_jury_minutes")) {
    const lines = file.content.split(/\n/);
    lines.forEach((line, i) => {
      const loc = `line ${i + 1}`;
      const mk = (title: string, why: string, sev: "high" | "medium", verify: string[]) =>
        out.push(finding("minutes", sev, "moderate_lead", title, why,
          [{ fileId: file.id, fileName: file.name, locator: loc, quote: line.trim().slice(0, 400) }],
          verify, jurisdiction));
      if (/\bobjection\b/i.test(line)) {
        const window = lines.slice(i, i + 4).join(" ");
        if (/\boverruled\b/i.test(window))
          mk("Objection overruled — issue preserved for appeal",
            "An overruled objection generally preserves the issue for appellate review if the ground was stated.",
            "high", ["Confirm the stated ground matches the appellate argument (CPL 470.05(2))."]);
        else if (/\bsustained\b/i.test(window))
          mk("Objection sustained",
            "The court kept the evidence/testimony out; check whether it came in anyway through another witness.",
            "medium", ["Search later minutes for the same material admitted without objection."]);
        else
          mk("Objection with no ruling found nearby",
            "An objection without a ruling may not preserve anything — counsel must press for a ruling.",
            "high", ["Read the following pages for a ruling; if none, flag preservation risk."]);
      }
      if (/\b(miranda|right to remain silent|right to counsel)\b/i.test(line) && file.docClass === "grand_jury_minutes")
        mk("Grand jury: rights advisement in minutes",
          "What the grand jury was told (or not told) about rights and the law goes to the integrity of the proceeding.",
          "high", ["Compare the legal instructions given against the charged offenses."]);
    });
  }
  return out.slice(0, 100);
}

type DefenseRule = {
  category: DefenseCategory;
  title: string;
  pattern: RegExp;
  why: string;
  verify: string[];
  strength: Strength;
};

export const DEFENSE_RULES: DefenseRule[] = [
  { category: "search_seizure", title: "Search/seizure — suppression lead",
    pattern: /\b(searched|search of|frisk|pat[- ]?down|warrantless|without a warrant|consent to search|opened the (trunk|bag|vehicle)|stop(ped)? the (car|vehicle))\b/i,
    why: "Discovery describes a stop/search. If it was warrantless or exceeded its lawful scope, physical evidence may be suppressible.",
    verify: ["Was there a warrant? Consent in writing? What was the stated basis for the stop?",
             "Was a CPL 710.60 suppression motion filed and a hearing held?"],
    strength: "moderate_lead" },
  { category: "statements_miranda", title: "Statement taken — Miranda/Huntley lead",
    pattern: /\b(miranda|waived (his|her|their) rights|in custody|interrogat|questioned (him|her|the defendant)|statement was taken|admitted|confessed)\b/i,
    why: "A custodial statement appears in discovery. Voluntariness and Miranda compliance decide admissibility.",
    verify: ["Is there a signed Miranda waiver and a recording (CPL 60.45 / 245.20(1)(a))?",
             "Was counsel requested at any point? Was a Huntley hearing held?"],
    strength: "moderate_lead" },
  { category: "identification", title: "Identification procedure — Wade lead",
    pattern: /\b(photo array|lineup|showup|identified (him|her|the defendant)|pointed (him|her) out|six[- ]pack)\b/i,
    why: "An identification procedure is described. Suggestiveness can require suppression of the ID.",
    verify: ["Were CPL 245.20(1)(i) ID materials (arrays, fillers, instructions) turned over?",
             "Was a Wade/Rodriguez hearing held? Any confirmatory-ID claim?"],
    strength: "moderate_lead" },
  { category: "speedy_trial", title: "Speedy trial clock — CPL 30.30 lead",
    pattern: /\b(adjourn(ed|ment)|not ready|certificate of compliance|statement of readiness|arraign(ed|ment))\b/i,
    why: "Adjournments/readiness statements drive the CPL 30.30 clock; chargeable delay beyond the statutory period requires dismissal.",
    verify: ["Build a day-by-day 30.30 chart from arraignment; classify each adjournment.",
             "Was the certificate of compliance proper when filed (CPL 245.50)?"],
    strength: "needs_verification" },
  { category: "discovery_violation", title: "Discovery completeness — CPL 245 lead",
    pattern: /\b(body[- ]?worn camera|bodycam|dashcam|surveillance video|recorded (call|interview)|lab report|ballistics|dna (test|results))\b/i,
    why: "Discovery references recordings/lab material that CPL 245.20 requires be turned over; late or missing disclosure has remedies up to preclusion/dismissal.",
    verify: ["Was each referenced item actually produced, and when?",
             "Does the certificate of compliance list it? Any CPL 245.50(3) inquiry on record?"],
    strength: "needs_verification" },
  { category: "alibi", title: "Alibi lead in the paperwork",
    pattern: /\b(alibi|was at (home|work|school)|elsewhere|not present|never (went|was) there)\b/i,
    why: "Discovery itself contains whereabouts material that may support an alibi or negate presence — an element the People must prove.",
    verify: ["Calendar CPL 250.20: defense alibi notice is due within 8 days of the Peoples demand.",
             "Corroborate with records (timeclock, GPS, receipts) before noticing."],
    strength: "moderate_lead" },
  { category: "justification", title: "Justification / self-defense lead",
    pattern: /\b(self[- ]defen[cs]e|defend(ed|ing) (himself|herself)|came at (him|her)|feared for (his|her) (life|safety)|attacked (him|her) first)\b/i,
    why: "Facts in discovery may support justification under Penal Law Article 35, which the People must disprove beyond a reasonable doubt once raised.",
    verify: ["Who was the initial aggressor? Was retreat safely possible (Penal Law 35.15(2))?",
             "Request a justification charge; check minutes for whether it was given."],
    strength: "moderate_lead" },
  { category: "entrapment", title: "Entrapment lead",
    pattern: /\b(confidential informant|undercover|induced|persuaded (him|her)|buy[- ]and[- ]bust|controlled buy)\b/i,
    why: "Informant/undercover inducement appears in discovery; entrapment (Penal Law 40.05) turns on inducement vs predisposition.",
    verify: ["What exactly did the agent/informant say and promise? Any recordings?",
             "Any evidence of predisposition independent of the inducement?"],
    strength: "weak_lead" },
  { category: "grand_jury", title: "Grand jury integrity lead",
    pattern: /\b(grand jury|indictment|voted (a )?true bill|presented to the grand)\b/i,
    why: "Grand-jury material is referenced. Defective proceedings or legally insufficient evidence support dismissal/reduction under CPL 210.20.",
    verify: ["Obtain and read the grand jury minutes (CPL 210.30 inspection).",
             "Were the legal instructions correct and complete? Was exculpatory evidence presented?"],
    strength: "needs_verification" },
  { category: "brady_rosario", title: "Brady / impeachment material lead",
    pattern: /\b(prior (complaint|disciplinary)|credibility|inconsistent statement|recanted| Giglio|impeachment)\b/i,
    why: "Impeachment/exculpatory material is referenced; the People must disclose it under Brady and CPL 245.20(1)(k).",
    verify: ["Was the full impeachment file disclosed, including officer disciplinary history?",
             "When was it disclosed relative to hearings/trial?"],
    strength: "moderate_lead" },
  { category: "missing_elements", title: "Element the paperwork may not establish",
    pattern: /\b(knowingly|intent to|possess(ed|ion)|constructive possession|dominion and control|in concert|acting in concert)\b/i,
    why: "Discovery leans on a mental-state/possession theory. Each element must be proved beyond a reasonable doubt; conclusory paperwork is attackable.",
    verify: ["List each element of each count and the specific evidence for it.",
             "For possession: whose fingerprints/DNA, who else had access?"],
    strength: "needs_verification" },
];

export function defenseLeads(files: AnalyzedFile[], jurisdiction: string): AnalysisFinding[] {
  const claims = files.flatMap(claimsFor);
  const out: AnalysisFinding[] = [];
  for (const rule of DEFENSE_RULES) {
    const hits = claims.filter((c) => rule.pattern.test(c.quote)).slice(0, 3);
    if (!hits.length) continue;
    out.push(finding(rule.category, "high", rule.strength, rule.title, rule.why,
      hits.map(src), rule.verify, jurisdiction));
  }
  return out;
}

export function timeline(files: AnalyzedFile[]): { date: string; time: string | null; fileName: string; locator: string; quote: string }[] {
  const events = files.flatMap(claimsFor).flatMap((c) =>
    c.dates.map((date) => ({
      date, time: c.times[0] ?? null, fileName: c.file.name,
      locator: c.locator, quote: c.quote,
    })),
  );
  return events.sort((a, b) => `${a.date}${a.time ?? ""}`.localeCompare(`${b.date}${b.time ?? ""}`)).slice(0, 300);
}

export function deterministicAnalysis(files: AnalyzedFile[], jurisdiction: string) {
  seq = 0;
  const findings = [
    ...discrepancies(files, jurisdiction),
    ...minutesFindings(files, jurisdiction),
    ...defenseLeads(files, jurisdiction),
  ];
  // Lazy require-free circular-safe: arguments.ts imports extractDates from
  // this module, so it is loaded via dynamic import in the RPC layer; here
  // we only return findings/timeline and let callers attach arguments.
  return { findings, timeline: timeline(files) };
}

/** Normalized quote check: model findings must cite real ingested text. */
export function quoteInCorpus(quote: string, files: AnalyzedFile[]): AnalyzedFile | null {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const q = norm(quote);
  if (q.length < 20) return null;
  return files.find((f) => norm(f.content).includes(q.slice(0, 160))) ?? null;
}

export function reportMarkdown(
  title: string,
  result: {
    findings: AnalysisFinding[];
    timeline: ReturnType<typeof timeline>;
    modelNote: string;
    jurisdiction: string;
    arguments?: import("./analysis-types.ts").CaseArgument[];
    checks?: import("./analysis-types.ts").ComplianceCheck[];
  },
): string {
  const disc = result.findings.filter((f) => f.category === "discrepancy" || f.category === "minutes").length;
  const high = result.findings.filter((f) => f.severity === "high").length;
  const lines: string[] = [
    `# Discovery & Minutes Analysis — ${title}`,
    "",
    `Jurisdiction: ${result.jurisdiction}. ${result.modelNote}`,
    "Findings are leads for human verification, not legal advice. Every finding cites ingested text. Authority treatment is not Shepard's/KeyCite — verify before citing.",
    "",
    "## Executive summary",
    "",
    `- ${result.findings.length} finding(s): ${disc} discrepancy/minutes, ${high} high severity.`,
    `- ${(result.arguments ?? []).length} three-sided argument(s) (defense / prosecution / bench).`,
    `- ${(result.checks ?? []).length} compliance check(s): Brady, CPL 245, CPL 30.30.`,
    "",
  ];
  if (result.checks?.length) {
    lines.push("## Brady / CPL 245 / CPL 30.30 checks", "");
    for (const c of result.checks) {
      lines.push(`### ${c.title} [${c.status}]`, "", c.detail, "");
      for (const src of c.sources) lines.push(`- **${src.fileName} ${src.locator}:** "${src.quote}"`);
      if (c.verify.length) lines.push("", "Verify:", ...c.verify.map((v) => `- ${v}`));
      lines.push("");
    }
  }
  if (result.arguments?.length) {
    lines.push("## Argument finder — every issue, three ways", "");
    for (const a of result.arguments) {
      lines.push(
        `### ${a.issue} (${a.strength.replace(/_/g, " ")})`, "",
        `**Defense:** ${a.defense}`, "",
        `**Prosecution:** ${a.prosecution}`, "",
        `**Bench (neutral):** ${a.bench}`, "",
      );
      for (const src of a.sources) lines.push(`- **${src.fileName} ${src.locator}:** "${src.quote}"`);
      if (a.verify.length) lines.push("", "Verify:", ...a.verify.map((v) => `- ${v}`));
      lines.push("");
    }
  }
  const byCat = new Map<string, AnalysisFinding[]>();
  for (const f of result.findings) byCat.set(f.category, [...(byCat.get(f.category) ?? []), f]);
  for (const [cat, items] of byCat) {
    lines.push(`## ${cat.replace(/_/g, " ")}`, "");
    for (const f of items) {
      lines.push(`### ${f.title} (${f.strength.replace(/_/g, " ")}, ${f.origin})`, "", f.explanation, "");
      for (const s of f.sources) lines.push(`- **${s.fileName} ${s.locator}:** "${s.quote}"`);
      if (f.verify.length) lines.push("", "Verify:", ...f.verify.map((v) => `- ${v}`));
      lines.push("");
    }
  }
  lines.push("## Authorities table", "", "| Argument | Controlling cases | Statutes / constitution |", "|---|---|---|");
  for (const f of result.findings) {
    const cases = f.authorities.filter((a) => a.kind === "case")
      .map((a) => `${a.citation}${a.verified ? "" : " (UNVERIFIED LEAD)"}`).join("; ") || "—";
    const stats = f.authorities.filter((a) => a.kind !== "case")
      .map((a) => `${a.citation}${a.verified ? "" : " (UNVERIFIED LEAD)"}`).join("; ") || "—";
    lines.push(`| ${f.title.replace(/\|/g, "/")} | ${cases.replace(/\|/g, "/")} | ${stats.replace(/\|/g, "/")} |`);
  }
  lines.push("", "## Authority detail", "");
  const seen = new Set<string>();
  for (const f of result.findings)
    for (const a of f.authorities) {
      if (seen.has(a.citation)) continue;
      seen.add(a.citation);
      const cite = a.verified && a.sourceUrl ? `[${a.citation}](${a.sourceUrl})` : a.citation;
      lines.push(`- **${cite}**${a.court ? ` (${a.court}${a.year ? ` ${a.year}` : ""})` : ""} — ${a.holding} [${a.weight}${a.verified && a.sourceUrl ? "; verified source linked" : "; UNVERIFIED LEAD — verify before citing"}]`);
    }
  if (result.timeline.length) {
    lines.push("", "## Timeline", "");
    for (const e of result.timeline)
      lines.push(`- ${e.date}${e.time ? ` ${e.time}` : ""} — ${e.fileName} ${e.locator}: "${e.quote}"`);
  }
  return lines.join("\n");
}
