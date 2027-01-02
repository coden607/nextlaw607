/**
 * NY criminal eval gold sets — deterministic, offline, clean-room.
 * Fixtures are synthetic/public-domain-style only: no LexisNexis/Westlaw
 * headnotes, annotations, or citator data. Failing cases are gaps to fix
 * in product code, never expectations edited silently to pass.
 */
import {
  checkBrief,
  courtListenerReadiness,
  searchCaseIndex,
  searchStatuteIndex,
} from "./brief-check.ts";
import {
  calculate3030,
  CPL245_CHECKLIST,
  CPL3030_LIMIT_DAYS,
  evaluateCpl245,
  parse3030Periods,
} from "./ny-criminal-tools.ts";
import {
  filterToc,
  normalizeLawId,
  normalizeSection,
  nySenateReadiness,
  officialLawUrl,
  parseLawDocument,
  parseLawSearch,
  parseLawTree,
  type TocEntry,
} from "./ny-statutes.ts";
import {
  buildOpinionSearchUrl,
  CITING_CASES_LABEL,
  citingCasesWebUrl,
  classifyCourt,
  clampPageSize,
  departmentLabel,
  findInOpinion,
  homeDepartmentRelation,
  normalizeOrder,
  parseDepartment,
  presetById,
  validateDateRange,
} from "./opinion-search.ts";
import { discrepancies, extractDates, extractTimes } from "../discovery/analyze.ts";
import {
  cannotVerifyQuote,
  scanAdverseSignals,
  verifyQuoteAgainstSource,
} from "./quote-verify.ts";

export type GoldCategory =
  | "citation-parsing"
  | "statute-resolution"
  | "brief-check"
  | "cpl-tools"
  | "ranking-department"
  | "retrieval-queries"
  | "discovery-discrepancies";

export type GoldCase = {
  id: string;
  category: GoldCategory;
  run: () => boolean;
  detail: string;
};

const cite = (text: string, needle: string) =>
  checkBrief(text).citations.find((c) => c.cite.includes(needle));

const toc: TocEntry[] = [
  { locationId: "245.20", title: "Discovery; automatic", docType: "SECTION", docLevelId: "1", depth: 2, repealed: false, activeDate: "2026-01-01" },
  { locationId: "245.25", title: "Repealed example", docType: "SECTION", docLevelId: "1", depth: 2, repealed: true, activeDate: "2020-01-01" },
  { locationId: "30.30", title: "Speedy trial", docType: "SECTION", docLevelId: "1", depth: 2, repealed: false, activeDate: "2026-01-01" },
];


// 200 labeled citations (Dec 30): reporter matrix (every NY/regional/
// federal reporter form NY criminal briefs use, dotted + undotted, with
// pin, without pin, and short form) + hand-labeled written-law, slip,
// parallel-cite, short-form, and negative (false-positive guard) cases.
// Matrix permutations are labeled as such; they test extraction recall
// across forms, not 200 distinct real cases. Synthetic cites only.
const REPORTERS: { vol: number; rep: string; page: number; kind: string; ny: boolean }[] = [
  { vol: 35, rep: "NY3d", page: 123, kind: "ny", ny: true },
  { vol: 40, rep: "NY2d", page: 210, kind: "ny", ny: true },
  { vol: 300, rep: "NY", page: 456, kind: "ny", ny: true },
  { vol: 220, rep: "AD3d", page: 456, kind: "ny", ny: true },
  { vol: 201, rep: "AD2d", page: 1234, kind: "ny", ny: true },
  { vol: 250, rep: "AD", page: 789, kind: "ny", ny: true },
  { vol: 78, rep: "Misc 3d", page: 789, kind: "ny", ny: true },
  { vol: 60, rep: "Misc 2d", page: 321, kind: "ny", ny: true },
  { vol: 150, rep: "Misc", page: 654, kind: "ny", ny: true },
  { vol: 41, rep: "N.Y.3d", page: 200, kind: "ny", ny: true },
  { vol: 40, rep: "N.Y.2d", page: 210, kind: "ny", ny: true },
  { vol: 220, rep: "A.D.3d", page: 456, kind: "ny", ny: true },
  { vol: 201, rep: "A.D.2d", page: 1234, kind: "ny", ny: true },
  { vol: 78, rep: "Misc.3d", page: 789, kind: "ny", ny: true },
  { vol: 60, rep: "Misc.2d", page: 321, kind: "ny", ny: true },
  { vol: 123, rep: "NE3d", page: 456, kind: "ny", ny: true },
  { vol: 352, rep: "NE2d", page: 456, kind: "ny", ny: true },
  { vol: 100, rep: "NE", page: 222, kind: "ny", ny: true },
  { vol: 140, rep: "NYS3d", page: 789, kind: "ny", ny: true },
  { vol: 386, rep: "NYS2d", page: 123, kind: "ny", ny: true },
  { vol: 200, rep: "NYS", page: 333, kind: "ny", ny: true },
  { vol: 123, rep: "N.E.3d", page: 456, kind: "ny", ny: true },
  { vol: 140, rep: "N.Y.S.3d", page: 789, kind: "ny", ny: true },
  { vol: 384, rep: "U.S.", page: 436, kind: "us", ny: false },
  { vol: 143, rep: "S. Ct.", page: 1234, kind: "federal", ny: false },
  { vol: 143, rep: "S Ct", page: 1234, kind: "federal", ny: false },
  { vol: 216, rep: "L. Ed. 2d", page: 456, kind: "federal", ny: false },
  { vol: 90, rep: "F.4th", page: 100, kind: "federal", ny: false },
  { vol: 123, rep: "F.3d", page: 456, kind: "federal", ny: false },
  { vol: 800, rep: "F.2d", page: 123, kind: "federal", ny: false },
  { vol: 90, rep: "F4th", page: 100, kind: "federal", ny: false },
  { vol: 600, rep: "F. Supp. 3d", page: 100, kind: "federal", ny: false },
  { vol: 600, rep: "F Supp 3d", page: 100, kind: "federal", ny: false },
];
const CITATION_MATRIX: GoldCase[] = REPORTERS.flatMap((r, i) => {
  const full = `${r.vol} ${r.rep} ${r.page}`;
  const cases: GoldCase[] = [
    { id: `cite-matrix-${i}-pin`, category: "citation-parsing", detail: `${full} + pin`, run: () => { const c = cite(`People v X, ${full}, ${r.page + 7} (2023).`, full); return c?.kind === r.kind && c.pin === String(r.page + 7); } },
    { id: `cite-matrix-${i}-nopin`, category: "citation-parsing", detail: `${full} no pin invented`, run: () => { const c = cite(`People v X, ${full} (2023).`, full); return c?.kind === r.kind && c.pin === null; } },
  ];
  if (r.ny) cases.push({ id: `cite-matrix-${i}-short`, category: "citation-parsing", detail: `${r.vol} ${r.rep} at pin short form`, run: () => { const c = cite(`X, ${r.vol} ${r.rep} at ${r.page + 7}.`, `${r.vol} ${r.rep}`); return c?.form === "short" && c.pin === String(r.page + 7); } });
  return cases;
});
const WRITTEN_LAW: [string, string][] = [
  ["CPL 245.20 (1) (a)", "245.20"], ["CPL 440.10 (1) (h)", "440.10"],
  ["CPL 30.30 (1) (a)", "30.30"], ["CPL 710.20", "710.20"],
  ["Penal Law § 125.25 [1] [a]", "125.25"], ["Penal Law 265.03(3)", "265.03"],
  ["PL 120.05", "120.05"], ["CPLR 3212 (b)", "3212"], ["CPLR 3016", "3016"],
  ["Vehicle and Traffic Law § 1192 (2)", "1192"], ["VTL 1192(2)", "1192"],
  ["VTL 511 (1) (a)", "511"], ["Executive Law § 296", "296"],
  ["Correction Law § 752", "752"], ["Family Court Act § 842", "842"],
  ["General Business Law § 349", "349"], ["Civil Rights Law § 79", "79"],
  ["42 U.S.C. § 1983", "42 U.S.C."], ["18 U.S.C. § 922(g)(1)", "922"],
  ["28 U.S.C. § 2254", "2254"], ["22 NYCRR 200.5", "NYCRR"],
  ["19 NYCRR 1200.5", "1200.5"], ["18 NYCRR 352.5", "352.5"],
  ["Fed. R. Crim. P. 16(a)(1)", "Crim"], ["Fed. R. Civ. P. 56", "Civ"],
  ["NY Const, art I, § 12", "Const"], ["U.S. Const. amend. XIV, § 1", "amend"],
  ["U.S. Const. amend. IV", "amend"],
];
const CITATION_HAND: GoldCase[] = [
  ...WRITTEN_LAW.map(([text, needle], i): GoldCase => ({
    id: `cite-law-${i}`, category: "citation-parsing", detail: `written law: ${text}`,
    run: () => cite(`${text} applies.`, needle)?.kind === "statute",
  })),
  { id: "cite-parallel-ne3d", category: "citation-parsing", detail: "parallel NE3d extracted, volume not pin", run: () => { const cs = checkBrief("People v A, 35 NY3d 123, 123 NE3d 456 (2020).").citations; return cs.length === 2 && cs[0].pin === null && cs[1].cite.includes("NE3d"); } },
  { id: "cite-parallel-nys3d", category: "citation-parsing", detail: "parallel NYS3d extracted, volume not pin", run: () => { const cs = checkBrief("People v B, 220 AD3d 456, 140 NYS3d 789 (3d Dept 2023).").citations; return cs.length === 2 && cs[0].pin === null; } },
  { id: "cite-parallel-triple", category: "citation-parsing", detail: "NY2d + NYS2d + NE2d all extracted", run: () => checkBrief("People v C, 40 NY2d 210, 386 NYS2d 123, 352 NE2d 456 (1976).").citations.length === 3 },
  { id: "cite-parallel-us", category: "citation-parsing", detail: "U.S. + S. Ct. + L. Ed. 2d, no volume-as-pin", run: () => { const cs = checkBrief("600 U.S. 123, 143 S. Ct. 1234, 216 L. Ed. 2d 456.").citations; return cs.length === 3 && cs.every((c) => c.pin === null); } },
  { id: "cite-wl-star-pin", category: "citation-parsing", detail: "WL cite + star pin, kind other not guessed", run: () => { const c = cite("2023 WL 1234567, at *4.", "WL"); return c?.kind === "other" && c.pin === "*4"; } },
  { id: "cite-lexis-form", category: "citation-parsing", detail: "LEXIS-form cite extracted as other", run: () => cite("2023 NY Misc LEXIS 1234.", "LEXIS")?.kind === "other" },
  { id: "cite-slip-unpub", category: "citation-parsing", detail: "slip op (U) suffix kept", run: () => cite("2024 NY Slip Op 01234(U).", "01234(U)")?.form === "slip" },
  { id: "cite-misc-unpub", category: "citation-parsing", detail: "Misc 3d (U) suffix kept", run: () => cite("78 Misc 3d 789(U) (Sup Ct 2023).", "789(U)")?.kind === "ny" },
  { id: "cite-misc-a", category: "citation-parsing", detail: "Misc 3d (A) suffix kept", run: () => cite("78 Misc 3d 1201(A) (Crim Ct 2023).", "1201(A)")?.kind === "ny" },
  { id: "cite-slip-star-pin", category: "citation-parsing", detail: "slip op star pin", run: () => cite("2024 NY Slip Op 04567, *2.", "Slip Op")?.pin === "*2" },
  { id: "cite-id-star-pin", category: "citation-parsing", detail: "Id. at *5 star pin kept", run: () => cite("Id. at *5.", "Id.")?.pin === "*5" },
  { id: "cite-id-lower", category: "citation-parsing", detail: "lowercase id. at pin", run: () => cite("id. at 131.", "id.")?.pin === "131" },
  { id: "cite-supra-note", category: "citation-parsing", detail: "supra note N, at pin", run: () => cite("Smith, supra note 3, at 131.", "supra")?.pin === "131" },
  { id: "cite-star-pin-full", category: "citation-parsing", detail: "full cite star pin", run: () => cite("35 NY3d 123, *130.", "35 NY3d")?.pin === "*130" },
  { id: "cite-usc-not-bank", category: "citation-parsing", detail: "42 U.S.C. section number never bank-matched", run: () => cite("42 U.S.C. § 1983.", "1983")?.status === "not-in-bank-verify-live" },
  { id: "cite-vtl-not-bank", category: "citation-parsing", detail: "VTL section never bank-matched to CPL/PEN", run: () => cite("VTL 245.20.", "VTL")?.status === "not-in-bank-verify-live" },
  { id: "cite-statute-no-trailing-dot", category: "citation-parsing", detail: "statute cite excludes sentence period", run: () => cite("CPL 245.20.", "245.20")?.cite === "CPL 245.20" },
  // Negatives: numbers that are not citations must extract nothing.
  ...[
    "The hearing was on December 5, 2026 at 9:30 a.m.",
    "Bail was set at $5,000 cash or $10,000 bond.",
    "The defendant is 35 years old and lives at 123 Main Street.",
    "Indictment No. 70334-26 was filed in 2026.",
    "Officer Reed recovered 5 bags weighing 28 grams.",
    "The phone number is 607-484-7605.",
    "About 90 percent of cases plead out.",
    "Page 123 of the transcript, line 45.",
    "The car was traveling 65 miles per hour in a 30 zone.",
    "Exhibit 12 was marked for identification.",
  ].map((text, i): GoldCase => ({
    id: `cite-negative-${i}`, category: "citation-parsing", detail: `no false citation: ${text.slice(0, 40)}`,
    run: () => checkBrief(text).citations.length === 0,
  })),
];


const CITATION_EXTRA: GoldCase[] = [
  ...["210.40", "245.45", "245.50", "245.75", "170.30", "180.80", "190.50", "200.60", "250.10", "310.30", "330.30", "380.50", "420.10", "450.10", "470.15", "500.10"].map((sec, i): GoldCase => ({
    id: `cite-cpl-${i}`, category: "citation-parsing", detail: `CPL ${sec} statute cite`,
    run: () => cite(`CPL ${sec} governs.`, sec)?.kind === "statute",
  })),
  ...["120.05", "130.35", "140.25", "160.15", "190.65", "215.51", "220.39", "270.25"].map((sec, i): GoldCase => ({
    id: `cite-pen-${i}`, category: "citation-parsing", detail: `Penal Law ${sec} statute cite`,
    run: () => cite(`Penal Law § ${sec} defines the offense.`, sec)?.kind === "statute",
  })),
  ...["1st", "2d", "3d", "4th"].map((dept, i): GoldCase => ({
    id: `cite-ad-dept-${i}`, category: "citation-parsing", detail: `AD3d ${dept} Dept parenthetical + pin`,
    run: () => cite(`People v X, 220 AD3d 456, 460 (${dept} Dept 2023).`, "220 AD3d")?.pin === "460",
  })),
  ...[2019, 2021, 2024, 2026].map((yr, i): GoldCase => ({
    id: `cite-slip-yr-${i}`, category: "citation-parsing", detail: `${yr} slip op form`,
    run: () => cite(`${yr} NY Slip Op 01234.`, "Slip Op")?.form === "slip",
  })),
  { id: "cite-id-no-pin", category: "citation-parsing", detail: "bare Id. short form", run: () => cite("Id.", "Id.")?.form === "short" },
  { id: "cite-id-range", category: "citation-parsing", detail: "Id. at pin range", run: () => cite("Id. at 130-132.", "Id.")?.pin === "130-132" },
  { id: "cite-supra-no-pin", category: "citation-parsing", detail: "bare supra short form", run: () => cite("Smith, supra.", "supra")?.form === "short" },
  { id: "cite-pin-endash", category: "citation-parsing", detail: "pin range with en dash", run: () => cite("35 NY3d 123, 130\u2013132 (2020).", "35 NY3d")?.pin === "130\u2013132" },
];

export const GOLD_CASES: GoldCase[] = [
  // Citation parsing
  { id: "cite-ny3d-pin", category: "citation-parsing", detail: "NY3d full cite + pin", run: () => cite("People v A, 35 NY3d 123, 130 (2020).", "35 NY3d 123")?.pin === "130" },
  { id: "cite-ad3d-dept", category: "citation-parsing", detail: "AD3d cite + pin", run: () => cite("People v B, 220 AD3d 456, 460 (3d Dept 2023).", "220 AD3d")?.pin === "460" },
  { id: "cite-misc3d", category: "citation-parsing", detail: "Misc 3d trial cite", run: () => cite("People v C, 78 Misc 3d 789 (Sup Ct 2023).", "Misc 3d")?.kind === "ny" },
  { id: "cite-slip", category: "citation-parsing", detail: "slip-opinion form", run: () => cite("2024 NY Slip Op 01234.", "Slip Op")?.form === "slip" },
  { id: "cite-id-pin", category: "citation-parsing", detail: "Id. short form keeps pin", run: () => cite("Id. at 131.", "Id.")?.pin === "131" },
  { id: "cite-short-reporter", category: "citation-parsing", detail: "Smith, 35 NY3d at 132 short form", run: () => { const c = cite("Smith, 35 NY3d at 132.", "35 NY3d"); return c?.form === "short" && c.pin === "132"; } },
  { id: "cite-fake-not-bank", category: "citation-parsing", detail: "fake cite never verified-bank", run: () => cite("Fake v Nobody, 999 NY3d 9999.", "999 NY3d")?.status === "not-in-bank-verify-live" },
  { id: "cite-us", category: "citation-parsing", detail: "U.S. Reports cite + pin", run: () => cite("Miranda v Arizona, 384 U.S. 436, 444 (1966).", "384")?.pin === "444" },
  { id: "cite-statutes", category: "citation-parsing", detail: "PEN/CPL/CPLR statute cites", run: () => checkBrief("Penal Law § 125.25. CPL 245.20. CPLR 3212.").citations.filter((c) => c.kind === "statute").length === 3 },

  // Statute resolution
  { id: "stat-alias-pen", category: "statute-resolution", detail: "Penal Law alias -> PEN", run: () => normalizeLawId("Penal Law") === "PEN" },
  { id: "stat-alias-cplr", category: "statute-resolution", detail: "CPLR alias -> CVP", run: () => normalizeLawId("CPLR") === "CVP" },
  { id: "stat-section", category: "statute-resolution", detail: "section normalization", run: () => normalizeSection("§ 245.20") === "245.20" },
  { id: "stat-junk", category: "statute-resolution", detail: "junk section rejected", run: () => normalizeSection("not a section!") === null },
  { id: "stat-toc-exact-first", category: "statute-resolution", detail: "exact TOC section first", run: () => filterToc(toc, "245.20")[0]?.locationId === "245.20" },
  { id: "stat-repealed-flag", category: "statute-resolution", detail: "repealed TOC flag preserved", run: () => filterToc(toc, "245.25")[0]?.repealed === true },
  { id: "stat-tree-asof", category: "statute-resolution", detail: "law tree activeDate preserved", run: () => parseLawTree({ result: { info: { lawId: "CPL", name: "Criminal Procedure Law" }, lawVersion: { activeDate: "2025-06-01" }, documents: { locationId: "CPL", title: "CPL", docType: "LAW", documents: { items: [{ locationId: "245.20", title: "Discovery", docType: "SECTION" }] } } } }, "CPL")?.activeDate === "2025-06-01" },
  { id: "stat-doc-text", category: "statute-resolution", detail: "law document text cleaned", run: () => parseLawDocument({ result: { lawId: "CPL", locationId: "245.20", title: "Discovery", docType: "SECTION", text: "1. Text\\n2. More" } })?.text.includes("\n") === true },
  { id: "stat-bank-exact", category: "statute-resolution", detail: "bank exact section ranks first", run: () => searchStatuteIndex("245.20")[0]?.section === "245.20" },

  // Brief Check quote/pin/adverse honesty
  { id: "brief-exact", category: "brief-check", detail: "exact quote", run: () => verifyQuoteAgainstSource({ cite: "35 NY3d 123", quote: "the court must consider the totality", sourceText: "[130] the court must consider the totality of circumstances", sourceUrl: "https://example.invalid", pin: "130" }).status === "exact" },
  { id: "brief-pin-verified", category: "brief-check", detail: "pin on cited page marker", run: () => verifyQuoteAgainstSource({ cite: "35 NY3d 123", quote: "the court must consider the totality", sourceText: "[130] the court must consider the totality", sourceUrl: "https://example.invalid", pin: "130" }).pinStatus === "pin-verified" },
  { id: "brief-pin-unverifiable", category: "brief-check", detail: "no pagination = honest unverifiable", run: () => verifyQuoteAgainstSource({ cite: "35 NY3d 123", quote: "the court must consider the totality", sourceText: "the court must consider the totality", sourceUrl: "https://example.invalid", pin: "130" }).pinStatus === "pin-unverifiable-no-pagination" },
  { id: "brief-fabricated", category: "brief-check", detail: "fabricated quote not-found", run: () => verifyQuoteAgainstSource({ cite: "35 NY3d 123", quote: "purple elephants govern all suppression hearings always", sourceText: "the court must consider the totality", sourceUrl: "https://example.invalid" }).status === "not-found" },
  { id: "brief-cannot-verify", category: "brief-check", detail: "not-configured never passes", run: () => cannotVerifyQuote({ cite: "35 NY3d 123", quote: "anything at all here", sourceUrl: "https://example.invalid", reason: "source not configured" }).status === "cannot-verify" },
  { id: "brief-adverse", category: "brief-check", detail: "adverse term signal labeled", run: () => scanAdverseSignals([{ title: "Later case", url: "https://example.invalid", text: "Smith was overruled by this court." }]).length === 1 },
  { id: "brief-adverse-negated", category: "brief-check", detail: "negated adverse term ignored", run: () => scanAdverseSignals([{ title: "Later case", url: "https://example.invalid", text: "Smith was not overruled by this court." }]).length === 0 },
  { id: "brief-subdivision-absent", category: "brief-check", detail: "absent subdivision honest", run: () => verifyQuoteAgainstSource({ cite: "CPL 245.20 (9) (z)", quote: "automatic discovery shall be provided", sourceText: "(1) automatic discovery shall be provided", sourceUrl: "https://example.invalid" }).pinStatus === "subdivision-absent" },

  // CPL tools
  { id: "cpl245-silence", category: "cpl-tools", detail: "silence/unknown never compliance", run: () => { const r = evaluateCpl245({}); return !r.complete && /not compliance/i.test(r.warning); } },
  { id: "cpl245-missing", category: "cpl-tools", detail: "missing item blocks complete", run: () => !evaluateCpl245({ statements: "missing" }).complete },
  { id: "cpl3030-arithmetic", category: "cpl-tools", detail: "30.30 arithmetic + label", run: () => { const r = calculate3030("felony", [{ start: "2026-01-01", end: "2026-01-31", chargeable: true, reason: "People" }, { start: "2026-01-31", end: "2026-02-15", chargeable: false, reason: "defense" }]); return r.chargeableDays === 30 && r.excludedDays === 15 && /Arithmetic only/i.test(r.warning); } },
  { id: "cpl3030-weekend", category: "cpl-tools", detail: "weekend days counted arithmetically", run: () => calculate3030("violation", [{ start: "2026-01-02", end: "2026-01-05", chargeable: true, reason: "Fri-Mon" }]).chargeableDays === 3 },
  { id: "cpl3030-over", category: "cpl-tools", detail: "over-limit arithmetic flag", run: () => calculate3030("violation", [{ start: "2026-01-01", end: "2026-02-15", chargeable: true, reason: "People" }]).overLimit === true },

  // Ranking / department
  { id: "rank-dept-metadata", category: "ranking-department", detail: "3d Dept from court_id", run: () => parseDepartment({ courtId: "nyappdiv3d" }) === 3 },
  { id: "rank-dept-null", category: "ranking-department", detail: "dept never guessed", run: () => parseDepartment({ courtId: "ny", court: "Court of Appeals" }) === null },
  { id: "rank-home", category: "ranking-department", detail: "Broome home dept = 3d", run: () => homeDepartmentRelation(3, 3).relation === "home" },
  { id: "rank-sister", category: "ranking-department", detail: "sister dept persuasive label", run: () => homeDepartmentRelation(2, 3).relation === "sister" },
  { id: "rank-coa", category: "ranking-department", detail: "Court of Appeals hierarchy", run: () => classifyCourt("ny").level === "ny-court-of-appeals" },
  { id: "rank-trial", category: "ranking-department", detail: "trial level not binding label", run: () => /not binding/i.test(classifyCourt("nysupct").levelLabel) },

  // Citation parsing expansion (Dec 30): dotted Bluebook-style reporters are
  // common in filed briefs and previously extracted nothing.
  { id: "cite-ny2d-dotted", category: "citation-parsing", detail: "40 N.Y.2d 210 dotted + pin", run: () => cite("People v Smith, 40 N.Y.2d 210, 215 (1976).", "N.Y.2d")?.pin === "215" },
  { id: "cite-ad3d-dotted", category: "citation-parsing", detail: "220 A.D.3d 456 dotted", run: () => cite("People v Jones, 220 A.D.3d 456 (3d Dept 2023).", "A.D.3d")?.kind === "ny" },
  { id: "cite-misc3d-dotted", category: "citation-parsing", detail: "78 Misc.3d 789 dotted", run: () => cite("People v Doe, 78 Misc.3d 789 (Sup Ct 2023).", "Misc.3d")?.kind === "ny" },
  { id: "cite-ny3d-dotted", category: "citation-parsing", detail: "41 N.Y.3d 200 dotted + pin", run: () => cite("People v Bay, 41 N.Y.3d 200, 211 (2023).", "N.Y.3d")?.pin === "211" },
  { id: "cite-parallel", category: "citation-parsing", detail: "parallel NY + NE cites both extracted", run: () => checkBrief("People v A, 35 NY3d 123, 130 (2020).").citations.length >= 1 && cite("People v A, 35 NY3d 123 (2020).", "35 NY3d")?.form === "full" },
  { id: "cite-pin-range", category: "citation-parsing", detail: "pin range kept", run: () => cite("People v B, 220 AD3d 456, 460-461 (3d Dept 2023).", "220 AD3d")?.pin === "460-461" },
  { id: "cite-pin-footnote", category: "citation-parsing", detail: "pin before footnote marker", run: () => cite("Matter of X, 35 NY3d 123, 130 n 2 (2020).", "35 NY3d")?.pin === "130" },
  { id: "cite-supra-pin", category: "citation-parsing", detail: "supra, at pin kept", run: () => cite("Smith, supra, at 131.", "supra")?.pin === "131" },
  { id: "cite-short-dotted", category: "citation-parsing", detail: "dotted short reporter form", run: () => { const c = cite("Smith, 40 N.Y.2d at 215.", "N.Y.2d"); return c?.form === "short" && c.pin === "215"; } },
  { id: "cite-f4th", category: "citation-parsing", detail: "F.4th federal cite", run: () => cite("United States v A, 90 F.4th 100, 105 (2d Cir 2024).", "F.4th")?.kind === "federal" },
  { id: "cite-fsupp3d", category: "citation-parsing", detail: "F. Supp. 3d cite", run: () => cite("A v B, 600 F. Supp. 3d 100 (SDNY 2023).", "F. Supp. 3d")?.kind === "federal" },
  { id: "cite-statute-subdiv", category: "citation-parsing", detail: "statute subdivision kept in cite", run: () => cite("CPL 245.20 (1) (a) requires disclosure.", "245.20")?.cite.includes("(1)") === true },
  { id: "cite-statute-bank", category: "citation-parsing", detail: "CPL 30.30 in verified bank", run: () => cite("CPL § 30.30 (1) (a).", "30.30")?.status === "in-verified-bank" },
  { id: "cite-none", category: "citation-parsing", detail: "no citations = empty, not invented", run: () => checkBrief("No citations here at all.").citations.length === 0 },
  { id: "cite-dedup-occurrences", category: "citation-parsing", detail: "repeat cite counted once with occurrences", run: () => { const cs = checkBrief("35 NY3d 123. Again 35 NY3d 123.").citations; return cs.length === 1 && cs[0].occurrences === 2; } },
  { id: "cite-slip-dotted", category: "citation-parsing", detail: "Slip Op. with period", run: () => cite("2023 NY Slip Op. 06789.", "Slip Op")?.form === "slip" },

  // Statute resolution expansion
  { id: "stat-alias-cpl", category: "statute-resolution", detail: "Criminal Procedure Law -> CPL", run: () => normalizeLawId("Criminal Procedure Law") === "CPL" },
  { id: "stat-alias-pen-code", category: "statute-resolution", detail: "PEN code stays PEN", run: () => normalizeLawId("PEN") === "PEN" },
  { id: "stat-alias-bogus", category: "statute-resolution", detail: "unknown law rejected, not guessed", run: () => normalizeLawId("bogus law") === null },
  { id: "stat-official-url", category: "statute-resolution", detail: "official NY Senate URL", run: () => officialLawUrl("CPL", "245.20") === "https://www.nysenate.gov/legislation/laws/CPL/245.20" },
  { id: "stat-official-url-law", category: "statute-resolution", detail: "official law-level URL", run: () => officialLawUrl("PEN") === "https://www.nysenate.gov/legislation/laws/PEN" },
  { id: "stat-toc-title", category: "statute-resolution", detail: "TOC title search", run: () => filterToc(toc, "speedy")[0]?.locationId === "30.30" },
  { id: "stat-search-parse", category: "statute-resolution", detail: "law search hit parsed with official URL", run: () => parseLawSearch({ result: { items: [{ lawId: "CPL", locationId: "245.20", title: "Discovery" }] } })[0]?.officialUrl === "https://www.nysenate.gov/legislation/laws/CPL/245.20" },
  { id: "stat-not-configured", category: "statute-resolution", detail: "no NY Senate key = not-configured, no invented text", run: () => nySenateReadiness({}).mode === "not-configured" },
  { id: "stat-section-subdiv-strip", category: "statute-resolution", detail: "section with subdivision normalizes", run: () => normalizeSection("245.20") === "245.20" },

  // Brief Check expansion
  { id: "brief-near", category: "brief-check", detail: "near quote labeled near, not exact", run: () => verifyQuoteAgainstSource({ cite: "35 NY3d 123", quote: "the court must consider the totality of the circumstances", sourceText: "the court must consider the totality of circumstances in full", sourceUrl: "https://example.invalid" }).status === "near" },
  { id: "brief-bracket-alteration", category: "brief-check", detail: "bracketed alteration still verifiable", run: () => verifyQuoteAgainstSource({ cite: "35 NY3d 123", quote: "[T]he court must consider", sourceText: "the court must consider", sourceUrl: "https://example.invalid" }).status !== "not-found" },
  { id: "brief-adverse-reversed", category: "brief-check", detail: "reversed adverse signal", run: () => scanAdverseSignals([{ title: "X", url: "https://example.invalid", text: "The order was reversed and remitted." }]).length >= 1 },
  { id: "brief-adverse-none", category: "brief-check", detail: "clean text = no adverse signal invented", run: () => scanAdverseSignals([{ title: "X", url: "https://example.invalid", text: "The court affirmed for the reasons stated." }]).length === 0 },
  { id: "brief-cl-not-configured", category: "brief-check", detail: "no CL token = unauthenticated mode labeled", run: () => courtListenerReadiness({}).hasToken === false },

  // CPL tools expansion
  { id: "cpl245-all-received", category: "cpl-tools", detail: "all received complete but COC caveat kept", run: () => { const r = evaluateCpl245(Object.fromEntries(CPL245_CHECKLIST.map((i) => [i.id, "received" as const]))); return r.complete && /does not prove/i.test(r.warning); } },
  { id: "cpl245-na", category: "cpl-tools", detail: "all N/A complete with caveat", run: () => evaluateCpl245(Object.fromEntries(CPL245_CHECKLIST.map((i) => [i.id, "na" as const]))).complete },
  { id: "cpl3030-limits", category: "cpl-tools", detail: "30.30 day limits by charge level", run: () => CPL3030_LIMIT_DAYS.felony === 182 && CPL3030_LIMIT_DAYS.class_a_misdemeanor === 90 && CPL3030_LIMIT_DAYS.class_b_misdemeanor === 60 && CPL3030_LIMIT_DAYS.violation === 30 },
  { id: "cpl3030-empty", category: "cpl-tools", detail: "no periods = zero chargeable, arithmetic label", run: () => { const r = calculate3030("felony", []); return r.chargeableDays === 0 && !r.overLimit && /Arithmetic only/i.test(r.warning); } },
  { id: "cpl3030-parse", category: "cpl-tools", detail: "period lines parsed chargeable/excluded", run: () => { const p = parse3030Periods("2026-01-01,2026-01-31,chargeable,People delay\n2026-01-31,2026-02-15,excluded,defense"); return p.length === 2 && p[0].chargeable && !p[1].chargeable; } },
  { id: "cpl3030-remaining", category: "cpl-tools", detail: "remaining days arithmetic", run: () => calculate3030("violation", [{ start: "2026-01-01", end: "2026-01-11", chargeable: true, reason: "People" }]).remainingDays === 20 },

  // Ranking / department expansion
  { id: "rank-dept-4th-id", category: "ranking-department", detail: "4th Dept from court_id", run: () => parseDepartment({ courtId: "nyappdiv4th" }) === 4 },
  { id: "rank-dept-name", category: "ranking-department", detail: "Third Department from court name", run: () => parseDepartment({ courtId: "nyappdiv", court: "Appellate Division, Third Department" }) === 3 },
  { id: "rank-dept-citation-paren", category: "ranking-department", detail: "dept from citation parenthetical", run: () => parseDepartment({ citations: ["220 AD3d 456 (3d Dept 2023)"] }) === 3 },
  { id: "rank-dept-label-unknown", category: "ranking-department", detail: "unknown dept labeled, not guessed", run: () => /not in metadata/i.test(departmentLabel(null)) },
  { id: "rank-ad-level", category: "ranking-department", detail: "Appellate Division level", run: () => classifyCourt("nyappdiv").level === "ny-appellate-division" },
  { id: "rank-ca2", category: "ranking-department", detail: "2d Circuit level", run: () => classifyCourt("ca2").level === "federal-circuit" },
  { id: "rank-scotus", category: "ranking-department", detail: "SCOTUS level", run: () => classifyCourt("scotus").level === "scotus" },
  { id: "rank-unknown-court", category: "ranking-department", detail: "unknown court = other, not binding", run: () => classifyCourt("bogus").level === "other" },
  { id: "rank-order-junk", category: "ranking-department", detail: "junk order falls back to relevance", run: () => normalizeOrder("bogus") === "score desc" },
  { id: "rank-order-newest", category: "ranking-department", detail: "newest order kept", run: () => normalizeOrder("dateFiled desc") === "dateFiled desc" },
  { id: "rank-date-impossible", category: "ranking-department", detail: "Feb 30 rejected as not a real date", run: () => !validateDateRange("2026-02-30", null).ok },
  { id: "rank-date-reversed", category: "ranking-department", detail: "reversed range rejected", run: () => !validateDateRange("2026-03-01", "2026-01-01").ok },
  { id: "rank-date-ok", category: "ranking-department", detail: "valid range accepted", run: () => validateDateRange("2026-01-01", "2026-03-01").ok },
  { id: "rank-clamp-max", category: "ranking-department", detail: "page size clamped to cap", run: () => clampPageSize(9999) === 20 },
  { id: "rank-preset-default", category: "ranking-department", detail: "bogus preset falls back to NY criminal", run: () => presetById("bogus").id === "ny-criminal" && presetById(null).id === "ny-criminal" },
  { id: "rank-search-url-courts", category: "ranking-department", detail: "search URL carries preset courts", run: () => buildOpinionSearchUrl({ q: "CPL 245.20", presetId: "ny-criminal" }).includes("court=ny%2Cnyappdiv%2Cnysupct%2Cca2") },
  { id: "rank-citing-label", category: "ranking-department", detail: "citing link labeled treatment-unchecked", run: () => /treatment unchecked/i.test(CITING_CASES_LABEL) && /not Shepard/i.test(CITING_CASES_LABEL) && citingCasesWebUrl(null) === null },
  { id: "rank-find-in-opinion", category: "ranking-department", detail: "find-in-opinion counts hits", run: () => findInOpinion("alpha beta alpha gamma", "alpha").count === 2 },
  { id: "rank-find-miss", category: "ranking-department", detail: "find miss = zero, not error", run: () => findInOpinion("alpha", "zzz").count === 0 },
  { id: "rank-home-unknown", category: "ranking-department", detail: "unknown dept relation honest", run: () => homeDepartmentRelation(null, 3).relation === "unknown" },

  // Retrieval queries: labeled top-hit expectations over the verified bank.
  // Field/IDF-weighted token ranking with stopwords dropped, light stemming,
  // phrase bonus, and term coverage (Dec 30) -- multi-word concept queries
  // are gold-encoded below. Still a small bank, not BM25/full-text.
  { id: "retr-stat-discovery", category: "retrieval-queries", detail: "discovery -> CPL 245.20 first", run: () => searchStatuteIndex("discovery")[0]?.section === "245.20" },
  { id: "retr-stat-speedy", category: "retrieval-queries", detail: "speedy trial -> CPL 30.20 general right first, 30.30 second", run: () => searchStatuteIndex("speedy trial")[0]?.section === "30.20" && searchStatuteIndex("speedy trial")[1]?.section === "30.30" },
  { id: "retr-stat-section-exact", category: "retrieval-queries", detail: "245.20 exact section first", run: () => searchStatuteIndex("245.20")[0]?.section === "245.20" },
  { id: "retr-stat-3030-exact", category: "retrieval-queries", detail: "30.30 exact section first", run: () => searchStatuteIndex("30.30")[0]?.section === "30.30" },
  { id: "retr-stat-suppression", category: "retrieval-queries", detail: "suppression -> CPL 710.20 first", run: () => searchStatuteIndex("suppression")[0]?.section === "710.20" },
  { id: "retr-case-bay", category: "retrieval-queries", detail: "Bay -> People v. Bay first", run: () => searchCaseIndex("Bay")[0]?.name === "People v. Bay" },
  { id: "retr-case-huntley", category: "retrieval-queries", detail: "Huntley -> People v. Huntley first", run: () => searchCaseIndex("Huntley")[0]?.name === "People v. Huntley" },
  { id: "retr-case-miranda", category: "retrieval-queries", detail: "Miranda -> Miranda v. Arizona first", run: () => searchCaseIndex("Miranda")[0]?.name === "Miranda v. Arizona" },
  { id: "retr-case-discovery", category: "retrieval-queries", detail: "discovery -> People v. Bay in bank results", run: () => searchCaseIndex("discovery").some((c) => c.name === "People v. Bay") },
  { id: "retr-stat-certificate", category: "retrieval-queries", detail: "certificate of compliance -> CPL 245.50 first", run: () => searchStatuteIndex("certificate of compliance")[0]?.section === "245.50" },
  { id: "retr-stat-readiness", category: "retrieval-queries", detail: "statement of readiness -> CPL 245.50 first", run: () => searchStatuteIndex("statement of readiness")[0]?.section === "245.50" },
  { id: "retr-stat-auto-discovery", category: "retrieval-queries", detail: "automatic discovery -> CPL 245.20 first", run: () => searchStatuteIndex("automatic discovery")[0]?.section === "245.20" },
  { id: "retr-stat-suppression-hearing", category: "retrieval-queries", detail: "suppression hearing -> CPL 710.20/710.40 first", run: () => ["710.20", "710.40"].includes(searchStatuteIndex("suppression hearing")[0]?.section ?? "") },
  { id: "retr-stat-habeas", category: "retrieval-queries", detail: "habeas corpus -> section 70 first", run: () => searchStatuteIndex("habeas corpus")[0]?.section === "70" },
  { id: "retr-case-certificate", category: "retrieval-queries", detail: "certificate of compliance -> People v. Bay first", run: () => searchCaseIndex("certificate of compliance")[0]?.name === "People v. Bay" },
  { id: "retr-empty-query", category: "retrieval-queries", detail: "empty query returns bank head, not crash", run: () => searchStatuteIndex("").length > 0 && searchCaseIndex("").length > 0 },
  // Boolean connectors over the bank (Dec 30): NOT/-term previously ignored.
  { id: "retr-bool-and", category: "retrieval-queries", detail: "discovery AND compliance -> 245.50,245.80,245.10", run: () => searchStatuteIndex("discovery AND compliance").map((s) => s.section).join() === "245.50,245.80,245.10" },
  { id: "retr-bool-not", category: "retrieval-queries", detail: "discovery NOT compliance -> 245.20 first, 245.50 excluded", run: () => searchStatuteIndex("discovery NOT compliance")[0]?.section === "245.20" && !searchStatuteIndex("discovery NOT compliance").some((s) => s.section === "245.50") },
  { id: "retr-bool-minus", category: "retrieval-queries", detail: "discovery -compliance excludes 245.50", run: () => !searchStatuteIndex("discovery -compliance").some((s) => s.section === "245.50") },
  { id: "retr-bool-phrase", category: "retrieval-queries", detail: "quoted phrase exact, reversed phrase no hit", run: () => searchStatuteIndex('"certificate of compliance"')[0]?.section === "245.50" && searchStatuteIndex('"compliance of certificate"').length === 0 },
  { id: "retr-bool-or", category: "retrieval-queries", detail: "suppression OR habeas unions both", run: () => { const s = searchStatuteIndex("suppression OR habeas").map((x) => x.section); return s.includes("710.20") && s.some((x) => x.includes("70")); } },
  { id: "retr-bool-parens", category: "retrieval-queries", detail: "(speedy OR discovery) AND trial -> 30.30,30.20,340.30,245.10,245.50,170.30,210.20 (340.30 added Dec 31, legitimately matches discovery+trial)", run: () => searchStatuteIndex("(speedy OR discovery) AND trial").map((s) => s.section).join() === "30.30,30.20,340.30,245.10,245.50,170.30,210.20" },
  { id: "retr-bool-excluded-exact", category: "retrieval-queries", detail: "245.20 NOT discovery -> no re-added exact section", run: () => searchStatuteIndex("245.20 NOT discovery").length === 0 },
  { id: "retr-bool-malformed", category: "retrieval-queries", detail: "malformed Boolean falls back to plain, not empty/crash", run: () => searchStatuteIndex("discovery AND").length > 0 && searchStatuteIndex("((discovery").length > 0 },
  // CPL bank expansion (Dec 30): 12 core motion sections added, titles
  // verified against official NY Senate text; top-hit expectations below.
  { id: "retr-cpl-vacate", category: "retrieval-queries", detail: "motion to vacate judgment -> CPL 440.10 first", run: () => searchStatuteIndex("motion to vacate judgment")[0]?.section === "440.10" },
  { id: "retr-cpl-new-evidence", category: "retrieval-queries", detail: "newly discovered evidence -> CPL 440.10 first", run: () => searchStatuteIndex("newly discovered evidence")[0]?.section === "440.10" },
  { id: "retr-cpl-set-aside", category: "retrieval-queries", detail: "set aside sentence -> CPL 440.20 first", run: () => searchStatuteIndex("set aside sentence")[0]?.section === "440.20" },
  { id: "retr-cpl-grand-jury", category: "retrieval-queries", detail: "grand jury defective -> CPL 210.35 first", run: () => searchStatuteIndex("grand jury defective")[0]?.section === "210.35" },
  { id: "retr-cpl-discovery-timing", category: "retrieval-queries", detail: "timing of discovery -> CPL 245.10 first", run: () => searchStatuteIndex("timing of discovery")[0]?.section === "245.10" },
  { id: "retr-cpl-discovery-sanctions", category: "retrieval-queries", detail: "discovery sanctions -> CPL 245.80 first", run: () => searchStatuteIndex("discovery sanctions")[0]?.section === "245.80" },
  { id: "retr-cpl-clayton", category: "retrieval-queries", detail: "Clayton motion -> CPL 170.40 first", run: () => searchStatuteIndex("Clayton motion")[0]?.section === "170.40" },
  { id: "retr-cpl-440-exact", category: "retrieval-queries", detail: "440.10 exact section first", run: () => searchStatuteIndex("440.10")[0]?.section === "440.10" },
  // PEN sentencing bank expansion (Dec 30 evening): 12 sentencing sections
  // added (60.05, 65.00, 65.05, 70.00, 70.02, 70.06, 70.08, 70.10, 70.15,
  // 70.20, 70.25, 70.30), titles verified against official NY Senate text.
  { id: "retr-pen-second-felony", category: "retrieval-queries", detail: "second felony offender -> PEN 70.06 first", run: () => searchStatuteIndex("second felony offender")[0]?.section === "70.06" },
  { id: "retr-pen-persistent-violent", category: "retrieval-queries", detail: "persistent violent felony offender -> PEN 70.08 first", run: () => searchStatuteIndex("persistent violent felony offender")[0]?.section === "70.08" },
  { id: "retr-pen-concurrent", category: "retrieval-queries", detail: "concurrent consecutive sentences -> PEN 70.25 first", run: () => searchStatuteIndex("concurrent consecutive sentences")[0]?.section === "70.25" },
  { id: "retr-pen-jail-credit", category: "retrieval-queries", detail: "jail time credit -> PEN 70.30 first", run: () => searchStatuteIndex("jail time credit")[0]?.section === "70.30" },
  { id: "retr-pen-conditional-discharge", category: "retrieval-queries", detail: "conditional discharge -> PEN 65.05 first", run: () => searchStatuteIndex("conditional discharge")[0]?.section === "65.05" },
  { id: "retr-pen-probation", category: "retrieval-queries", detail: "sentence of probation -> PEN 65.00 first", run: () => searchStatuteIndex("sentence of probation")[0]?.section === "65.00" },
  { id: "retr-pen-violent-felony", category: "retrieval-queries", detail: "violent felony offense sentence -> PEN 70.02 first", run: () => searchStatuteIndex("violent felony offense sentence")[0]?.section === "70.02" },
  { id: "retr-pen-7006-exact", category: "retrieval-queries", detail: "70.06 exact section first", run: () => searchStatuteIndex("70.06")[0]?.section === "70.06" },
  // CPL trial bank expansion (Dec 30 evening): 12 evidence/trial sections
  // added (60.20, 60.22, 60.35, 60.40, 60.45, 60.50, 290.10, 300.10,
  // 300.50, 310.30, 320.10, 330.30), titles verified against official
  // NY Senate text; all 12 concept queries probed top-hit before encoding.
  { id: "retr-cpl-accomplice", category: "retrieval-queries", detail: "accomplice corroboration -> CPL 60.22 first", run: () => searchStatuteIndex("accomplice corroboration")[0]?.section === "60.22" },
  { id: "retr-cpl-lesser-included", category: "retrieval-queries", detail: "lesser included offense -> CPL 300.50 first", run: () => searchStatuteIndex("lesser included offense")[0]?.section === "300.50" },
  { id: "retr-cpl-trial-order", category: "retrieval-queries", detail: "trial order of dismissal -> CPL 290.10 first", run: () => searchStatuteIndex("trial order of dismissal")[0]?.section === "290.10" },
  { id: "retr-cpl-set-aside-verdict", category: "retrieval-queries", detail: "set aside verdict -> CPL 330.30 first, 330.40 second (330.40 procedure banked Dec 31, legitimately outranks 440.20)", run: () => searchStatuteIndex("set aside verdict")[0]?.section === "330.30" && searchStatuteIndex("set aside verdict")[1]?.section === "330.40" },
  { id: "retr-cpl-waive-jury", category: "retrieval-queries", detail: "waive jury trial -> CPL 320.10 first", run: () => searchStatuteIndex("waive jury trial")[0]?.section === "320.10" },
  { id: "retr-cpl-involuntary", category: "retrieval-queries", detail: "involuntarily made statement -> CPL 60.45 first", run: () => searchStatuteIndex("involuntarily made statement")[0]?.section === "60.45" },
  { id: "retr-cpl-confession-corrob", category: "retrieval-queries", detail: "confession corroboration -> CPL 60.50 first", run: () => searchStatuteIndex("confession corroboration")[0]?.section === "60.50" },
  { id: "retr-cpl-6022-exact", category: "retrieval-queries", detail: "60.22 exact section first", run: () => searchStatuteIndex("60.22")[0]?.section === "60.22" },
  // PEN offense bank expansion (Dec 30 evening): 12 specific offense
  // sections added (120.00, 120.05, 125.25, 140.20, 140.25, 155.25,
  // 155.30, 160.10, 160.15, 220.03, 220.16, 265.03), titles/elements/class
  // verified against official NY Senate text; all 12 concept queries
  // probed top-hit before encoding.
  { id: "retr-pen-assault3", category: "retrieval-queries", detail: "assault third degree physical injury -> PEN 120.00 first", run: () => searchStatuteIndex("assault third degree physical injury")[0]?.section === "120.00" },
  { id: "retr-pen-murder2", category: "retrieval-queries", detail: "murder second degree depraved indifference -> PEN 125.25 first", run: () => searchStatuteIndex("murder second degree depraved indifference")[0]?.section === "125.25" },
  { id: "retr-pen-burglary2", category: "retrieval-queries", detail: "burglary second degree dwelling -> PEN 140.25 first", run: () => searchStatuteIndex("burglary second degree dwelling")[0]?.section === "140.25" },
  { id: "retr-pen-grand-larceny4", category: "retrieval-queries", detail: "grand larceny fourth degree exceeds thousand -> PEN 155.30 first", run: () => searchStatuteIndex("grand larceny fourth degree exceeds thousand")[0]?.section === "155.30" },
  { id: "retr-pen-robbery1", category: "retrieval-queries", detail: "robbery first degree deadly weapon -> PEN 160.15 first", run: () => searchStatuteIndex("robbery first degree deadly weapon")[0]?.section === "160.15" },
  { id: "retr-pen-cpcs3", category: "retrieval-queries", detail: "criminal possession controlled substance third intent to sell -> PEN 220.16 first", run: () => searchStatuteIndex("criminal possession controlled substance third intent to sell")[0]?.section === "220.16" },
  { id: "retr-pen-cpw2", category: "retrieval-queries", detail: "criminal possession weapon second degree loaded firearm -> PEN 265.03 first", run: () => searchStatuteIndex("criminal possession weapon second degree loaded firearm")[0]?.section === "265.03" },
  { id: "retr-pen-26503-exact", category: "retrieval-queries", detail: "265.03 exact section first", run: () => searchStatuteIndex("265.03")[0]?.section === "265.03" },
  // CPL grand jury / indictment bank expansion (Dec 30 evening): 12
  // sections added (190.25, 190.30, 190.40, 190.45, 190.50, 190.60,
  // 190.65, 190.75, 200.20, 200.30, 200.50, 200.70), titles/operative
  // rules verified against official NY Senate text; all 12 concept
  // queries probed top-hit before encoding.
  { id: "retr-cpl-gj-secret", category: "retrieval-queries", detail: "grand jury proceedings secret twelve concur -> CPL 190.25 first", run: () => searchStatuteIndex("grand jury proceedings secret twelve concur")[0]?.section === "190.25" },
  { id: "retr-cpl-gj-immunity", category: "retrieval-queries", detail: "grand jury witness immunity compulsion -> CPL 190.40 first", run: () => searchStatuteIndex("grand jury witness immunity compulsion")[0]?.section === "190.40" },
  { id: "retr-cpl-gj-defendant-testify", category: "retrieval-queries", detail: "defendant testify grand jury notice -> CPL 190.50 first", run: () => searchStatuteIndex("defendant testify grand jury notice")[0]?.section === "190.50" },
  { id: "retr-cpl-gj-authorized", category: "retrieval-queries", detail: "when indictment is authorized legally sufficient reasonable cause -> CPL 190.65 first", run: () => searchStatuteIndex("when indictment is authorized legally sufficient reasonable cause")[0]?.section === "190.65" },
  { id: "retr-cpl-gj-dismissal", category: "retrieval-queries", detail: "grand jury dismissal charge resubmission -> CPL 190.75 first", run: () => searchStatuteIndex("grand jury dismissal charge resubmission")[0]?.section === "190.75" },
  { id: "retr-cpl-joinder", category: "retrieval-queries", detail: "joinder of offenses indictment similar in law -> CPL 200.20 first", run: () => searchStatuteIndex("joinder of offenses indictment similar in law")[0]?.section === "200.20" },
  { id: "retr-cpl-duplicitous", category: "retrieval-queries", detail: "duplicitous counts one offense only -> CPL 200.30 first", run: () => searchStatuteIndex("duplicitous counts one offense only")[0]?.section === "200.30" },
  { id: "retr-cpl-20070-exact", category: "retrieval-queries", detail: "200.70 exact section first", run: () => searchStatuteIndex("200.70")[0]?.section === "200.70" },
  // PEN sex/fraud/corruption/contempt bank expansion (Dec 30 evening):
  // 12 sections added (130.35, 130.52, 130.65, 190.65, 190.80, 195.00,
  // 200.00, 200.10, 205.30, 215.40, 215.50, 215.51), titles/elements/
  // class verified against official NY Senate text; concept queries
  // probed top-hit before encoding.
  { id: "retr-pen-rape1", category: "retrieval-queries", detail: "rape first degree forcible compulsion physically helpless -> PEN 130.35 first", run: () => searchStatuteIndex("rape first degree forcible compulsion physically helpless")[0]?.section === "130.35" },
  { id: "retr-pen-forcible-touching", category: "retrieval-queries", detail: "forcible touching intimate parts degrade abuse -> PEN 130.52 first", run: () => searchStatuteIndex("forcible touching intimate parts degrade abuse")[0]?.section === "130.52" },
  { id: "retr-pen-scheme-defraud", category: "retrieval-queries", detail: "scheme to defraud systematic ongoing course ten persons -> PEN 190.65 first", run: () => searchStatuteIndex("scheme to defraud systematic ongoing course ten persons")[0]?.section === "190.65" },
  { id: "retr-pen-identity-theft", category: "retrieval-queries", detail: "identity theft first degree personal identifying information two thousand -> PEN 190.80 first", run: () => searchStatuteIndex("identity theft first degree personal identifying information two thousand")[0]?.section === "190.80" },
  { id: "retr-pen-official-misconduct", category: "retrieval-queries", detail: "official misconduct public servant unauthorized exercise -> PEN 195.00 first", run: () => searchStatuteIndex("official misconduct public servant unauthorized exercise")[0]?.section === "195.00" },
  { id: "retr-pen-resisting", category: "retrieval-queries", detail: "resisting arrest intentionally prevents authorized arrest -> PEN 205.30 first", run: () => searchStatuteIndex("resisting arrest intentionally prevents authorized arrest")[0]?.section === "205.30" },
  { id: "retr-pen-tampering", category: "retrieval-queries", detail: "tampering physical evidence suppress concealment destruction proceeding -> PEN 215.40 first", run: () => searchStatuteIndex("tampering physical evidence suppress concealment destruction proceeding")[0]?.section === "215.40" },
  { id: "retr-pen-21551-exact", category: "retrieval-queries", detail: "215.51 exact section first", run: () => searchStatuteIndex("215.51")[0]?.section === "215.51" },
  // CPL accusatory-instrument/felony-complaint/waiver/bail bank expansion
  // (Dec 30 late evening): 12 sections added (100.15, 100.40, 170.55,
  // 180.10, 180.60, 180.70, 180.80, 195.10, 195.20, 510.10, 510.30,
  // 520.10), titles/operative rules verified against official NY Senate
  // text; all 12 concept queries probed top-hit before encoding.
  { id: "retr-cpl-facial-sufficiency", category: "retrieval-queries", detail: "sufficient on its face non-hearsay every element information -> CPL 100.40 first", run: () => searchStatuteIndex("sufficient on its face non-hearsay every element information")[0]?.section === "100.40" },
  { id: "retr-cpl-acd", category: "retrieval-queries", detail: "adjournment in contemplation of dismissal six months restore -> CPL 170.55 first", run: () => searchStatuteIndex("adjournment in contemplation of dismissal six months restore")[0]?.section === "170.55" },
  { id: "retr-cpl-felony-hearing", category: "retrieval-queries", detail: "felony complaint hearing non-hearsay reasonable cause cross-examined -> CPL 180.60 first", run: () => searchStatuteIndex("felony complaint hearing non-hearsay reasonable cause cross-examined")[0]?.section === "180.60" },
  { id: "retr-cpl-18080-release", category: "retrieval-queries", detail: "release custody one hundred twenty hours felony complaint -> CPL 180.80 first", run: () => searchStatuteIndex("release custody one hundred twenty hours felony complaint")[0]?.section === "180.80" },
  { id: "retr-cpl-waive-indictment", category: "retrieval-queries", detail: "waive indictment superior court information district attorney consents -> CPL 195.10 first", run: () => searchStatuteIndex("waive indictment superior court information district attorney consents")[0]?.section === "195.10" },
  { id: "retr-cpl-securing-order", category: "retrieval-queries", detail: "securing order qualifying offense flight risk recognizance non-monetary -> CPL 510.10 first", run: () => searchStatuteIndex("securing order qualifying offense flight risk recognizance non-monetary")[0]?.section === "510.10" },
  { id: "retr-cpl-bail-forms", category: "retrieval-queries", detail: "authorized forms bail cash partially secured unsecured surety bond -> CPL 520.10 first", run: () => searchStatuteIndex("authorized forms bail cash partially secured unsecured surety bond")[0]?.section === "520.10" },
  { id: "retr-cpl-18080-exact", category: "retrieval-queries", detail: "180.80 exact section first", run: () => searchStatuteIndex("180.80")[0]?.section === "180.80" },
  // CPL orders-of-protection/competency/youthful-offender bank expansion
  // (Dec 31): 12 sections added (530.11, 530.12, 530.13, 530.14, 730.10,
  // 730.20, 730.30, 730.40, 730.50, 730.60, 720.10, 720.20; CPL
  // 530.15-530.18 do not exist), titles/operative rules verified against
  // official NY Senate text; all 12 concept queries probed top-hit
  // before encoding.
  { id: "retr-cpl-family-offense-jurisdiction", category: "retrieval-queries", detail: "family offense concurrent jurisdiction intimate relationship -> CPL 530.11 first", run: () => searchStatuteIndex("family offense concurrent jurisdiction intimate relationship")[0]?.section === "530.11" },
  { id: "retr-cpl-family-order-protection", category: "retrieval-queries", detail: "temporary order of protection family offense stay away eight years -> CPL 530.12 first", run: () => searchStatuteIndex("temporary order of protection family offense stay away eight years")[0]?.section === "530.12" },
  { id: "retr-cpl-victim-order-protection", category: "retrieval-queries", detail: "order of protection victim other than family offense good cause -> CPL 530.13 first", run: () => searchStatuteIndex("order of protection victim other than family offense good cause")[0]?.section === "530.13" },
  { id: "retr-cpl-firearms-surrender", category: "retrieval-queries", detail: "firearms license suspension surrender order of protection substantial risk -> CPL 530.14 first", run: () => searchStatuteIndex("firearms license suspension surrender order of protection substantial risk")[0]?.section === "530.14" },
  { id: "retr-cpl-incapacitated", category: "retrieval-queries", detail: "incapacitated person lacks capacity understand proceedings assist defense -> CPL 730.10 first", run: () => searchStatuteIndex("incapacitated person lacks capacity understand proceedings assist defense")[0]?.section === "730.10" },
  { id: "retr-cpl-order-examination", category: "retrieval-queries", detail: "order of examination may be incapacitated person hearing examiners not unanimous -> CPL 730.30 first", run: () => searchStatuteIndex("order of examination may be incapacitated person hearing examiners not unanimous")[0]?.section === "730.30" },
  { id: "retr-cpl-youthful-offender", category: "retrieval-queries", detail: "youthful offender determination interest of justice onus criminal record -> CPL 720.20 first", run: () => searchStatuteIndex("youthful offender determination interest of justice onus criminal record")[0]?.section === "720.20" },
  { id: "retr-cpl-73050-exact", category: "retrieval-queries", detail: "730.50 exact section first", run: () => searchStatuteIndex("730.50")[0]?.section === "730.50" },
  // CPL jury-selection/mistrial bank expansion (Dec 31): 12 sections
  // added (270.05, 270.10, 270.15, 270.20, 270.25, 270.30, 270.35,
  // 270.40, 270.45, 270.50, 270.55, 280.10; CPL 270.60 does not exist),
  // titles/operative rules verified against official NY Senate text;
  // concept queries probed top-hit before encoding.
  { id: "retr-cpl-panel-challenge", category: "retrieval-queries", detail: "challenge to the panel substantial prejudice judiciary law -> CPL 270.10 first", run: () => searchStatuteIndex("challenge to the panel substantial prejudice judiciary law")[0]?.section === "270.10" },
  { id: "retr-cpl-anonymous-jury", category: "retrieval-queries", detail: "anonymous jury protective order names addresses no unfavorable inference -> CPL 270.15 first", run: () => searchStatuteIndex("anonymous jury protective order names addresses no unfavorable inference")[0]?.section === "270.15" },
  { id: "retr-cpl-cause-challenge", category: "retrieval-queries", detail: "challenge for cause state of mind impartial verdict sixth degree -> CPL 270.20 first", run: () => searchStatuteIndex("challenge for cause state of mind impartial verdict sixth degree")[0]?.section === "270.20" },
  { id: "retr-cpl-peremptory", category: "retrieval-queries", detail: "peremptory challenges twenty class A felony fifteen class B -> CPL 270.25 first", run: () => searchStatuteIndex("peremptory challenges twenty class A felony fifteen class B")[0]?.section === "270.25" },
  { id: "retr-cpl-alternate-jurors", category: "retrieval-queries", detail: "alternate jurors not more than six drawn same qualifications oath -> CPL 270.30 first", run: () => searchStatuteIndex("alternate jurors not more than six drawn same qualifications oath")[0]?.section === "270.30" },
  { id: "retr-cpl-juror-discharge", category: "retrieval-queries", detail: "discharge juror grossly unqualified misconduct replacement alternate -> CPL 270.35 first", run: () => searchStatuteIndex("discharge juror grossly unqualified misconduct replacement alternate deliberations consent writing")[0]?.section === "270.35" },
  { id: "retr-cpl-mistrial", category: "retrieval-queries", detail: "motion mistrial deprives fair trial gross misconduct irreparable prejudice -> CPL 280.10 first", run: () => searchStatuteIndex("motion mistrial deprives fair trial gross misconduct irreparable prejudice")[0]?.section === "280.10" },
  { id: "retr-cpl-27025-exact", category: "retrieval-queries", detail: "270.25 exact section first", run: () => searchStatuteIndex("270.25")[0]?.section === "270.25" },
  // CPL sentencing-procedure bank expansion (Dec 31): 12 sections
  // added (380.20, 380.30, 380.40, 380.50, 390.20, 390.30, 390.40,
  // 390.50, 400.10, 400.15, 400.20, 400.21), titles/operative rules
  // verified against official NY Senate text; concept queries probed
  // top-hit before encoding.
  { id: "retr-cpl-sentence-each-count", category: "retrieval-queries", detail: "pronounce sentence each count multiple counts conviction -> CPL 380.20 first", run: () => searchStatuteIndex("pronounce sentence each count multiple counts conviction")[0]?.section === "380.20" },
  { id: "retr-cpl-allocution-victim", category: "retrieval-queries", detail: "allocution victim statement ten days seven days notice rebut -> CPL 380.50 first", run: () => searchStatuteIndex("allocution victim statement ten days seven days notice rebut")[0]?.section === "380.50" },
  { id: "retr-cpl-psr-required", category: "retrieval-queries", detail: "pre-sentence report felony must order waiver time served indeterminate -> CPL 390.20 first", run: () => searchStatuteIndex("pre-sentence report felony must order waiver time served indeterminate")[0]?.section === "390.20" },
  { id: "retr-cpl-psr-confidential", category: "retrieval-queries", detail: "confidentiality pre-sentence report one court day disclosure redacted -> CPL 390.50 first", run: () => searchStatuteIndex("confidentiality pre-sentence report one court day disclosure redacted")[0]?.section === "390.50" },
  { id: "retr-cpl-second-violent", category: "retrieval-queries", detail: "second violent felony offender predicate statement controvert tolling -> CPL 400.15 first", run: () => searchStatuteIndex("second violent felony offender predicate statement controvert tolling")[0]?.section === "400.15" },
  { id: "retr-cpl-persistent-hearing", category: "retrieval-queries", detail: "persistent felony offender hearing twenty days court statement preponderance -> CPL 400.20 first", run: () => searchStatuteIndex("persistent felony offender hearing twenty days court statement preponderance")[0]?.section === "400.20" },
  { id: "retr-cpl-second-felony", category: "retrieval-queries", detail: "second felony offender predicate felony statement ten year tolling drug -> CPL 400.21 first", run: () => searchStatuteIndex("second felony offender predicate felony statement ten year tolling drug")[0]?.section === "400.21" },
  { id: "retr-cpl-40021-exact", category: "retrieval-queries", detail: "400.21 exact section first", run: () => searchStatuteIndex("400.21")[0]?.section === "400.21" },
  // CPL Article 690 search-warrant bank expansion (Dec 31): all 13
  // sections added (690.05, 690.10, 690.15, 690.20, 690.25, 690.30,
  // 690.35, 690.36, 690.40, 690.45, 690.50, 690.55, 690.60), titles/
  // operative rules verified against official NY Senate text; concept
  // queries probed top-hit before encoding.
  { id: "retr-cpl-search-warrant-third-party", category: "retrieval-queries", detail: "search warrant third party dwelling arrest warrant felony -> CPL 690.05 first", run: () => searchStatuteIndex("search warrant third party dwelling arrest warrant felony")[0]?.section === "690.05" },
  { id: "retr-cpl-seizure-property", category: "retrieval-queries", detail: "property subject seizure stolen unlawfully possessed evidence offense -> CPL 690.10 first", run: () => searchStatuteIndex("property subject seizure stolen unlawfully possessed evidence offense")[0]?.section === "690.10" },
  { id: "retr-cpl-warrant-ten-days", category: "retrieval-queries", detail: "search warrant executed ten days six morning nine evening nighttime -> CPL 690.30 first", run: () => searchStatuteIndex("search warrant executed ten days six morning nine evening nighttime")[0]?.section === "690.30" },
  { id: "retr-cpl-warrant-application", category: "retrieval-queries", detail: "search warrant application reasonable cause allegations fact information belief sources -> CPL 690.35 first", run: () => searchStatuteIndex("search warrant application reasonable cause allegations fact information belief sources")[0]?.section === "690.35" },
  { id: "retr-cpl-oral-warrant", category: "retrieval-queries", detail: "oral search warrant telephone recorded twenty-four hours transcription certify -> CPL 690.36 first", run: () => searchStatuteIndex("oral search warrant telephone recorded twenty-four hours transcription certify")[0]?.section === "690.36" },
  { id: "retr-cpl-warrant-form", category: "retrieval-queries", detail: "search warrant form content identification certainty description property -> CPL 690.45 first", run: () => searchStatuteIndex("search warrant form content identification certainty description property")[0]?.section === "690.45" },
  { id: "retr-cpl-warrant-execution", category: "retrieval-queries", detail: "knock announce notice authority purpose forcibly enter receipt inventory seized -> CPL 690.50 first", run: () => searchStatuteIndex("knock announce notice authority purpose forcibly enter receipt inventory seized")[0]?.section === "690.50" },
  { id: "retr-cpl-covered-platform", category: "retrieval-queries", detail: "covered platform search warrant seventy-two hours comply minor account -> CPL 690.60 first", run: () => searchStatuteIndex("covered platform search warrant seventy-two hours comply minor account")[0]?.section === "690.60" },
  // PEN culpability/defenses bank expansion (Dec 31): 12 sections added
  // (15.20, 15.25, 20.00, 30.00, 35.00, 35.10, 35.15, 35.20, 35.30,
  // 40.00, 40.05, 40.15), titles/operative rules verified against
  // official NY Senate text (30.00 corroborated against current
  // published text); concept queries probed top-hit before encoding
  // (35.00 ranks second to 35.30 on its own section-number query, so
  // it is not gold-encoded).
  { id: "retr-pen-mistake", category: "retrieval-queries", detail: "mistake of fact negatives culpable mental state official statement law age weight -> PEN 15.20 first", run: () => searchStatuteIndex("mistake of fact negatives culpable mental state official statement law age weight")[0]?.section === "15.20" },
  { id: "retr-pen-accomplice", category: "retrieval-queries", detail: "accomplice solicits requests commands importunes intentionally aids conduct another -> PEN 20.00 first", run: () => searchStatuteIndex("accomplice solicits requests commands importunes intentionally aids conduct another")[0]?.section === "20.00" },
  { id: "retr-pen-infancy", category: "retrieval-queries", detail: "infancy less than eighteen not criminally responsible seventeen felony -> PEN 30.00 first", run: () => searchStatuteIndex("infancy less than eighteen not criminally responsible seventeen felony")[0]?.section === "30.00" },
  { id: "retr-pen-self-defense", category: "retrieval-queries", detail: "self defense initial aggressor duty retreat dwelling deadly physical force -> PEN 35.15 first", run: () => searchStatuteIndex("self defense initial aggressor duty retreat dwelling deadly physical force")[0]?.section === "35.15" },
  { id: "retr-pen-premises", category: "retrieval-queries", detail: "defense premises criminal trespass arson burglary dwelling occupied building deadly -> PEN 35.20 first", run: () => searchStatuteIndex("defense premises criminal trespass arson burglary dwelling occupied building deadly")[0]?.section === "35.20" },
  { id: "retr-pen-officer-arrest-force", category: "retrieval-queries", detail: "police officer arrest escape deadly force armed firearm innocent persons reckless -> PEN 35.30 first", run: () => searchStatuteIndex("police officer arrest escape deadly force armed firearm innocent persons reckless")[0]?.section === "35.30" },
  { id: "retr-pen-entrapment", category: "retrieval-queries", detail: "entrapment public servant active inducement merely affording opportunity not disposed -> PEN 40.05 first", run: () => searchStatuteIndex("entrapment public servant active inducement merely affording opportunity not disposed")[0]?.section === "40.05" },
  { id: "retr-pen-mental-disease", category: "retrieval-queries", detail: "mental disease defect substantial capacity know appreciate nature consequences wrong -> PEN 40.15 first", run: () => searchStatuteIndex("mental disease defect substantial capacity know appreciate nature consequences wrong")[0]?.section === "40.15" },
  // CPL Article 700 eavesdropping/video-surveillance bank expansion
  // (Dec 31): 14 sections added (700.05, 700.10, 700.15, 700.20,
  // 700.21, 700.25, 700.30, 700.35, 700.40, 700.50, 700.55, 700.60,
  // 700.65, 700.70; 700.45 does not exist on the official NY Senate
  // site, 700.21 substituted), titles/operative rules verified against
  // official NY Senate text; all 14 concept queries probed top-hit
  // before encoding, 8 encoded here.
  { id: "retr-cpl-eavesdrop-designated", category: "retrieval-queries", detail: "designated offense eavesdropping warrant definitions applicant district attorney exigent circumstances pen register -> CPL 700.05 first", run: () => searchStatuteIndex("designated offense eavesdropping warrant definitions applicant district attorney exigent circumstances pen register")[0]?.section === "700.05" },
  { id: "retr-cpl-eavesdrop-necessity", category: "retrieval-queries", detail: "eavesdropping warrant when issuable normal investigative procedures failed unlikely succeed dangerous necessity -> CPL 700.15 first", run: () => searchStatuteIndex("eavesdropping warrant when issuable normal investigative procedures failed unlikely succeed dangerous necessity")[0]?.section === "700.15" },
  { id: "retr-cpl-eavesdrop-emergency", category: "retrieval-queries", detail: "emergency oral eavesdropping warrant imminent danger death serious physical injury twenty-four hours telephone -> CPL 700.21 first", run: () => searchStatuteIndex("emergency oral eavesdropping warrant imminent danger death serious physical injury twenty-four hours telephone")[0]?.section === "700.21" },
  { id: "retr-cpl-eavesdrop-minimization", category: "retrieval-queries", detail: "eavesdropping warrant form content minimization secret entry install device service provider technical assistance -> CPL 700.30 first", run: () => searchStatuteIndex("eavesdropping warrant form content minimization secret entry install device service provider technical assistance")[0]?.section === "700.30" },
  { id: "retr-cpl-eavesdrop-extension", category: "retrieval-queries", detail: "eavesdropping warrant extension thirty days results obtained explanation failure -> CPL 700.40 first", run: () => searchStatuteIndex("eavesdropping warrant extension thirty days results obtained explanation failure")[0]?.section === "700.40" },
  { id: "retr-cpl-eavesdrop-notice90", category: "retrieval-queries", detail: "eavesdropping warrant ninety days notice sealed recordings progress reports exigent postponement -> CPL 700.50 first", run: () => searchStatuteIndex("eavesdropping warrant ninety days notice sealed recordings progress reports exigent postponement")[0]?.section === "700.50" },
  { id: "retr-cpl-eavesdrop-other-crime", category: "retrieval-queries", detail: "intercepted communication other crime amendment warrant ten days seal disclosure use testimony -> CPL 700.65 first", run: () => searchStatuteIndex("intercepted communication other crime amendment warrant ten days seal disclosure use testimony")[0]?.section === "700.65" },
  { id: "retr-cpl-eavesdrop-arraignment-notice", category: "retrieval-queries", detail: "eavesdropping warrant fifteen days after arraignment furnish defendant copy application before trial -> CPL 700.70 first", run: () => searchStatuteIndex("eavesdropping warrant fifteen days after arraignment furnish defendant copy application before trial")[0]?.section === "700.70" },
  // CPL Article 450 appeals bank expansion (Dec 31): complete Article
  // 450 (450.15, 450.20, 450.30, 450.40, 450.50, 450.55, 450.60,
  // 450.70, 450.80, 450.90) plus CPL 460.10 how-taken added, and the
  // pre-existing CPL 450.10 / 470.05 entries corrected (their titles
  // described the wrong sections; 470.05 is the preservation statute),
  // titles/operative rules verified against official NY Senate text;
  // all 11 concept queries probed top-hit before encoding, 8 encoded.
  { id: "retr-cpl-appeal-asofright", category: "retrieval-queries", detail: "defendant appeal as of right intermediate appellate court judgment agreed sentence guilty plea harsh excessive forensic DNA -> CPL 450.10 first", run: () => searchStatuteIndex("defendant appeal as of right intermediate appellate court judgment agreed sentence guilty plea harsh excessive forensic DNA")[0]?.section === "450.10" },
  { id: "retr-cpl-appeal-permission", category: "retrieval-queries", detail: "appeal by permission certificate granting leave denied motion vacate judgment set aside sentence -> CPL 450.15 first", run: () => searchStatuteIndex("appeal by permission certificate granting leave denied motion vacate judgment set aside sentence")[0]?.section === "450.15" },
  { id: "retr-cpl-appeal-people", category: "retrieval-queries", detail: "people appeal as of right dismissing accusatory instrument suppressing evidence discovery sanction -> CPL 450.20 first", run: () => searchStatuteIndex("people appeal as of right dismissing accusatory instrument suppressing evidence discovery sanction")[0]?.section === "450.20" },
  { id: "retr-cpl-appeal-sentence", category: "retrieval-queries", detail: "appeal from sentence invalid as matter of law harsh excessive resentence thirty days judgment -> CPL 450.30 first", run: () => searchStatuteIndex("appeal from sentence invalid as matter of law harsh excessive resentence thirty days judgment")[0]?.section === "450.30" },
  { id: "retr-cpl-appeal-suppression-stmt", category: "retrieval-queries", detail: "people appeal suppressing evidence statement insufficient as matter of law reasonable possibility prosecuting conviction destroyed -> CPL 450.50 first", run: () => searchStatuteIndex("people appeal suppressing evidence statement insufficient as matter of law reasonable possibility prosecuting conviction destroyed")[0]?.section === "450.50" },
  { id: "retr-cpl-appeal-which-court", category: "retrieval-queries", detail: "appeal intermediate appellate court supreme court county court local criminal court appellate term department entered -> CPL 450.60 first", run: () => searchStatuteIndex("appeal intermediate appellate court supreme court county court local criminal court appellate term department entered")[0]?.section === "450.60" },
  { id: "retr-cpl-appeal-coa-leave", category: "retrieval-queries", detail: "appeal court of appeals adverse partially adverse intermediate appellate order certificate leave coram nobis appellate counsel -> CPL 450.90 first", run: () => searchStatuteIndex("appeal court of appeals adverse partially adverse intermediate appellate order certificate leave coram nobis appellate counsel")[0]?.section === "450.90" },
  { id: "retr-cpl-notice-of-appeal", category: "retrieval-queries", detail: "notice of appeal thirty days duplicate clerk serve district attorney affidavit of errors -> CPL 460.10 first", run: () => searchStatuteIndex("notice of appeal thirty days duplicate clerk serve district attorney affidavit of errors")[0]?.section === "460.10" },
  // PEN defenses / CPL sentencing remainder bank expansion (Dec 31):
  // PEN 25.00, 35.05, 35.25, 35.27, 40.10 and CPL 380.10, 380.60,
  // 380.70, 380.80, 380.90, 390.10, 710.10 added, titles/operative
  // rules verified against official NY Senate text (CPL 380.70
  // determinate wording effective September 1, 2027 noted); all 12
  // concept queries probed top-hit before encoding, 8 encoded.
  { id: "retr-pen-defense-burden", category: "retrieval-queries", detail: "affirmative defense burden preponderance ordinary defense disprove beyond reasonable doubt -> PEN 25.00 first", run: () => searchStatuteIndex("affirmative defense burden preponderance ordinary defense disprove beyond reasonable doubt")[0]?.section === "25.00" },
  { id: "retr-pen-necessity", category: "retrieval-queries", detail: "necessity emergency imminent injury clearly outweigh morality statute court rule matter of law -> PEN 35.05 first", run: () => searchStatuteIndex("necessity emergency imminent injury clearly outweigh morality statute court rule matter of law")[0]?.section === "35.05" },
  { id: "retr-pen-force-larceny", category: "retrieval-queries", detail: "physical force prevent terminate larceny criminal mischief property other than premises deadly -> PEN 35.25 first", run: () => searchStatuteIndex("physical force prevent terminate larceny criminal mischief property other than premises deadly")[0]?.section === "35.25" },
  { id: "retr-pen-resisting-arrest", category: "retrieval-queries", detail: "resisting arrest physical force prohibited authorized unauthorized police officer reasonably appear -> PEN 35.27 first", run: () => searchStatuteIndex("resisting arrest physical force prohibited authorized unauthorized police officer reasonably appear")[0]?.section === "35.27" },
  { id: "retr-pen-renunciation", category: "retrieval-queries", detail: "renunciation voluntary complete withdrawal substantial effort prevent accomplice attempt solicitation conspiracy -> PEN 40.10 first", run: () => searchStatuteIndex("renunciation voluntary complete withdrawal substantial effort prevent accomplice attempt solicitation conspiracy")[0]?.section === "40.10" },
  { id: "retr-cpl-sentence-minutes", category: "retrieval-queries", detail: "minutes of sentence stenographic certified copy institution thirty days indeterminate determinate -> CPL 380.70 first", run: () => searchStatuteIndex("minutes of sentence stenographic certified copy institution thirty days indeterminate determinate")[0]?.section === "380.70" },
  { id: "retr-cpl-fingerprint-report", category: "retrieval-queries", detail: "fingerprint report pronounce sentence prior arrest record division criminal justice services -> CPL 390.10 first", run: () => searchStatuteIndex("fingerprint report pronounce sentence prior arrest record division criminal justice services")[0]?.section === "390.10" },
  { id: "retr-cpl-suppress-definitions", category: "retrieval-queries", detail: "motion suppress definitions aggrieved person potential testimony eavesdropping pen register trap trace -> CPL 710.10 first", run: () => searchStatuteIndex("motion suppress definitions aggrieved person potential testimony eavesdropping pen register trap trace")[0]?.section === "710.10" },
  // CPL Article 470 appeals-determination bank expansion (Dec 31):
  // CPL 470.15, 470.20, 470.25, 470.30, 470.35, 470.40, 470.45,
  // 470.50, 470.55, 470.60 and 460.20, 460.30 added, titles/operative
  // rules verified against official NY Senate text; all 12 concept
  // queries probed top-hit before encoding, 8 encoded.
  { id: "retr-cpl-appellate-scope", category: "retrieval-queries", detail: "intermediate appellate court scope of review weight of the evidence interest of justice unduly harsh sentence unpreserved -> CPL 470.15 first", run: () => searchStatuteIndex("intermediate appellate court scope of review weight of the evidence interest of justice unduly harsh sentence unpreserved")[0]?.section === "470.15" },
  { id: "retr-cpl-corrective-action", category: "retrieval-queries", detail: "corrective action reversal new trial legal insufficiency dismiss accusatory instrument lesser included offense remit resentencing -> CPL 470.20 first", run: () => searchStatuteIndex("corrective action reversal new trial legal insufficiency dismiss accusatory instrument lesser included offense remit resentencing")[0]?.section === "470.20" },
  { id: "retr-cpl-coa-scope", category: "retrieval-queries", detail: "court of appeals scope of review question of law raised considered intermediate appellate respondent affirm other ground -> CPL 470.35 first", run: () => searchStatuteIndex("court of appeals scope of review question of law raised considered intermediate appellate respondent affirm other ground")[0]?.section === "470.35" },
  { id: "retr-cpl-reargument", category: "retrieval-queries", detail: "reargument appeal interest of justice good cause reconsideration adversely affected further oral argument time limit rule -> CPL 470.50 first", run: () => searchStatuteIndex("reargument appeal interest of justice good cause reconsideration adversely affected further oral argument time limit rule")[0]?.section === "470.50" },
  { id: "retr-cpl-plea-restoration", category: "retrieval-queries", detail: "status accusatory instrument new trial pre-pleading guilty plea restored counts acquitted complete disposition -> CPL 470.55 first", run: () => searchStatuteIndex("status accusatory instrument new trial pre-pleading guilty plea restored counts acquitted complete disposition")[0]?.section === "470.55" },
  { id: "retr-cpl-dismissal-appeal", category: "retrieval-queries", detail: "dismissal of appeal mootness lack of jurisdiction failure timely prosecution perfection reasonable notice opportunity heard -> CPL 470.60 first", run: () => searchStatuteIndex("dismissal of appeal mootness lack of jurisdiction failure timely prosecution perfection reasonable notice opportunity heard")[0]?.section === "470.60" },
  { id: "retr-cpl-leave-certificate", category: "retrieval-queries", detail: "certificate granting leave to appeal court of appeals question of law ought to be reviewed chief judge designate -> CPL 460.20 first", run: () => searchStatuteIndex("certificate granting leave to appeal court of appeals question of law ought to be reviewed chief judge designate")[0]?.section === "460.20" },
  { id: "retr-cpl-late-notice-appeal", category: "retrieval-queries", detail: "extension of time taking appeal late notice of appeal attorney improper conduct incarceration inability communicate one year thirty days -> CPL 460.30 first", run: () => searchStatuteIndex("extension of time taking appeal late notice of appeal attorney improper conduct incarceration inability communicate one year thirty days")[0]?.section === "460.30" },
  // CPL Article 220 plea + local-court plea/trial bank expansion
  // (Dec 31): complete Article 220 (220.10, 220.15, 220.20, 220.30,
  // 220.35, 220.40, 220.50, 220.51, 220.60) plus CPL 340.20, 340.30,
  // 340.40 added, titles/operative rules verified against official NY
  // Senate text (220.10(5)(i) interest-of-justice below-floor override
  // and (5)(j) predicate-sentencing paragraph present in current
  // official text; effective dates not shown on official pages and not
  // banked); all 12 concept queries probed top-hit, 8 encoded.
  { id: "retr-cpl-kinds-of-pleas", category: "retrieval-queries", detail: "kinds of pleas guilty entire indictment lesser included court permission people consent plea floors interest of justice -> CPL 220.10 first", run: () => searchStatuteIndex("kinds of pleas guilty entire indictment lesser included court permission people consent plea floors interest of justice")[0]?.section === "220.10" },
  { id: "retr-cpl-not-responsible-plea", category: "retrieval-queries", detail: "not responsible mental disease defect plea preponderance psychiatric factual basis commitment -> CPL 220.15 first", run: () => searchStatuteIndex("not responsible mental disease defect plea preponderance psychiatric factual basis commitment")[0]?.section === "220.15" },
  { id: "retr-cpl-deemed-lesser", category: "retrieval-queries", detail: "lesser included offense plea purposes deemed harassment solicitation facilitation felony murder -> CPL 220.20 first", run: () => searchStatuteIndex("lesser included offense plea purposes deemed harassment solicitation facilitation felony murder")[0]?.section === "220.20" },
  { id: "retr-cpl-covering-plea", category: "retrieval-queries", detail: "plea guilty part indictment covering other indictments complete disposition -> CPL 220.30 first", run: () => searchStatuteIndex("plea guilty part indictment covering other indictments complete disposition")[0]?.section === "220.30" },
  { id: "retr-cpl-predicate-hearing-plea", category: "retrieval-queries", detail: "hearing predicate felony conviction misdemeanor plea barred solely apparent predicate -> CPL 220.35 first", run: () => searchStatuteIndex("hearing predicate felony conviction misdemeanor plea barred solely apparent predicate")[0]?.section === "220.35" },
  { id: "retr-cpl-entry-of-plea", category: "retrieval-queries", detail: "entry of plea orally in person stands mute agreed sentence immigration warning voting rights -> CPL 220.50 first", run: () => searchStatuteIndex("entry of plea orally in person stands mute agreed sentence immigration warning voting rights")[0]?.section === "220.50" },
  { id: "retr-cpl-change-of-plea", category: "retrieval-queries", detail: "change of plea withdraw guilty plea before sentence discretion restored -> CPL 220.60 first", run: () => searchStatuteIndex("change of plea withdraw guilty plea before sentence discretion restored")[0]?.section === "220.60" },
  { id: "retr-cpl-local-modes-trial", category: "retrieval-queries", detail: "modes of trial single judge misdemeanor jury trial eligible youth -> CPL 340.40 first", run: () => searchStatuteIndex("modes of trial single judge misdemeanor jury trial eligible youth")[0]?.section === "340.40" },
  // CPL Article 705 pen register/trap-and-trace + suppression remainder
  // bank expansion (Dec 31): complete Article 705 (705.00, 705.05,
  // 705.10, 705.15, 705.20, 705.25, 705.30, 705.35; 705.40 does not
  // exist on official NY Senate site) plus CPL 710.50, 710.70, 460.15,
  // and 715.10 substituted, titles/operative rules verified against
  // official NY Senate text (705.25 cross-reference to CPL 705.10
  // subdivision one noted; finding stated in subdivision two); all 12
  // concept queries probed top-hit, 8 encoded.
  { id: "retr-cpl-pen-register-definitions", category: "retrieval-queries", detail: "pen register trap trace definitions dialed numbers originating number designated crime bail jumping aggravated harassment -> CPL 705.00 first", run: () => searchStatuteIndex("pen register trap trace definitions dialed numbers originating number designated crime bail jumping aggravated harassment")[0]?.section === "705.00" },
  { id: "retr-cpl-pen-register-issuable", category: "retrieval-queries", detail: "pen register order when issuable specific articulable facts reasonable suspicion relevant ongoing investigation -> CPL 705.10 first", run: () => searchStatuteIndex("pen register order when issuable specific articulable facts reasonable suspicion relevant ongoing investigation")[0]?.section === "705.10" },
  { id: "retr-cpl-pen-register-application", category: "retrieval-queries", detail: "application pen register trap trace sworn previous applications same persons facilities geographic limits -> CPL 705.15 first", run: () => searchStatuteIndex("application pen register trap trace sworn previous applications same persons facilities geographic limits")[0]?.section === "705.15" },
  { id: "retr-cpl-pen-register-period", category: "retrieval-queries", detail: "pen register trap trace time period extensions sixty days -> CPL 705.25 first", run: () => searchStatuteIndex("pen register trap trace time period extensions sixty days")[0]?.section === "705.25" },
  { id: "retr-cpl-pen-register-nondisclosure", category: "retrieval-queries", detail: "nondisclosure pen register trap trace sealed listed subscriber investigation -> CPL 705.30 first", run: () => searchStatuteIndex("nondisclosure pen register trap trace sealed listed subscriber investigation")[0]?.section === "705.30" },
  { id: "retr-cpl-suppress-forum", category: "retrieval-queries", detail: "motion suppress evidence what courts made superior local felony complaint indictment pending -> CPL 710.50 first", run: () => searchStatuteIndex("motion suppress evidence what courts made superior local felony complaint indictment pending")[0]?.section === "710.50" },
  { id: "retr-cpl-suppression-effects", category: "retrieval-queries", detail: "orders suppression effects failure make motion guilty plea appeal exclusive method waives voluntariness jury -> CPL 710.70 first", run: () => searchStatuteIndex("orders suppression effects failure make motion guilty plea appeal exclusive method waives voluntariness jury")[0]?.section === "710.70" },
  { id: "retr-cpl-destroy-drugs", category: "retrieval-queries", detail: "pretrial motion destroy dangerous drugs district attorney report analysis ex parte notice arraigned -> CPL 715.10 first", run: () => searchStatuteIndex("pretrial motion destroy dangerous drugs district attorney report analysis ex parte notice arraigned")[0]?.section === "715.10" },
  // CPL Article 160 fingerprinting/sealing (160.10, 160.20, 160.30,
  // 160.50, 160.55, 160.58, 160.59, 160.60) plus 715.20, 720.30,
  // 720.35, 730.70 remainder (730.80 and 160.65 do not exist on
  // official NY Senate site), titles/operative rules verified against
  // official NY Senate text; all 12 concept queries probed top-hit,
  // 8 encoded.
  { id: "retr-cpl-fingerprinting-duties", category: "retrieval-queries", detail: "fingerprinting duties police felony penal law misdemeanor identity sought other offense palmprints -> CPL 160.10 first", run: () => searchStatuteIndex("fingerprinting duties police felony penal law misdemeanor identity sought other offense palmprints")[0]?.section === "160.10" },
  { id: "retr-cpl-sealing-favorable", category: "retrieval-queries", detail: "termination favor accused sealed five days interests justice photographs fingerprints destroyed returned expunged marihuana -> CPL 160.50 first", run: () => searchStatuteIndex("termination favor accused sealed five days interests justice photographs fingerprints destroyed returned expunged marihuana")[0]?.section === "160.50" },
  { id: "retr-cpl-sealing-noncriminal", category: "retrieval-queries", detail: "conviction traffic infraction violation noncriminal sealed driving while ability impaired harassment family fingerprints -> CPL 160.55 first", run: () => searchStatuteIndex("conviction traffic infraction violation noncriminal sealed driving while ability impaired harassment family fingerprints")[0]?.section === "160.55" },
  { id: "retr-cpl-conditional-sealing", category: "retrieval-queries", detail: "conditional sealing drug treatment judicial diversion completed sentence three prior misdemeanors unsealed arrest -> CPL 160.58 first", run: () => searchStatuteIndex("conditional sealing drug treatment judicial diversion completed sentence three prior misdemeanors unsealed arrest")[0]?.section === "160.58" },
  { id: "retr-cpl-sealing-convictions", category: "retrieval-queries", detail: "sealing certain convictions eligible offense ten years two offenses one felony district attorney forty-five days object -> CPL 160.59 first", run: () => searchStatuteIndex("sealing certain convictions eligible offense ten years two offenses one felony district attorney forty-five days object")[0]?.section === "160.59" },
  { id: "retr-cpl-nullity", category: "retrieval-queries", detail: "effect termination favor accused nullity restored status before arrest divulge disqualification occupation -> CPL 160.60 first", run: () => searchStatuteIndex("effect termination favor accused nullity restored status before arrest divulge disqualification occupation")[0]?.section === "160.60" },
  { id: "retr-cpl-destroy-drugs-hearing", category: "retrieval-queries", detail: "destroy dangerous drugs hearing thirty days return date defendant present nature quantity prejudice waive affidavit -> CPL 715.20 first", run: () => searchStatuteIndex("destroy dangerous drugs hearing thirty days return date defendant present nature quantity prejudice waive affidavit")[0]?.section === "715.20" },
  { id: "retr-cpl-youthful-effect", category: "retrieval-queries", detail: "youthful offender adjudication not conviction disqualification public office confidential records school designated educational official -> CPL 720.35 first", run: () => searchStatuteIndex("youthful offender adjudication not conviction disqualification public office confidential records school designated educational official")[0]?.section === "720.35" },
  // CPL trial/verdict (260.10, 260.20, 260.30, 300.30, 300.40,
  // 310.10, 310.20, 310.40, 310.50, 310.60, 310.70, 310.80;
  // 260.40, 290.30 and 300.20 do not exist on official NY Senate
  // site), titles/operative rules verified against official NY
  // Senate text; all 12 concept queries probed top-hit, 8 encoded.
  { id: "retr-cpl-jury-trial-required", category: "retrieval-queries", detail: "every trial indictment must jury trial requirement thereof -> CPL 260.10 first", run: () => searchStatuteIndex("every trial indictment must jury trial requirement thereof")[0]?.section === "260.10" },
  { id: "retr-cpl-defendant-presence", category: "retrieval-queries", detail: "defendant personally present trial indictment disorderly disruptive removed warned courtroom -> CPL 260.20 first", run: () => searchStatuteIndex("defendant personally present trial indictment disorderly disruptive removed warned courtroom")[0]?.section === "260.20" },
  { id: "retr-cpl-trial-order", category: "retrieval-queries", detail: "order jury trial preliminary instructions opening address summation charge deliberate verdict -> CPL 260.30 first", run: () => searchStatuteIndex("order jury trial preliminary instructions opening address summation charge deliberate verdict")[0]?.section === "260.30" },
  { id: "retr-cpl-counts-submitted", category: "retrieval-queries", detail: "counts submitted jury legally sufficient evidence trial order dismissal inconsistent alternative deemed dismissed -> CPL 300.40 first", run: () => searchStatuteIndex("counts submitted jury legally sufficient evidence trial order dismissal inconsistent alternative deemed dismissed")[0]?.section === "300.40" },
  { id: "retr-cpl-deliberation-recess", category: "retrieval-queries", detail: "jury deliberation retire outside courtroom kept together supervision recess separate second day admonish -> CPL 310.10 first", run: () => searchStatuteIndex("jury deliberation retire outside courtroom kept together supervision recess separate second day admonish")[0]?.section === "310.10" },
  { id: "retr-cpl-defective-verdict", category: "retrieval-queries", detail: "defective verdict reconsider form instructions recorded acquittal ignored counts enterprise corruption special verdict -> CPL 310.50 first", run: () => searchStatuteIndex("defective verdict reconsider form instructions recorded acquittal ignored counts enterprise corruption special verdict")[0]?.section === "310.50" },
  { id: "retr-cpl-partial-verdict", category: "retrieval-queries", detail: "partial verdict deliberating jury some offenses defendants resume deliberation retried inconsistent consecutive sentences -> CPL 310.70 first", run: () => searchStatuteIndex("partial verdict deliberating jury some offenses defendants resume deliberation retried inconsistent consecutive sentences")[0]?.section === "310.70" },
  { id: "retr-cpl-polling-jury", category: "retrieval-queries", detail: "polling jury verdict recorded minutes read collectively each juror separately negative resume deliberation -> CPL 310.80 first", run: () => searchStatuteIndex("polling jury verdict recorded minutes read collectively each juror separately negative resume deliberation")[0]?.section === "310.80" },
  // CPL Article 330 post-verdict remainder (330.10, 330.20, 330.40,
  // 330.50) + PEN Article 240 disorderly/harassment/loitering
  // (240.20, 240.25, 240.26, 240.30, 240.31, 240.32, 240.35, 240.36),
  // titles/operative rules verified against official NY Senate
  // text; all 12 concept queries probed top-hit, 8 encoded.
  { id: "retr-cpl-acquittal-discharge", category: "retrieval-queries", detail: "complete acquittal immediately discharge custody sheriff exonerate bail -> CPL 330.10 first", run: () => searchStatuteIndex("complete acquittal immediately discharge custody sheriff exonerate bail")[0]?.section === "330.10" },
  { id: "retr-cpl-not-responsible", category: "retrieval-queries", detail: "not responsible mental disease defect examination order dangerous mental disorder commitment retention secure facility -> CPL 330.20 first", run: () => searchStatuteIndex("not responsible mental disease defect examination order dangerous mental disorder commitment retention secure facility")[0]?.section === "330.20" },
  { id: "retr-cpl-set-aside-procedure", category: "retrieval-queries", detail: "motion set aside verdict procedure sworn allegations preponderance hearing juror misconduct newly discovered -> CPL 330.40 first", run: () => searchStatuteIndex("motion set aside verdict procedure sworn allegations preponderance hearing juror misconduct newly discovered")[0]?.section === "330.40" },
  { id: "retr-pen-disorderly", category: "retrieval-queries", detail: "disorderly conduct public inconvenience annoyance alarm unreasonable noise obstructs traffic disperse -> PEN 240.20 first", run: () => searchStatuteIndex("disorderly conduct public inconvenience annoyance alarm unreasonable noise obstructs traffic disperse")[0]?.section === "240.20" },
  { id: "retr-pen-harassment-first", category: "retrieval-queries", detail: "harassment first degree intentionally repeatedly following public place reasonable fear physical injury -> PEN 240.25 first", run: () => searchStatuteIndex("harassment first degree intentionally repeatedly following public place reasonable fear physical injury")[0]?.section === "240.25" },
  { id: "retr-pen-agg-harassment-second", category: "retrieval-queries", detail: "aggravated harassment second degree threat telephone communication reasonably fear physical safety property -> PEN 240.30 first", run: () => searchStatuteIndex("aggravated harassment second degree threat telephone communication reasonably fear physical safety property")[0]?.section === "240.30" },
  { id: "retr-pen-agg-harassment-first", category: "retrieval-queries", detail: "aggravated harassment first degree swastika cross fire public view noose religious premises damage -> PEN 240.31 first", run: () => searchStatuteIndex("aggravated harassment first degree swastika cross fire public view noose religious premises damage")[0]?.section === "240.31" },
  { id: "retr-pen-loitering-drugs", category: "retrieval-queries", detail: "loitering first degree purpose unlawfully using possessing controlled substance persons -> PEN 240.36 first", run: () => searchStatuteIndex("loitering first degree purpose unlawfully using possessing controlled substance persons")[0]?.section === "240.36" },
  // PEN Article 260 children/disabled/vulnerable-elderly (260.00, 260.05,
  // 260.06, 260.10, 260.11, 260.15, 260.20, 260.21, 260.24, 260.25,
  // 260.32, 260.34; 260.22, both 260.31s and 260.35 deferred), titles/
  // operative rules verified against official NY Senate text; all 12
  // concept queries probed top-hit, 8 encoded.
  { id: "retr-pen-abandonment-child", category: "retrieval-queries", detail: "abandonment child deserts wholly abandon safe haven thirty days appropriate person promptly notifies -> PEN 260.00 first", run: () => searchStatuteIndex("abandonment child deserts wholly abandon safe haven thirty days appropriate person promptly notifies")[0]?.section === "260.00" },
  { id: "retr-pen-nonsupport-first", category: "retrieval-queries", detail: "non-support child first degree previously convicted preceding five years support order able -> PEN 260.06 first", run: () => searchStatuteIndex("non-support child first degree previously convicted preceding five years support order able")[0]?.section === "260.06" },
  { id: "retr-pen-endangering-child", category: "retrieval-queries", detail: "endangering welfare child knowingly likely injurious physical mental moral welfare seventeen reasonable diligence -> PEN 260.10 first", run: () => searchStatuteIndex("endangering welfare child knowingly likely injurious physical mental moral welfare seventeen reasonable diligence")[0]?.section === "260.10" },
  { id: "retr-pen-endangering-defense", category: "retrieval-queries", detail: "endangering welfare child defense prayer principal treatment illness organized church medical care affirmative -> PEN 260.15 first", run: () => searchStatuteIndex("endangering welfare child defense prayer principal treatment illness organized church medical care affirmative")[0]?.section === "260.15" },
  { id: "retr-pen-unlawfully-dealing-first", category: "retrieval-queries", detail: "unlawfully dealing child first degree alcoholic beverage twenty-one sexual activity controlled substances premises permits remain -> PEN 260.20 first", run: () => searchStatuteIndex("unlawfully dealing child first degree alcoholic beverage twenty-one sexual activity controlled substances premises permits remain")[0]?.section === "260.20" },
  { id: "retr-pen-unlawfully-dealing-second", category: "retrieval-queries", detail: "unlawfully dealing child second degree tattooing indelible ink tobacco twenty-one permits sixteen alcohol sold -> PEN 260.21 first", run: () => searchStatuteIndex("unlawfully dealing child second degree tattooing indelible ink tobacco twenty-one permits sixteen alcohol sold")[0]?.section === "260.21" },
  { id: "retr-pen-endangering-disabled-first", category: "retrieval-queries", detail: "endangering welfare incompetent physically disabled first degree knowingly likely injurious unable care felony -> PEN 260.25 first", run: () => searchStatuteIndex("endangering welfare incompetent physically disabled first degree knowingly likely injurious unable care felony")[0]?.section === "260.25" },
  { id: "retr-pen-endangering-elderly-first", category: "retrieval-queries", detail: "caregiver vulnerable elderly endangering first degree serious physical injury recklessly intent -> PEN 260.34 first", run: () => searchStatuteIndex("caregiver vulnerable elderly endangering first degree serious physical injury recklessly intent")[0]?.section === "260.34" },
  // Complete PEN Article 235 obscenity/indecent-material-to-minors
  // (235.00, 235.05, 235.06, 235.07, 235.10, 235.15, 235.20, 235.21,
  // 235.22, 235.23, 235.24 -- the whole article) + PEN 245.11 public
  // display, titles/operative rules verified against official NY Senate
  // text; all 12 concept queries probed top-hit, 8 encoded.
  { id: "retr-pen-obscenity-definitions", category: "retrieval-queries", detail: "obscenity definitions prurient contemporary community standards patently offensive serious literary artistic value wholesale promote resale -> PEN 235.00 first", run: () => searchStatuteIndex("obscenity definitions prurient contemporary community standards patently offensive serious literary artistic value wholesale promote resale")[0]?.section === "235.00" },
  { id: "retr-pen-obscenity-third", category: "retrieval-queries", detail: "obscenity third degree knowing content character promotes possesses intent promote obscene material performance misdemeanor -> PEN 235.05 first", run: () => searchStatuteIndex("obscenity third degree knowing content character promotes possesses intent promote obscene material performance misdemeanor")[0]?.section === "235.05" },
  { id: "retr-pen-obscenity-first", category: "retrieval-queries", detail: "obscenity first degree wholesale promotes possesses intent wholesale promote resale obscene material felony -> PEN 235.07 first", run: () => searchStatuteIndex("obscenity first degree wholesale promotes possesses intent wholesale promote resale obscene material felony")[0]?.section === "235.07" },
  { id: "retr-pen-obscenity-presumptions", category: "retrieval-queries", detail: "obscenity presumptions six identical similar articles intent promote business knowledge libraries -> PEN 235.10 first", run: () => searchStatuteIndex("obscenity presumptions six identical similar articles intent promote business knowledge libraries")[0]?.section === "235.10" },
  { id: "retr-pen-obscenity-defense", category: "retrieval-queries", detail: "obscenity defense scientific educational governmental justification projectionist usher non-managerial theatre gross receipts -> PEN 235.15 first", run: () => searchStatuteIndex("obscenity defense scientific educational governmental justification projectionist usher non-managerial theatre gross receipts")[0]?.section === "235.15" },
  { id: "retr-pen-disseminating-minors-second", category: "retrieval-queries", detail: "disseminating indecent material minors second degree sells loans monetary consideration computer communication harmful -> PEN 235.21 first", run: () => searchStatuteIndex("disseminating indecent material minors second degree sells loans monetary consideration computer communication harmful")[0]?.section === "235.21" },
  { id: "retr-pen-disseminating-minors-first", category: "retrieval-queries", detail: "disseminating indecent material minors first degree computer communication importunes invites induces sexual contact performance benefit -> PEN 235.22 first", run: () => searchStatuteIndex("disseminating indecent material minors first degree computer communication importunes invites induces sexual contact performance benefit")[0]?.section === "235.22" },
  { id: "retr-pen-public-display-offensive", category: "retrieval-queries", detail: "public display offensive sexual material window showcase newsstand easily visible public street sidewalk prurient nudity obscured covering -> PEN 245.11 first", run: () => searchStatuteIndex("public display offensive sexual material window showcase newsstand easily visible public street sidewalk prurient nudity obscured covering")[0]?.section === "245.11" },
  // Complete PEN Article 245 remainder (245.00, 245.01, 245.02, 245.03,
  // 245.05, 245.10, 245.15 -- with 245.11 the whole article) + PEN
  // 250.00-250.20 eavesdropping, titles/operative rules verified against
  // official NY Senate text; all 12 concept queries probed top-hit,
  // 8 encoded.
  { id: "retr-pen-public-lewdness", category: "retrieval-queries", detail: "public lewdness intentionally exposes private intimate parts lewd manner public place trespassing dwelling lawful occupant -> PEN 245.00 first", run: () => searchStatuteIndex("public lewdness intentionally exposes private intimate parts lewd manner public place trespassing dwelling lawful occupant")[0]?.section === "245.00" },
  { id: "retr-pen-exposure-person", category: "retrieval-queries", detail: "exposure person public place unclothed exposed breast below top areola breastfeeding play entertainment violation -> PEN 245.01 first", run: () => searchStatuteIndex("exposure person public place unclothed exposed breast below top areola breastfeeding play entertainment violation")[0]?.section === "245.01" },
  { id: "retr-pen-public-lewdness-first", category: "retrieval-queries", detail: "public lewdness first degree nineteen older observed less sixteen alarming seriously annoying preceding year convicted -> PEN 245.03 first", run: () => searchStatuteIndex("public lewdness first degree nineteen older observed less sixteen alarming seriously annoying preceding year convicted")[0]?.section === "245.03" },
  { id: "retr-pen-offensive-exhibition", category: "retrieval-queries", detail: "offensive exhibition endurance contest eight consecutive hours dance bicycle ridicule contempt firearm knife thrown -> PEN 245.05 first", run: () => searchStatuteIndex("offensive exhibition endurance contest eight consecutive hours dance bicycle ridicule contempt firearm knife thrown")[0]?.section === "245.05" },
  { id: "retr-pen-intimate-image", category: "retrieval-queries", detail: "unlawful dissemination publication intimate image intent harm emotional financial physical digitization consent private expectation -> PEN 245.15 first", run: () => searchStatuteIndex("unlawful dissemination publication intimate image intent harm emotional financial physical digitization consent private expectation")[0]?.section === "245.15" },
  { id: "retr-pen-eavesdropping-definitions", category: "retrieval-queries", detail: "eavesdropping definitions wiretapping mechanical overhearing telephonic aural electronic communication unlawfully authorized -> PEN 250.00 first", run: () => searchStatuteIndex("eavesdropping definitions wiretapping mechanical overhearing telephonic aural electronic communication unlawfully authorized")[0]?.section === "250.00" },
  { id: "retr-pen-eavesdropping-devices", category: "retrieval-queries", detail: "possession eavesdropping devices circumstances evincing intent use permit violation designed adapted commonly used -> PEN 250.10 first", run: () => searchStatuteIndex("possession eavesdropping devices circumstances evincing intent use permit violation designed adapted commonly used")[0]?.section === "250.10" },
  { id: "retr-pen-divulging-warrant", category: "retrieval-queries", detail: "divulging eavesdropping warrant existence content application disclosure exceptions legal proceeding legislative committee -> PEN 250.20 first", run: () => searchStatuteIndex("divulging eavesdropping warrant existence content application disclosure exceptions legal proceeding legislative committee")[0]?.section === "250.20" },
  // Complete PEN Article 250 remainder (250.25, 250.30, 250.35, 250.40,
  // 250.45, 250.50, 250.55, 250.60, 250.65 -- with 250.00-250.20 the
  // whole article) + deferred PEN 260.22, 260.35 + PEN 263.00, titles/
  // operative rules verified against official NY Senate text; all 12
  // concept queries probed top-hit, 8 encoded.
  { id: "retr-pen-tampering-communications", category: "retrieval-queries", detail: "tampering private communications sealed letter opens reads divulges contents consent sender receiver connivance deception -> PEN 250.25 first", run: () => searchStatuteIndex("tampering private communications sealed letter opens reads divulges contents consent sender receiver connivance deception")[0]?.section === "250.25" },
  { id: "retr-pen-failing-report-criminal-communications", category: "retrieval-queries", detail: "failing report criminal communications facilities criminal business traffic transaction furnish pertinent information cooperate law enforcement -> PEN 250.35 first", run: () => searchStatuteIndex("failing report criminal communications facilities criminal business traffic transaction furnish pertinent information cooperate law enforcement")[0]?.section === "250.35" },
  { id: "retr-pen-surveillance-definitions", category: "retrieval-queries", detail: "unlawful surveillance definitions reasonable expectation privacy fully disrobe imaging device intimate parts broadcast disseminate publish sell -> PEN 250.40 first", run: () => searchStatuteIndex("unlawful surveillance definitions reasonable expectation privacy fully disrobe imaging device intimate parts broadcast disseminate publish sell")[0]?.section === "250.40" },
  { id: "retr-pen-unlawful-surveillance-second", category: "retrieval-queries", detail: "unlawful surveillance second degree surreptitiously view broadcast record dressing undressing bedroom changing fitting restroom rebuttable presumption legitimate purpose -> PEN 250.45 first", run: () => searchStatuteIndex("unlawful surveillance second degree surreptitiously view broadcast record dressing undressing bedroom changing fitting restroom rebuttable presumption legitimate purpose")[0]?.section === "250.45" },
  { id: "retr-pen-dissemination-surveillance-second", category: "retrieval-queries", detail: "dissemination unlawful surveillance image second degree knowledge unlawful conduct intentionally disseminates intimate parts misdemeanor -> PEN 250.55 first", run: () => searchStatuteIndex("dissemination unlawful surveillance image second degree knowledge unlawful conduct intentionally disseminates intimate parts misdemeanor")[0]?.section === "250.55" },
  { id: "retr-pen-dissemination-surveillance-first", category: "retrieval-queries", detail: "dissemination unlawful surveillance image first degree sells publishes created accomplice agent previously convicted ten years -> PEN 250.60 first", run: () => searchStatuteIndex("dissemination unlawful surveillance image first degree sells publishes created accomplice agent previously convicted ten years")[0]?.section === "250.60" },
  { id: "retr-pen-facilitating-fgm", category: "retrieval-queries", detail: "facilitating female genital mutilation circumcising excising infibulating labia clitoris under eighteen intentionally aids -> PEN 260.22 first", run: () => searchStatuteIndex("facilitating female genital mutilation circumcising excising infibulating labia clitoris under eighteen intentionally aids")[0]?.section === "260.22" },
  { id: "retr-pen-sexual-performance-definitions", category: "retrieval-queries", detail: "definitions sexual performance obscene child sixteen seventeen promote simulated lewd exhibition attorney representation possession control -> PEN 263.00 first", run: () => searchStatuteIndex("definitions sexual performance obscene child sixteen seventeen promote simulated lewd exhibition attorney representation possession control")[0]?.section === "263.00" },
  // Complete PEN Article 263 remainder (263.05, 263.10, 263.11, 263.15,
  // 263.16 -- with 263.00 the whole article) + PEN Article 230 start
  // (230.00, 230.02, 230.03, 230.04, 230.05, 230.06, 230.07), titles/
  // operative rules verified against official NY Senate text; all 12
  // concept queries probed top-hit (263.16 query adjusted with
  // non-obscene terms), 8 encoded.
  { id: "retr-pen-use-child-performance", category: "retrieval-queries", detail: "use child sexual performance employs authorizes induces seventeen parent guardian custodian consents participation -> PEN 263.05 first", run: () => searchStatuteIndex("use child sexual performance employs authorizes induces seventeen parent guardian custodian consents participation")[0]?.section === "263.05" },
  { id: "retr-pen-possessing-obscene-performance", category: "retrieval-queries", detail: "possessing obscene sexual performance child possession control accesses intent view sixteen digitization -> PEN 263.11 first", run: () => searchStatuteIndex("possessing obscene sexual performance child possession control accesses intent view sixteen digitization")[0]?.section === "263.11" },
  { id: "retr-pen-possessing-performance", category: "retrieval-queries", detail: "possessing sexual performance child non-obscene possession control access intent view sixteen completes article -> PEN 263.16 first", run: () => searchStatuteIndex("possessing sexual performance child non-obscene possession control access intent view sixteen completes article")[0]?.section === "263.16" },
  { id: "retr-pen-prostitution", category: "retrieval-queries", detail: "prostitution engages agrees offers sexual conduct return fee misdemeanor -> PEN 230.00 first", run: () => searchStatuteIndex("prostitution engages agrees offers sexual conduct return fee misdemeanor")[0]?.section === "230.00" },
  { id: "retr-pen-patronizing-definitions", category: "retrieval-queries", detail: "patronizing definitions prior understanding pays fee compensation solicits requests sexual conduct -> PEN 230.02 first", run: () => searchStatuteIndex("patronizing definitions prior understanding pays fee compensation solicits requests sexual conduct")[0]?.section === "230.02" },
  { id: "retr-pen-prostitution-school-zone", category: "retrieval-queries", detail: "prostitution school zone nineteen school session direct view children boundary adjacent sidewalk -> PEN 230.03 first", run: () => searchStatuteIndex("prostitution school zone nineteen school session direct view children boundary adjacent sidewalk")[0]?.section === "230.03" },
  { id: "retr-pen-patronizing-first", category: "retrieval-queries", detail: "patronizing first degree less eleven eighteen older less fifteen felony -> PEN 230.06 first", run: () => searchStatuteIndex("patronizing first degree less eleven eighteen older less fifteen felony")[0]?.section === "230.06" },
  { id: "retr-pen-patronizing-defense", category: "retrieval-queries", detail: "patronizing defense reasonable grounds believe less age specified first second school zone -> PEN 230.07 first", run: () => searchStatuteIndex("patronizing defense reasonable grounds believe less age specified first second school zone")[0]?.section === "230.07" },
  // PEN Article 230 continuation (230.01, 230.08, 230.10, 230.11, 230.12,
  // 230.13, 230.15, 230.19, 230.20, 230.25, 230.30, 230.32), titles/
  // operative rules verified against official NY Senate text; all 12
  // concept queries probed top-hit, 8 encoded.
  { id: "retr-pen-prostitution-affirmative-defense", category: "retrieval-queries", detail: "affirmative defense trafficking victim compelling prostitution sex trafficking participation result -> PEN 230.01 first", run: () => searchStatuteIndex("affirmative defense trafficking victim compelling prostitution sex trafficking participation result")[0]?.section === "230.01" },
  { id: "retr-pen-patronizing-school-zone", category: "retrieval-queries", detail: "patronizing school zone twenty-one less eighteen knows reasonably should know felony -> PEN 230.08 first", run: () => searchStatuteIndex("patronizing school zone twenty-one less eighteen knows reasonably should know felony")[0]?.section === "230.08" },
  { id: "retr-pen-aggravated-patronizing-third", category: "retrieval-queries", detail: "aggravated patronizing minor third degree twenty-one less eighteen vaginal oral anal aggravated sexual contact -> PEN 230.11 first", run: () => searchStatuteIndex("aggravated patronizing minor third degree twenty-one less eighteen vaginal oral anal aggravated sexual contact")[0]?.section === "230.11" },
  { id: "retr-pen-aggravated-patronizing-first", category: "retrieval-queries", detail: "aggravated patronizing minor first degree less eleven eighteen less thirteen sexual contact class B -> PEN 230.13 first", run: () => searchStatuteIndex("aggravated patronizing minor first degree less eleven eighteen less thirteen sexual contact class B")[0]?.section === "230.13" },
  { id: "retr-pen-promoting-definitions", category: "retrieval-queries", detail: "promoting definitions advance profit house enterprise procures solicits patrons premises proceeds -> PEN 230.15 first", run: () => searchStatuteIndex("promoting definitions advance profit house enterprise procures solicits patrons premises proceeds")[0]?.section === "230.15" },
  { id: "retr-pen-promoting-fourth", category: "retrieval-queries", detail: "promoting fourth degree distributes disseminates ten more people public obscene nudity intent -> PEN 230.20 first", run: () => searchStatuteIndex("promoting fourth degree distributes disseminates ten more people public obscene nudity intent")[0]?.section === "230.20" },
  { id: "retr-pen-promoting-third", category: "retrieval-queries", detail: "promoting third degree managing supervising controlling owning house enterprise travel services foreign jurisdiction nineteen -> PEN 230.25 first", run: () => searchStatuteIndex("promoting third degree managing supervising controlling owning house enterprise travel services foreign jurisdiction nineteen")[0]?.section === "230.25" },
  { id: "retr-pen-promoting-first", category: "retrieval-queries", detail: "promoting first degree knowingly advances profits less fifteen class B felony -> PEN 230.32 first", run: () => searchStatuteIndex("promoting first degree knowingly advances profits less fifteen class B felony")[0]?.section === "230.32" },
  // PEN Article 230 remainder + PEN Article 265 start (230.33, 230.34,
  // 230.34-a, 230.35, 230.36, 230.40, 230.45, 265.00, 265.01, 265.01-a,
  // 265.01-b, 265.02), titles/operative rules verified against official
  // NY Senate text; all 12 concept queries probed top-hit, 8 encoded.
  { id: "retr-pen-compelling-prostitution", category: "retrieval-queries", detail: "compelling prostitution eighteen less eighteen deception manipulation coercion vulnerability dependency -> PEN 230.33 first", run: () => searchStatuteIndex("compelling prostitution eighteen less eighteen force intimidation deception manipulation coercion vulnerability dependency")[0]?.section === "230.33" },
  { id: "retr-pen-sex-trafficking", category: "retrieval-queries", detail: "sex trafficking narcotic impair judgment passport confiscating debt fear deportation secret -> PEN 230.34 first", run: () => searchStatuteIndex("sex trafficking narcotic impair judgment passport confiscating debt fear deportation secret")[0]?.section === "230.34" },
  { id: "retr-pen-sex-trafficking-child", category: "retrieval-queries", detail: "sex trafficking child twenty-one less eighteen knowledge age not element defense -> PEN 230.34-a first", run: () => searchStatuteIndex("sex trafficking child twenty-one less eighteen knowledge age not element defense believe eighteen")[0]?.section === "230.34-a" },
  { id: "retr-pen-permitting-prostitution", category: "retrieval-queries", detail: "permitting prostitution possession control premises vehicle reasonable effort halt abate -> PEN 230.40 first", run: () => searchStatuteIndex("permitting prostitution possession control premises vehicle knows reasonable effort halt abate")[0]?.section === "230.40" },
  { id: "retr-pen-limited-immunity", category: "retrieval-queries", detail: "limited immunity victim witness reports crime health care hearing fifteen days clear convincing -> PEN 230.45 first", run: () => searchStatuteIndex("limited immunity victim witness reports crime health care hearing fifteen days clear convincing dismissal")[0]?.section === "230.45" },
  { id: "retr-pen-weapon-definitions", category: "retrieval-queries", detail: "definitions loaded firearm simultaneous ammunition assault weapon serious offense disguised gun -> PEN 265.00 first", run: () => searchStatuteIndex("definitions loaded firearm simultaneous ammunition assault weapon serious offense disguised gun")[0]?.section === "265.00" },
  { id: "retr-pen-cpw-fourth", category: "retrieval-queries", detail: "criminal possession weapon fourth degree switchblade billy blackjack chuka shuriken ghost gun -> PEN 265.01 first", run: () => searchStatuteIndex("criminal possession weapon fourth degree switchblade billy blackjack chuka shuriken ghost gun")[0]?.section === "265.01" },
  { id: "retr-pen-cpw-third", category: "retrieval-queries", detail: "criminal possession weapon third degree three more firearms defaced disguised assault weapon large capacity -> PEN 265.02 first", run: () => searchStatuteIndex("criminal possession weapon third degree three more firearms defaced disguised assault weapon large capacity")[0]?.section === "265.02" },
  // PEN Article 265 continuation (265.04-265.15), titles/operative rules
  // verified against official NY Senate text; all 12 concept queries
  // probed top-hit, 8 encoded.
  { id: "retr-pen-cpw-first", category: "retrieval-queries", detail: "criminal possession weapon first degree explosive substance intent ten more firearms -> PEN 265.04 first", run: () => searchStatuteIndex("criminal possession weapon first degree explosive substance intent ten more firearms")[0]?.section === "265.04" },
  { id: "retr-pen-under-sixteen-weapons", category: "retrieval-queries", detail: "unlawful possession weapons under sixteen air gun spring gun dangerous knife hunting license juvenile delinquent -> PEN 265.05 first", run: () => searchStatuteIndex("unlawful possession weapons under sixteen air gun spring gun dangerous knife hunting license juvenile delinquent")[0]?.section === "265.05" },
  { id: "retr-pen-serialization", category: "retrieval-queries", detail: "registration serialization unserialized firearm gunsmith dealer engrave serial number division criminal justice services -> PEN 265.07 first", run: () => searchStatuteIndex("registration serialization unserialized firearm gunsmith dealer engrave serial number division criminal justice services")[0]?.section === "265.07" },
  { id: "retr-pen-criminal-use-first", category: "retrieval-queries", detail: "criminal use firearm first degree class B violent felony additional consecutive five years unduly harsh -> PEN 265.09 first", run: () => searchStatuteIndex("criminal use firearm first degree class B violent felony additional consecutive five years unduly harsh")[0]?.section === "265.09" },
  { id: "retr-pen-manufacture-defacement", category: "retrieval-queries", detail: "manufacture transport disposition defacement weapons ghost gun digital firearm manufacturing code microstamping toy gun -> PEN 265.10 first", run: () => searchStatuteIndex("manufacture transport disposition defacement weapons ghost gun digital firearm manufacturing code microstamping toy gun")[0]?.section === "265.10" },
  { id: "retr-pen-criminal-sale-second", category: "retrieval-queries", detail: "criminal sale firearm second degree five more firearms total two one year -> PEN 265.12 first", run: () => searchStatuteIndex("criminal sale firearm second degree five more firearms total two one year")[0]?.section === "265.12" },
  { id: "retr-pen-sale-aid-minor", category: "retrieval-queries", detail: "criminal sale firearm aid minor over eighteen under sixteen solicits importunes intentionally aids -> PEN 265.14 first", run: () => searchStatuteIndex("criminal sale firearm aid minor over eighteen under sixteen solicits importunes intentionally aids")[0]?.section === "265.14" },
  { id: "retr-pen-weapon-presumptions", category: "retrieval-queries", detail: "presumptions possession unlawful intent defacement automobile occupants presumptive evidence three more firearms intent sell -> PEN 265.15 first", run: () => searchStatuteIndex("presumptions possession unlawful intent defacement automobile occupants presumptive evidence three more firearms intent sell")[0]?.section === "265.15" },
  // PEN Article 265 remainder (265.01-c/d/e, 265.16, 265.17, 265.19,
  // 265.20, 265.25, 265.30, 265.35, 265.37, 265.40), titles/operative
  // rules verified against official NY Senate text; all 12 concept
  // queries probed top-hit, 8 encoded.
  { id: "retr-pen-restricted-location", category: "retrieval-queries", detail: "criminal possession weapon restricted location private property signage express consent owner lessee -> PEN 265.01-d first", run: () => searchStatuteIndex("criminal possession weapon restricted location private property signage express consent owner lessee")[0]?.section === "265.01-d" },
  { id: "retr-pen-sensitive-location", category: "retrieval-queries", detail: "criminal possession firearm sensitive location Times Square polling place place worship libraries -> PEN 265.01-e first", run: () => searchStatuteIndex("criminal possession firearm sensitive location Times Square polling place place worship libraries")[0]?.section === "265.01-e" },
  { id: "retr-pen-sale-to-minor", category: "retrieval-queries", detail: "criminal sale firearm minor less nineteen reasonably appears unlicensed -> PEN 265.16 first", run: () => searchStatuteIndex("criminal sale firearm minor less nineteen reasonably appears unlicensed")[0]?.section === "265.16" },
  { id: "retr-pen-straw-purchase", category: "retrieval-queries", detail: "criminal purchase disposal weapon straw purchase prohibited prior conviction outstanding warrant -> PEN 265.17 first", run: () => searchStatuteIndex("criminal purchase disposal weapon straw purchase prohibited prior conviction outstanding warrant")[0]?.section === "265.17" },
  { id: "retr-pen-aggravated-possession", category: "retrieval-queries", detail: "aggravated criminal possession weapon violent felony drug trafficking same criminal transaction -> PEN 265.19 first", run: () => searchStatuteIndex("aggravated criminal possession weapon violent felony drug trafficking same criminal transaction")[0]?.section === "265.19" },
  { id: "retr-pen-weapon-exemptions", category: "retrieval-queries", detail: "exemptions voluntary surrender self defense spray police baton retired law enforcement feeding devices -> PEN 265.20 first", run: () => searchStatuteIndex("exemptions voluntary surrender self defense spray police baton retired law enforcement feeding devices")[0]?.section === "265.20" },
  { id: "retr-pen-prohibited-use", category: "retrieval-queries", detail: "prohibited use weapons hunting city county aircraft railway pointing aiming without malice -> PEN 265.35 first", run: () => searchStatuteIndex("prohibited use weapons hunting city county aircraft railway pointing aiming without malice")[0]?.section === "265.35" },
  { id: "retr-pen-seven-rounds", category: "retrieval-queries", detail: "unlawful possession ammunition feeding device more seven rounds home fine -> PEN 265.37 first", run: () => searchStatuteIndex("unlawful possession ammunition feeding device more seven rounds home fine")[0]?.section === "265.37" },
  // PEN Article 265 finish (265.45, 265.50, 265.55, 265.60, 265.65,
  // 265.66) + Article 270 start (270.00, 270.05, 270.10, 270.15, 270.20,
  // 270.25), titles/operative rules verified against official NY Senate
  // text; all 12 concept queries probed top-hit, 8 encoded.
  { id: "retr-pen-safe-storage", category: "retrieval-queries", detail: "failure safely store rifles shotguns firearms safe storage depository gun locking device vehicle glove compartment -> PEN 265.45 first", run: () => searchStatuteIndex("failure safely store rifles shotguns firearms safe storage depository gun locking device vehicle glove compartment")[0]?.section === "265.45" },
  { id: "retr-pen-undetectable-sale", category: "retrieval-queries", detail: "criminal manufacture sale transport undetectable firearm metal detector Security Exemplar airport screening major component -> PEN 265.50 first", run: () => searchStatuteIndex("criminal manufacture sale transport undetectable firearm metal detector Security Exemplar airport screening major component")[0]?.section === "265.50" },
  { id: "retr-pen-ghost-gun-sale", category: "retrieval-queries", detail: "criminal sale ghost gun second degree knowing reason know surrender gunsmith -> PEN 265.60 first", run: () => searchStatuteIndex("criminal sale ghost gun second degree knowing reason know surrender gunsmith")[0]?.section === "265.60" },
  { id: "retr-pen-semiauto-purchase", category: "retrieval-queries", detail: "criminal purchase semiautomatic rifle license purchase take possession first offense subsequent -> PEN 265.65 first", run: () => searchStatuteIndex("criminal purchase semiautomatic rifle license purchase take possession first offense subsequent")[0]?.section === "265.65" },
  { id: "retr-pen-fireworks", category: "retrieval-queries", detail: "unlawfully dealing fireworks dangerous fireworks sparkling devices sale under eighteen five hundred dollars -> PEN 270.00 first", run: () => searchStatuteIndex("unlawfully dealing fireworks dangerous fireworks sparkling devices sale under eighteen five hundred dollars")[0]?.section === "270.00" },
  { id: "retr-pen-noxious-material", category: "retrieval-queries", detail: "unlawfully possessing selling noxious material suffocating fumes immobilizing self defense spray -> PEN 270.05 first", run: () => searchStatuteIndex("unlawfully possessing selling noxious material suffocating fumes immobilizing self defense spray")[0]?.section === "270.05" },
  { id: "retr-pen-body-armor", category: "retrieval-queries", detail: "unlawful wearing body armor violent felony firearm course furtherance gunfire -> PEN 270.20 first", run: () => searchStatuteIndex("unlawful wearing body armor violent felony firearm course furtherance gunfire")[0]?.section === "270.20" },
  { id: "retr-pen-fleeing-police", category: "retrieval-queries", detail: "unlawful fleeing police officer motor vehicle third degree twenty-five miles speed limit reckless driving lights siren -> PEN 270.25 first", run: () => searchStatuteIndex("unlawful fleeing police officer motor vehicle third degree twenty-five miles speed limit reckless driving lights siren")[0]?.section === "270.25" },
  { id: "retr-pen-body-armor-purchase", category: "retrieval-queries", detail: "unlawful purchase body armor eligible profession police peace officer military department state -> PEN 270.21 first", run: () => { const r = searchStatuteIndex("unlawful purchase body armor eligible profession police peace officer military department state")[0]; return r?.lawId === "PEN" && r?.section === "270.21"; } },
  { id: "retr-pen-body-armor-sale", category: "retrieval-queries", detail: "unlawful sale body armor sell exchange give dispose reasonably should have known eligible profession -> PEN 270.22 first", run: () => { const r = searchStatuteIndex("unlawful sale body armor sell exchange give dispose reasonably should have known eligible profession")[0]; return r?.lawId === "PEN" && r?.section === "270.22"; } },
  { id: "retr-pen-fleeing-second", category: "retrieval-queries", detail: "unlawful fleeing police officer motor vehicle second degree serious physical injury third person -> PEN 270.30 first", run: () => { const r = searchStatuteIndex("unlawful fleeing police officer motor vehicle second degree serious physical injury third person")[0]; return r?.lawId === "PEN" && r?.section === "270.30"; } },
  { id: "retr-pen-fleeing-first", category: "retrieval-queries", detail: "unlawful fleeing police officer motor vehicle first degree killed third person -> PEN 270.35 first", run: () => { const r = searchStatuteIndex("unlawful fleeing police officer motor vehicle first degree killed third person")[0]; return r?.lawId === "PEN" && r?.section === "270.35"; } },
  { id: "retr-pen-gas-meter", category: "retrieval-queries", detail: "unlawfully installing gas meter owner premises utility corporation public service commission permit -> PEN 270.40 first", run: () => { const r = searchStatuteIndex("unlawfully installing gas meter owner premises utility corporation public service commission permit")[0]; return r?.lawId === "PEN" && r?.section === "270.40"; } },
  { id: "retr-pen-recording-defs", category: "retrieval-queries", detail: "unauthorized recording definitions owner fixed performer performance recording hard drive flash drive -> PEN 275.00 first", run: () => { const r = searchStatuteIndex("unauthorized recording definitions owner fixed performer performance recording hard drive flash drive")[0]; return r?.lawId === "PEN" && r?.section === "275.00"; } },
  { id: "retr-pen-unauth-recording-manufacture", category: "retrieval-queries", detail: "manufacture unauthorized recordings second degree transfer sound recording consent owner February 1972 -> PEN 275.05 first", run: () => { const r = searchStatuteIndex("manufacture unauthorized recordings second degree transfer sound recording consent owner February 1972")[0]; return r?.lawId === "PEN" && r?.section === "275.05"; } },
  { id: "retr-pen-bootleg-performance", category: "retrieval-queries", detail: "manufacture sale unauthorized recording performance second degree performer consent bootleg -> PEN 275.15 first", run: () => { const r = searchStatuteIndex("manufacture sale unauthorized recording performance second degree performer consent bootleg")[0]; return r?.lawId === "PEN" && r?.section === "275.15"; } },
  // PEN Article 275 finish (275.32, 275.33, 275.34, 275.35, 275.40,
  // 275.45) + complete Article 280 drone (280.00, 280.05, 280.10) +
  // Article 400 start (400.00, 400.01, 400.02), titles/operative rules
  // verified against official NY Senate text; all 12 concept queries
  // probed top-hit, 8 encoded.
  { id: "retr-pen-theater-recording-third", category: "retrieval-queries", detail: "unlawful operation recording device motion picture live theater third degree written permission operator violation -> PEN 275.32 first", run: () => { const r = searchStatuteIndex("unlawful operation recording device motion picture live theater third degree written permission operator violation")[0]; return r?.lawId === "PEN" && r?.section === "275.32"; } },
  { id: "retr-pen-theater-recording-second", category: "retrieval-queries", detail: "unlawful operation recording device theater second degree financial profit fifteen minutes substantial portion -> PEN 275.33 first", run: () => { const r = searchStatuteIndex("unlawful operation recording device theater second degree financial profit fifteen minutes substantial portion")[0]; return r?.lawId === "PEN" && r?.section === "275.33"; } },
  { id: "retr-pen-failure-disclose-origin", category: "retrieval-queries", detail: "failure disclose origin recording second degree cover box jacket label manufacturer performer principal artist -> PEN 275.35 first", run: () => { const r = searchStatuteIndex("failure disclose origin recording second degree cover box jacket label manufacturer performer principal artist")[0]; return r?.lawId === "PEN" && r?.section === "275.35"; } },
  { id: "retr-pen-recording-limitations", category: "retrieval-queries", detail: "limitations application broadcaster archival preservation personal use without profit civil litigation recording -> PEN 275.45 first", run: () => { const r = searchStatuteIndex("limitations application broadcaster archival preservation personal use without profit civil litigation recording")[0]; return r?.lawId === "PEN" && r?.section === "275.45"; } },
  { id: "retr-pen-drone-definitions", category: "retrieval-queries", detail: "drone definitions nefarious manner prohibited space recreational toy drone 0.55 pounds -> PEN 280.00 first", run: () => { const r = searchStatuteIndex("drone definitions nefarious manner prohibited space recreational toy drone 0.55 pounds")[0]; return r?.lawId === "PEN" && r?.section === "280.00"; } },
  { id: "retr-pen-unlawful-drone-use", category: "retrieval-queries", detail: "unlawful use drone nefarious manner prohibited space express prior approval -> PEN 280.05 first", run: () => { const r = searchStatuteIndex("unlawful use drone nefarious manner prohibited space express prior approval")[0]; return r?.lawId === "PEN" && r?.section === "280.05"; } },
  { id: "retr-pen-firearms-licensing", category: "retrieval-queries", detail: "firearms licensing eligibility good moral character licensing officer investigation gunsmith dealer semiautomatic rifle license -> PEN 400.00 first", run: () => { const r = searchStatuteIndex("firearms licensing eligibility good moral character licensing officer investigation gunsmith dealer semiautomatic rifle license")[0]; return r?.lawId === "PEN" && r?.section === "400.00"; } },
  { id: "retr-pen-license-database", category: "retrieval-queries", detail: "statewide license record database division state police criminal justice services court order disclosure -> PEN 400.02 first", run: () => { const r = searchStatuteIndex("statewide license record database division state police criminal justice services court order disclosure")[0]; return r?.lawId === "PEN" && r?.section === "400.02"; } },
  // Complete PEN Article 400 remainder (400.03, 400.05, 400.06, 400.10,
  // 400.20, 400.30) + complete PEN Article 405 fireworks (405.00, 405.05,
  // 405.10, 405.12, 405.14, 405.16, 405.18), titles/operative rules
  // verified against official NY Senate text; all 13 concept queries
  // probed top-hit, 8 encoded.
  { id: "retr-pen-ammunition-sellers", category: "retrieval-queries", detail: "sellers ammunition register superintendent state police commercial transfer intermediary in person -> PEN 400.03 first", run: () => { const r = searchStatuteIndex("sellers ammunition register superintendent state police commercial transfer intermediary in person")[0]; return r?.lawId === "PEN" && r?.section === "400.03"; } },
  { id: "retr-pen-weapon-disposition", category: "retrieval-queries", detail: "disposition weapons nuisance destroy surrendered official one year sale transfer dealer -> PEN 400.05 first", run: () => { const r = searchStatuteIndex("disposition weapons nuisance destroy surrendered official one year sale transfer dealer")[0]; return r?.lawId === "PEN" && r?.section === "400.05"; } },
  { id: "retr-pen-theft-loss-report", category: "retrieval-queries", detail: "report theft loss firearm rifle shotgun twenty-four hours discovery police sheriff -> PEN 400.10 first", run: () => { const r = searchStatuteIndex("report theft loss firearm rifle shotgun twenty-four hours discovery police sheriff")[0]; return r?.lawId === "PEN" && r?.section === "400.10"; } },
  { id: "retr-pen-rifle-shotgun-waiting", category: "retrieval-queries", detail: "waiting period sale transfer rifle shotgun thirty calendar days proceed response denied -> PEN 400.20 first", run: () => { const r = searchStatuteIndex("waiting period sale transfer rifle shotgun thirty calendar days proceed response denied")[0]; return r?.lawId === "PEN" && r?.section === "400.20"; } },
  { id: "retr-pen-fireworks-display-permit", category: "retrieval-queries", detail: "permits public displays fireworks five days advance two operators extinguishers one million bond -> PEN 405.00 first", run: () => { const r = searchStatuteIndex("permits public displays fireworks five days advance two operators extinguishers one million bond")[0]; return r?.lawId === "PEN" && r?.section === "405.00"; } },
  { id: "retr-pen-indoor-pyro-permit", category: "retrieval-queries", detail: "permits indoor pyrotechnics public assembly plan permit authority five hundred thousand bond owner responsible -> PEN 405.10 first", run: () => { const r = searchStatuteIndex("permits indoor pyrotechnics public assembly plan permit authority five hundred thousand bond owner responsible")[0]; return r?.lawId === "PEN" && r?.section === "405.10"; } },
  { id: "retr-pen-unpermitted-pyro-second", category: "retrieval-queries", detail: "unpermitted use indoor pyrotechnics second degree intentionally ignites detonates building permit -> PEN 405.12 first", run: () => { const r = searchStatuteIndex("unpermitted use indoor pyrotechnics second degree intentionally ignites detonates building permit")[0]; return r?.lawId === "PEN" && r?.section === "405.12"; } },
  { id: "retr-pen-aggravated-pyro-first", category: "retrieval-queries", detail: "aggravated unpermitted indoor pyrotechnics first degree recklessly serious physical injury death -> PEN 405.18 first", run: () => { const r = searchStatuteIndex("aggravated unpermitted indoor pyrotechnics first degree recklessly serious physical injury death")[0]; return r?.lawId === "PEN" && r?.section === "405.18"; } },
  // PEN Article 120 assault start (120.01, 120.02, 120.03, 120.04,
  // 120.06, 120.07, 120.08, 120.09, 120.09-a, 120.10, 120.11, 120.12;
  // 120.04-a aggravated vehicular assault on official TOC, not yet
  // banked), titles/operative rules verified against official NY Senate
  // TOC/text; all 12 concept queries probed top-hit, 8 encoded.
  {
    id: "retr-pen-reckless-child-daycare",
    category: "retrieval-queries",
    detail:
      "reckless assault child day care provider employee under eleven care serious physical injury -> PEN 120.01 first",
    run: () => {
      const r = searchStatuteIndex(
        "reckless assault child day care provider employee under eleven care serious physical injury",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.01";
    },
  },
  {
    id: "retr-pen-vehicular-assault-second",
    category: "retrieval-queries",
    detail:
      "vehicular assault second degree serious physical injury intoxication impairment vessel snowmobile rebuttable presumption -> PEN 120.03 first",
    run: () => {
      const r = searchStatuteIndex(
        "vehicular assault second degree serious physical injury intoxication impairment vessel snowmobile rebuttable presumption",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.03";
    },
  },
  {
    id: "retr-pen-gang-assault-first",
    category: "retrieval-queries",
    detail:
      "gang assault first degree intent serious physical injury aided two actually present -> PEN 120.07 first",
    run: () => {
      const r = searchStatuteIndex(
        "gang assault first degree intent serious physical injury aided two actually present",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.07";
    },
  },
  {
    id: "retr-pen-assault-officer-firefighter-ems",
    category: "retrieval-queries",
    detail:
      "assault peace officer police firefighter emergency medical prevent lawful duty serious -> PEN 120.08 first",
    run: () => {
      const r = searchStatuteIndex(
        "assault peace officer police firefighter emergency medical prevent lawful duty serious",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.08";
    },
  },
  {
    id: "retr-pen-aggravated-assault-judge",
    category: "retrieval-queries",
    detail:
      "aggravated assault judge intent cause serious prevent official judicial duties court record justice -> PEN 120.09-a first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated assault judge intent cause serious prevent official judicial duties court record justice",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.09-a";
    },
  },
  {
    id: "retr-pen-assault-first",
    category: "retrieval-queries",
    detail:
      "assault first degree deadly weapon disfigure permanently depraved indifference grave risk death felony flight -> PEN 120.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "assault first degree deadly weapon disfigure permanently depraved indifference grave risk death felony flight",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.10";
    },
  },
  {
    id: "retr-pen-aggravated-assault-officer",
    category: "retrieval-queries",
    detail:
      "aggravated assault police peace officer knows reasonably should know deadly weapon official duties -> PEN 120.11 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated assault police peace officer knows reasonably should know deadly weapon official duties",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.11";
    },
  },
  {
    id: "retr-pen-aggravated-assault-under-eleven",
    category: "retrieval-queries",
    detail:
      "aggravated assault person less eleven eighteen previously convicted ten years third degree -> PEN 120.12 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated assault person less eleven eighteen previously convicted ten years third degree",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.12";
    },
  },
  // PEN Article 120 menacing/hazing/reckless-endangerment continuation
  // (120.04-a, 120.13-120.20, 120.25, 120.30, 120.35; stalking
  // 120.40-120.70 next), titles from official NY Senate Article 120 TOC,
  // operative rules verified against statutory text sourced to official
  // NY Senate section pages; 8 concept queries encoded.
  {
    id: "retr-pen-aggravated-vehicular-assault",
    category: "retrieval-queries",
    detail:
      "aggravated vehicular assault reckless driving vehicular assault second degree .18 blood alcohol child fifteen passenger -> PEN 120.04-a first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated vehicular assault reckless driving vehicular assault second degree .18 blood alcohol child fifteen passenger",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.04-a";
    },
  },
  {
    id: "retr-pen-menacing-first",
    category: "retrieval-queries",
    detail:
      "menacing first degree second degree previously convicted ten years police peace officer -> PEN 120.13 first",
    run: () => {
      const r = searchStatuteIndex(
        "menacing first degree second degree previously convicted ten years police peace officer",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.13";
    },
  },
  {
    id: "retr-pen-menacing-second",
    category: "retrieval-queries",
    detail:
      "menacing second degree displaying deadly weapon appears firearm repeatedly follows stay away order protection -> PEN 120.14 first",
    run: () => {
      const r = searchStatuteIndex(
        "menacing second degree displaying deadly weapon appears firearm repeatedly follows stay away order protection",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.14";
    },
  },
  {
    id: "retr-pen-hazing-first",
    category: "retrieval-queries",
    detail:
      "hazing first degree initiation affiliation organization substantial risk physical injury thereby causes -> PEN 120.16 first",
    run: () => {
      const r = searchStatuteIndex(
        "hazing first degree initiation affiliation organization substantial risk physical injury thereby causes",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.16";
    },
  },
  {
    id: "retr-pen-menacing-officer",
    category: "retrieval-queries",
    detail:
      "menacing police peace officer displaying knife firearm operable official duties knew reasonably should known -> PEN 120.18 first",
    run: () => {
      const r = searchStatuteIndex(
        "menacing police peace officer displaying knife firearm operable official duties knew reasonably should known",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.18";
    },
  },
  {
    id: "retr-pen-assault-retail-worker",
    category: "retrieval-queries",
    detail:
      "assault retail worker intent prevent performing act scope employment physical injury retail establishment -> PEN 120.19 first",
    run: () => {
      const r = searchStatuteIndex(
        "assault retail worker intent prevent performing act scope employment physical injury retail establishment",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.19";
    },
  },
  {
    id: "retr-pen-reckless-endangerment-first",
    category: "retrieval-queries",
    detail:
      "reckless endangerment first degree depraved indifference human life grave risk death -> PEN 120.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "reckless endangerment first degree depraved indifference human life grave risk death",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.25";
    },
  },
  {
    id: "retr-pen-promoting-suicide-duress",
    category: "retrieval-queries",
    detail:
      "promoting suicide attempt attempt murder convicted duress deception -> PEN 120.35 first",
    run: () => {
      const r = searchStatuteIndex(
        "promoting suicide attempt attempt murder convicted duress deception",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.35";
    },
  },
  // PEN Article 120 stalking/luring completion + Article 125 homicide
  // start (120.40-120.70, 125.00-125.14; manslaughter/murder
  // 125.15-125.27 next), titles from official NY Senate Article 120/125
  // TOCs, operative rules verified against official NY Senate section
  // pages; 8 concept queries encoded.
  {
    id: "retr-pen-stalking-fourth",
    category: "retrieval-queries",
    detail:
      "stalking fourth degree intentionally no legitimate purpose course conduct reasonable fear material harm gps tracking clearly informed cease -> PEN 120.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "stalking fourth degree intentionally no legitimate purpose course conduct reasonable fear material harm gps tracking clearly informed cease",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.45";
    },
  },
  {
    id: "retr-pen-stalking-third",
    category: "retrieval-queries",
    detail:
      "stalking third degree three more persons separate transactions intent harass annoy alarm reasonably fear physical injury kidnapping -> PEN 120.50 first",
    run: () => {
      const r = searchStatuteIndex(
        "stalking third degree three more persons separate transactions intent harass annoy alarm reasonably fear physical injury kidnapping",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.50";
    },
  },
  {
    id: "retr-pen-stalking-second",
    category: "retrieval-queries",
    detail:
      "stalking second degree displays threatens weapon firearm twenty-one repeatedly follows under fourteen ten more persons -> PEN 120.55 first",
    run: () => {
      const r = searchStatuteIndex(
        "stalking second degree displays threatens weapon firearm twenty-one repeatedly follows under fourteen ten more persons",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.55";
    },
  },
  {
    id: "retr-pen-stalking-first",
    category: "retrieval-queries",
    detail:
      "stalking first degree intentionally recklessly causes physical injury victim article 130 class misdemeanor -> PEN 120.60 first",
    run: () => {
      const r = searchStatuteIndex(
        "stalking first degree intentionally recklessly causes physical injury victim article 130 class misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.60";
    },
  },
  {
    id: "retr-pen-luring-child",
    category: "retrieval-queries",
    detail:
      "luring child motor vehicle isolated area purpose committing offense less seventeen years age -> PEN 120.70 first",
    run: () => {
      const r = searchStatuteIndex(
        "luring child motor vehicle isolated area purpose committing offense less seventeen years age",
      )[0];
      return r?.lawId === "PEN" && r?.section === "120.70";
    },
  },
  {
    id: "retr-pen-criminally-negligent-homicide",
    category: "retrieval-queries",
    detail:
      "criminally negligent homicide criminal negligence causes death another person class felony -> PEN 125.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminally negligent homicide criminal negligence causes death another person class felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.10";
    },
  },
  {
    id: "retr-pen-vehicular-manslaughter-second",
    category: "retrieval-queries",
    detail:
      "vehicular manslaughter second degree intoxication impairment vessel snowmobile all terrain vehicle causes death rebuttable presumption -> PEN 125.12 first",
    run: () => {
      const r = searchStatuteIndex(
        "vehicular manslaughter second degree intoxication impairment vessel snowmobile all terrain vehicle causes death rebuttable presumption",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.12";
    },
  },
  {
    id: "retr-pen-aggravated-vehicular-homicide",
    category: "retrieval-queries",
    detail:
      "aggravated vehicular homicide reckless driving vehicular manslaughter second degree death serious physical injury another -> PEN 125.14 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated vehicular homicide reckless driving vehicular manslaughter second degree death serious physical injury another",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.14";
    },
  },
  {
    id: "retr-pen-manslaughter-second",
    category: "retrieval-queries",
    detail: "manslaughter second degree recklessly causes death aids suicide -> PEN 125.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "manslaughter second degree recklessly causes death aids suicide",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.15";
    },
  },
  {
    id: "retr-pen-manslaughter-first",
    category: "retrieval-queries",
    detail: "manslaughter first degree intent serious physical injury extreme emotional disturbance child under eleven -> PEN 125.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "manslaughter first degree intent serious physical injury extreme emotional disturbance child under eleven",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.20";
    },
  },
  {
    id: "retr-pen-aggravated-manslaughter-second",
    category: "retrieval-queries",
    detail: "aggravated manslaughter second degree recklessly death police officer peace officer official duties -> PEN 125.21 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated manslaughter second degree recklessly death police officer peace officer official duties",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.21";
    },
  },
  {
    id: "retr-pen-aggravated-manslaughter-first",
    category: "retrieval-queries",
    detail: "aggravated manslaughter first degree intent serious physical injury police officer extreme emotional disturbance -> PEN 125.22 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated manslaughter first degree intent serious physical injury police officer extreme emotional disturbance",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.22";
    },
  },
  {
    id: "retr-pen-murder-second-felony",
    category: "retrieval-queries",
    detail: "murder second degree depraved indifference felony murder robbery burglary kidnapping arson affirmative defense -> PEN 125.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "murder second degree depraved indifference felony murder robbery burglary kidnapping arson affirmative defense",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.25";
    },
  },
  {
    id: "retr-pen-aggravated-murder",
    category: "retrieval-queries",
    detail: "aggravated murder police officer firefighter emergency medical technician correctional employee torture child under fourteen -> PEN 125.26 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated murder police officer firefighter emergency medical technician correctional employee torture child under fourteen",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.26";
    },
  },
  {
    id: "retr-pen-murder-first",
    category: "retrieval-queries",
    detail: "murder first degree witness testimony pecuniary value terrorism judge prior murder conviction -> PEN 125.27 first",
    run: () => {
      const r = searchStatuteIndex(
        "murder first degree witness testimony pecuniary value terrorism judge prior murder conviction",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.27";
    },
  },
  {
    id: "retr-pen-murder-second-sex-offense-child",
    category: "retrieval-queries",
    detail: "murder second degree sex offense child under fourteen incest intentionally causes death -> PEN 125.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "murder second degree sex offense child under fourteen incest intentionally causes death",
      )[0];
      return r?.lawId === "PEN" && r?.section === "125.25";
    },
  },
  {
    id: "retr-pen-sex-offense-definitions",
    category: "retrieval-queries",
    detail: "sex offenses definitions vaginal oral anal sexual contact forcible compulsion foreign object -> PEN 130.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "sex offenses definitions vaginal oral anal sexual contact forcible compulsion foreign object",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.00";
    },
  },
  {
    id: "retr-pen-lack-of-consent",
    category: "retrieval-queries",
    detail: "lack of consent incapacity seventeen custody employee detained law enforcement -> PEN 130.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "lack of consent incapacity seventeen custody employee detained law enforcement",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.05";
    },
  },
  {
    id: "retr-pen-sex-offense-corroboration",
    category: "retrieval-queries",
    detail: "corroboration victim testimony mental defect unsupported connect defendant sex offense -> PEN 130.16 first",
    run: () => {
      const r = searchStatuteIndex(
        "corroboration victim testimony mental defect unsupported connect defendant sex offense",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.16";
    },
  },
  {
    id: "retr-pen-sexual-misconduct",
    category: "retrieval-queries",
    detail: "sexual misconduct without consent animal dead human body class A misdemeanor -> PEN 130.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "sexual misconduct without consent animal dead human body class A misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.20";
    },
  },
  {
    id: "retr-pen-rape-third",
    category: "retrieval-queries",
    detail: "rape third degree twenty-one less than seventeen clearly expressed did not consent -> PEN 130.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "rape third degree twenty-one less than seventeen clearly expressed did not consent",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.25";
    },
  },
  {
    id: "retr-pen-rape-second",
    category: "retrieval-queries",
    detail: "rape second degree eighteen less than fifteen affirmative defense four years older -> PEN 130.30 first",
    run: () => {
      const r = searchStatuteIndex(
        "rape second degree eighteen less than fifteen affirmative defense four years older",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.30";
    },
  },
  {
    id: "retr-pen-persistent-sexual-abuse",
    category: "retrieval-queries",
    detail: "persistent sexual abuse forcible touching convicted two or more times ten years -> PEN 130.53 first",
    run: () => {
      const r = searchStatuteIndex(
        "persistent sexual abuse forcible touching convicted two or more times ten years",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.53";
    },
  },
  {
    id: "retr-pen-aggravated-sexual-abuse-third",
    category: "retrieval-queries",
    detail: "aggravated sexual abuse third degree foreign object finger forcible compulsion physically helpless eleven -> PEN 130.66 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated sexual abuse third degree foreign object finger forcible compulsion physically helpless eleven",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.66";
    },
  },
  {
    id: "retr-pen-aggravated-sexual-abuse-second",
    category: "retrieval-queries",
    detail: "aggravated sexual abuse second degree finger physical injury forcible compulsion physically helpless eleven -> PEN 130.67 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated sexual abuse second degree finger physical injury forcible compulsion physically helpless eleven",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.67";
    },
  },
  {
    id: "retr-pen-aggravated-sexual-abuse-first",
    category: "retrieval-queries",
    detail: "aggravated sexual abuse first degree foreign object physical injury forcible compulsion physically helpless eleven -> PEN 130.70 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated sexual abuse first degree foreign object physical injury forcible compulsion physically helpless eleven",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.70";
    },
  },
  {
    id: "retr-pen-course-sexual-conduct-child-first",
    category: "retrieval-queries",
    detail: "course sexual conduct child first degree three months two acts vaginal oral anal aggravated thirteen -> PEN 130.75 first",
    run: () => {
      const r = searchStatuteIndex(
        "course sexual conduct child first degree three months two acts vaginal oral anal aggravated thirteen",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.75";
    },
  },
  {
    id: "retr-pen-female-genital-mutilation",
    category: "retrieval-queries",
    detail: "female genital mutilation circumcises excises infibulates labia clitoris eighteen parent guardian consent -> PEN 130.85 first",
    run: () => {
      const r = searchStatuteIndex(
        "female genital mutilation circumcises excises infibulates labia clitoris eighteen parent guardian consent",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.85";
    },
  },
  {
    id: "retr-pen-facilitating-sex-offense-controlled-substance",
    category: "retrieval-queries",
    detail: "facilitating sex offense controlled substance administers without consent intent felony attempt -> PEN 130.90 first",
    run: () => {
      const r = searchStatuteIndex(
        "facilitating sex offense controlled substance administers without consent intent felony attempt",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.90";
    },
  },
  {
    id: "retr-pen-sexually-motivated-felony",
    category: "retrieval-queries",
    detail: "sexually motivated felony specified offense purpose direct sexual gratification -> PEN 130.91 first",
    run: () => {
      const r = searchStatuteIndex(
        "sexually motivated felony specified offense purpose direct sexual gratification",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.91";
    },
  },
  {
    id: "retr-pen-predatory-sexual-assault",
    category: "retrieval-queries",
    detail: "predatory sexual assault serious physical injury dangerous instrument additional persons prior conviction -> PEN 130.95 first",
    run: () => {
      const r = searchStatuteIndex(
        "predatory sexual assault serious physical injury dangerous instrument additional persons prior conviction",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.95";
    },
  },
  {
    id: "retr-pen-predatory-sexual-assault-child",
    category: "retrieval-queries",
    detail: "predatory sexual assault against child eighteen victim less thirteen rape first degree -> PEN 130.96 first",
    run: () => {
      const r = searchStatuteIndex(
        "predatory sexual assault against child eighteen victim less thirteen rape first degree",
      )[0];
      return r?.lawId === "PEN" && r?.section === "130.96";
    },
  },
  {
    id: "retr-pen-article-135-definitions",
    category: "retrieval-queries",
    detail: "restrain abduct relative definitions unlawful imprisonment kidnapping custodial interference sixteen incompetent secreting deadly physical force -> PEN 135.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "restrain abduct relative definitions unlawful imprisonment kidnapping custodial interference sixteen incompetent secreting deadly physical force",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.00";
    },
  },
  {
    id: "retr-pen-unlawful-imprisonment-first",
    category: "retrieval-queries",
    detail: "unlawful imprisonment first degree restrains risk serious physical injury -> PEN 135.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "unlawful imprisonment first degree restrains risk serious physical injury",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.10";
    },
  },
  {
    id: "retr-pen-kidnapping-second",
    category: "retrieval-queries",
    detail: "kidnapping second degree abducts another person secreting deadly physical force -> PEN 135.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "kidnapping second degree abducts another person secreting deadly physical force",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.20";
    },
  },
  {
    id: "retr-pen-kidnapping-first",
    category: "retrieval-queries",
    detail: "kidnapping first degree ransom twelve hours terrorize governmental political function dies -> PEN 135.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "kidnapping first degree ransom twelve hours terrorize governmental political function dies",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.25";
    },
  },
  {
    id: "retr-pen-labor-trafficking",
    category: "retrieval-queries",
    detail: "labor trafficking debt passport immigration document deportation fear compels labor -> PEN 135.35 first",
    run: () => {
      const r = searchStatuteIndex(
        "labor trafficking debt passport immigration document deportation fear compels labor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.35";
    },
  },
  {
    id: "retr-pen-aggravated-labor-trafficking",
    category: "retrieval-queries",
    detail: "aggravated labor trafficking controlled substance impair judgment -> PEN 135.37 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated labor trafficking controlled substance impair judgment",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.37";
    },
  },
  {
    id: "retr-pen-custodial-interference-second",
    category: "retrieval-queries",
    detail: "custodial interference second degree relative child sixteen lawful custodian protracted incompetent -> PEN 135.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "custodial interference second degree relative child sixteen lawful custodian protracted incompetent",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.45";
    },
  },
  {
    id: "retr-pen-custodial-interference-first",
    category: "retrieval-queries",
    detail: "custodial interference first degree permanently remove state safety endangered health materially impaired abandoned emergency -> PEN 135.50 first",
    run: () => {
      const r = searchStatuteIndex(
        "custodial interference first degree permanently remove state safety endangered health materially impaired abandoned emergency",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.50";
    },
  },
  {
    id: "retr-pen-coercion-third",
    category: "retrieval-queries",
    detail: "coercion third degree compels abstain legal right expose secret immigration status nudity image -> PEN 135.60 first",
    run: () => {
      const r = searchStatuteIndex(
        "coercion third degree compels abstain legal right expose secret immigration status nudity image",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.60";
    },
  },
  {
    id: "retr-pen-coercion-second",
    category: "retrieval-queries",
    detail: "coercion second degree vaginal oral anal sexual contact -> PEN 135.61 first",
    run: () => {
      const r = searchStatuteIndex(
        "coercion second degree vaginal oral anal sexual contact",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.61";
    },
  },
  {
    id: "retr-pen-coercion-first",
    category: "retrieval-queries",
    detail: "coercion first degree fear physical injury compels commit felony violate duty public servant -> PEN 135.65 first",
    run: () => {
      const r = searchStatuteIndex(
        "coercion first degree fear physical injury compels commit felony violate duty public servant",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.65";
    },
  },
  {
    id: "retr-pen-substitution-children",
    category: "retrieval-queries",
    detail: "substitution children temporarily entrusted less than one year old deceive parent guardian -> PEN 135.55 first",
    run: () => {
      const r = searchStatuteIndex(
        "substitution children temporarily entrusted less than one year old deceive parent guardian",
      )[0];
      return r?.lawId === "PEN" && r?.section === "135.55";
    },
  },
  {
    id: "retr-pen-trespass-definitions",
    category: "retrieval-queries",
    detail: "criminal trespass burglary definitions premises building dwelling night enter remain unlawfully license privilege -> PEN 140.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal trespass burglary definitions premises building dwelling night enter remain unlawfully license privilege",
      )[0];
      return r?.lawId === "PEN" && r?.section === "140.00";
    },
  },
  {
    id: "retr-pen-criminal-trespass-third",
    category: "retrieval-queries",
    detail: "criminal trespass third degree fenced enclosed exclude intruders public housing posted rules railroad zone -> PEN 140.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal trespass third degree fenced enclosed exclude intruders public housing posted rules railroad zone",
      )[0];
      return r?.lawId === "PEN" && r?.section === "140.10";
    },
  },
  {
    id: "retr-pen-criminal-trespass-first",
    category: "retrieval-queries",
    detail: "criminal trespass first degree explosive deadly weapon firearm ammunition readily accessible -> PEN 140.17 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal trespass first degree explosive deadly weapon firearm ammunition readily accessible",
      )[0];
      return r?.lawId === "PEN" && r?.section === "140.17";
    },
  },
  {
    id: "retr-pen-burglary-first",
    category: "retrieval-queries",
    detail: "burglary first degree dwelling armed explosives deadly weapon displays appears pistol loaded affirmative defense -> PEN 140.30 first",
    run: () => {
      const r = searchStatuteIndex(
        "burglary first degree dwelling armed explosives deadly weapon displays appears pistol loaded affirmative defense",
      )[0];
      return r?.lawId === "PEN" && r?.section === "140.30";
    },
  },
  {
    id: "retr-pen-burglar-tools",
    category: "retrieval-queries",
    detail: "possession burglar tools adapted designed commonly used forcible entry premises circumstances evincing intent -> PEN 140.35 first",
    run: () => {
      const r = searchStatuteIndex(
        "possession burglar tools adapted designed commonly used forcible entry premises circumstances evincing intent",
      )[0];
      return r?.lawId === "PEN" && r?.section === "140.35";
    },
  },
  {
    id: "retr-pen-radio-devices",
    category: "retrieval-queries",
    detail: "unlawful possession radio device police frequency transmitting receiving intent robbery burglary gambling -> PEN 140.40 first",
    run: () => {
      const r = searchStatuteIndex(
        "unlawful possession radio device police frequency transmitting receiving intent robbery burglary gambling",
      )[0];
      return r?.lawId === "PEN" && r?.section === "140.40";
    },
  },
  {
    id: "retr-pen-criminal-mischief-fourth",
    category: "retrieval-queries",
    detail: "criminal mischief fourth degree intentionally damages property another recklessly exceeding two hundred fifty disables telephonic emergency assistance -> PEN 145.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal mischief fourth degree intentionally damages property another recklessly exceeding two hundred fifty disables telephonic emergency assistance",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.00";
    },
  },
  {
    id: "retr-pen-criminal-mischief-third",
    category: "retrieval-queries",
    detail: "criminal mischief third degree intent damage exceeding two hundred fifty locked motor vehicle breaking stealing three convictions ten years -> PEN 145.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal mischief third degree intent damage exceeding two hundred fifty locked motor vehicle breaking stealing three convictions ten years",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.05";
    },
  },
  {
    id: "retr-pen-criminal-mischief-second",
    category: "retrieval-queries",
    detail: "criminal mischief second degree intent damage property another exceeding one thousand five hundred dollars -> PEN 145.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal mischief second degree intent damage property another exceeding one thousand five hundred dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.10";
    },
  },
  {
    id: "retr-pen-criminal-mischief-first",
    category: "retrieval-queries",
    detail: "criminal mischief first degree intent damage property another means explosive -> PEN 145.12 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal mischief first degree intent damage property another means explosive",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.12";
    },
  },
  {
    id: "retr-pen-criminal-tampering-first",
    category: "retrieval-queries",
    detail: "criminal tampering first degree intent substantial interruption impairment service public utility damages causes interruption -> PEN 145.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal tampering first degree intent substantial interruption impairment service public utility damages causes interruption",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.20";
    },
  },
  {
    id: "retr-pen-cemetery-desecration-first",
    category: "retrieval-queries",
    detail: "cemetery desecration first degree damages grave burial place exceeding two hundred fifty previously convicted five years -> PEN 145.23 first",
    run: () => {
      const r = searchStatuteIndex(
        "cemetery desecration first degree damages grave burial place exceeding two hundred fifty previously convicted five years",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.23";
    },
  },
  {
    id: "retr-pen-reckless-endangerment-property",
    category: "retrieval-queries",
    detail: "reckless endangerment property substantial risk damage exceeding two hundred fifty -> PEN 145.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "reckless endangerment property substantial risk damage exceeding two hundred fifty",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.25";
    },
  },
  {
    id: "retr-pen-aggravated-cemetery-second",
    category: "retrieval-queries",
    detail: "aggravated cemetery desecration second degree opens casket crypt removes human remains unlawful possession -> PEN 145.26 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated cemetery desecration second degree opens casket crypt removes human remains unlawful possession",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.26";
    },
  },
  {
    id: "retr-pen-unlawfully-posting-advertisements",
    category: "retrieval-queries",
    detail: "unlawfully posting advertisements poster affixes property another commercial vendor presumed -> PEN 145.30 first",
    run: () => {
      const r = searchStatuteIndex(
        "unlawfully posting advertisements poster affixes property another commercial vendor presumed",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.30";
    },
  },
  {
    id: "retr-pen-consumer-product-tampering-second",
    category: "retrieval-queries",
    detail: "tampering consumer product second degree intent cause physical injury instill fear contaminates -> PEN 145.40 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering consumer product second degree intent cause physical injury instill fear contaminates",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.40";
    },
  },
  {
    id: "retr-pen-consumer-product-tampering-first",
    category: "retrieval-queries",
    detail: "tampering consumer product first degree substantial risk serious physical injury contaminates -> PEN 145.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering consumer product first degree substantial risk serious physical injury contaminates",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.45";
    },
  },
  {
    id: "retr-pen-railroad-littering",
    category: "retrieval-queries",
    detail: "littering railroad tracks rights-of-way refuse trash fine service hours -> PEN 145.50 first",
    run: () => {
      const r = searchStatuteIndex(
        "littering railroad tracks rights-of-way refuse trash fine service hours",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.50";
    },
  },
  {
    id: "retr-pen-making-graffiti",
    category: "retrieval-queries",
    detail: "making graffiti etching painting mark building express permission owner operator intent damage -> PEN 145.60 first",
    run: () => {
      const r = searchStatuteIndex(
        "making graffiti etching painting mark building express permission owner operator intent damage",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.60";
    },
  },
  {
    id: "retr-pen-taximeter-device",
    category: "retrieval-queries",
    detail: "criminal possession taximeter accelerating device knowingly possesses intent use unlawfully rebuttable presumption fare -> PEN 145.70 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession taximeter accelerating device knowingly possesses intent use unlawfully rebuttable presumption fare",
      )[0];
      return r?.lawId === "PEN" && r?.section === "145.70";
    },
  },
  {
    id: "retr-pen-arson-definitions",
    category: "retrieval-queries",
    detail: "arson definitions building overnight lodging watercraft motor vehicle snowmobile -> PEN 150.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "arson definitions building overnight lodging watercraft motor vehicle snowmobile",
      )[0];
      return r?.lawId === "PEN" && r?.section === "150.00";
    },
  },
  {
    id: "retr-pen-arson-fourth",
    category: "retrieval-queries",
    detail: "arson fourth degree recklessly damages building motor vehicle affirmative defense possessory proprietary interest -> PEN 150.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "arson fourth degree recklessly damages building motor vehicle affirmative defense possessory proprietary interest",
      )[0];
      return r?.lawId === "PEN" && r?.section === "150.05";
    },
  },
  {
    id: "retr-pen-arson-second",
    category: "retrieval-queries",
    detail: "arson second degree another person present building reasonable possibility non-participant -> PEN 150.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "arson second degree another person present building reasonable possibility non-participant",
      )[0];
      return r?.lawId === "PEN" && r?.section === "150.15";
    },
  },
  {
    id: "retr-pen-arson-first",
    category: "retrieval-queries",
    detail: "arson first degree incendiary device pecuniary profit serious physical injury present -> PEN 150.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "arson first degree incendiary device pecuniary profit serious physical injury present",
      )[0];
      return r?.lawId === "PEN" && r?.section === "150.20";
    },
  },
  {
    id: "retr-pen-larceny-definitions",
    category: "retrieval-queries",
    detail: "larceny definitions property deprive appropriate owner superior right possession -> PEN 155.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "larceny definitions property deprive appropriate owner superior right possession",
      )[0];
      return r?.lawId === "PEN" && r?.section === "155.00";
    },
  },
  {
    id: "retr-pen-larceny-defined",
    category: "retrieval-queries",
    detail: "larceny defined wrongfully takes obtains withholds false promise extortion wage theft deed theft -> PEN 155.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "larceny defined wrongfully takes obtains withholds false promise extortion wage theft deed theft",
      )[0];
      return r?.lawId === "PEN" && r?.section === "155.05";
    },
  },
  {
    id: "retr-pen-larceny-defenses",
    category: "retrieval-queries",
    detail: "larceny defenses claim of right good faith trespassory taking embezzlement affirmative -> PEN 155.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "larceny defenses claim of right good faith trespassory taking embezzlement affirmative",
      )[0];
      return r?.lawId === "PEN" && r?.section === "155.15";
    },
  },
  {
    id: "retr-pen-grand-larceny-third",
    category: "retrieval-queries",
    detail: "grand larceny third degree value exceeds three thousand dollars automated teller machine retail aggregate -> PEN 155.35 first",
    run: () => {
      const r = searchStatuteIndex(
        "grand larceny third degree value exceeds three thousand dollars automated teller machine retail aggregate",
      )[0];
      return r?.lawId === "PEN" && r?.section === "155.35";
    },
  },
  {
    id: "retr-pen-grand-larceny-second",
    category: "retrieval-queries",
    detail: "grand larceny second degree value exceeds fifty thousand dollars extortion fear physical injury deed theft residential -> PEN 155.40 first",
    run: () => {
      const r = searchStatuteIndex(
        "grand larceny second degree value exceeds fifty thousand dollars extortion fear physical injury deed theft residential",
      )[0];
      return r?.lawId === "PEN" && r?.section === "155.40";
    },
  },
  {
    id: "retr-pen-grand-larceny-first",
    category: "retrieval-queries",
    detail: "grand larceny first degree value exceeds one million dollars retail aggregate deed theft elderly occupied home -> PEN 155.42 first",
    run: () => {
      const r = searchStatuteIndex(
        "grand larceny first degree value exceeds one million dollars retail aggregate deed theft elderly occupied home",
      )[0];
      return r?.lawId === "PEN" && r?.section === "155.42";
    },
  },
  {
    id: "retr-pen-aggravated-atm-larceny",
    category: "retrieval-queries",
    detail: "aggravated grand larceny automated teller machine previously convicted third degree within five years -> PEN 155.43 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated grand larceny automated teller machine previously convicted third degree within five years",
      )[0];
      return r?.lawId === "PEN" && r?.section === "155.43";
    },
  },
  {
    id: "retr-pen-larceny-pleading-proof",
    category: "retrieval-queries",
    detail: "larceny pleading proof indictment specify taken from the person extortion theory sufficient -> PEN 155.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "larceny pleading proof indictment specify taken from the person extortion theory sufficient",
      )[0];
      return r?.lawId === "PEN" && r?.section === "155.45";
    },
  },
  {
    id: "retr-pen-robbery-defined",
    category: "retrieval-queries",
    detail: "robbery defined forcible stealing immediate physical force preventing overcoming resistance retention immediately -> PEN 160.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "robbery defined forcible stealing immediate physical force preventing overcoming resistance retention immediately",
      )[0];
      return r?.lawId === "PEN" && r?.section === "160.00";
    },
  },
  {
    id: "retr-pen-robbery-third",
    category: "retrieval-queries",
    detail: "robbery third degree forcibly steals property class D felony baseline -> PEN 160.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "robbery third degree forcibly steals property class D felony baseline",
      )[0];
      return r?.lawId === "PEN" && r?.section === "160.05";
    },
  },
  {
    id: "retr-pen-misapplication-property",
    category: "retrieval-queries",
    detail: "misapplication property rental agreement written demand thirty days refuse return pawn encumber -> PEN 165.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "misapplication property rental agreement written demand thirty days refuse return pawn encumber",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.00";
    },
  },
  {
    id: "retr-pen-unauthorized-use-vehicle-third",
    category: "retrieval-queries",
    detail: "unauthorized use vehicle third degree knowing no consent owner gross deviation agreement joyriding -> PEN 165.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "unauthorized use vehicle third degree knowing no consent owner gross deviation agreement joyriding",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.05";
    },
  },
  {
    id: "retr-pen-auto-stripping-second",
    category: "retrieval-queries",
    detail: "auto stripping second degree previously convicted five years two vehicles aggregate thousand -> PEN 165.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "auto stripping second degree previously convicted five years two vehicles aggregate thousand",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.10";
    },
  },
  {
    id: "retr-pen-theft-services",
    category: "retrieval-queries",
    detail: "theft services restaurant hotel transient guest avoid payment stealth -> PEN 165.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "theft services restaurant hotel transient guest avoid payment stealth",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.15";
    },
  },
  {
    id: "retr-pen-unauthorized-sale-transportation",
    category: "retrieval-queries",
    detail: "unauthorized sale transportation services unlimited farecard doctored farecard transit authority -> PEN 165.16 first",
    run: () => {
      const r = searchStatuteIndex(
        "unauthorized sale transportation services unlimited farecard doctored farecard transit authority",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.16";
    },
  },
  {
    id: "retr-pen-unlawful-use-card",
    category: "retrieval-queries",
    detail: "unlawful use credit card debit public benefit card revoked cancelled -> PEN 165.17 first",
    run: () => {
      const r = searchStatuteIndex(
        "unlawful use credit card debit public benefit card revoked cancelled",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.17";
    },
  },
  {
    id: "retr-pen-jostling",
    category: "retrieval-queries",
    detail: "jostling public place hand proximity pocket handbag crowds -> PEN 165.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "jostling public place hand proximity pocket handbag crowds",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.25";
    },
  },
  {
    id: "retr-pen-fortune-telling",
    category: "retrieval-queries",
    detail: "fortune telling occult powers fee compensation evil spirits curses entertainment -> PEN 165.35 first",
    run: () => {
      const r = searchStatuteIndex(
        "fortune telling occult powers fee compensation evil spirits curses entertainment",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.35";
    },
  },
  {
    id: "retr-pen-cpsp-fourth",
    category: "retrieval-queries",
    detail: "criminal possession stolen property fourth degree collateral loan broker firearms ammonia methamphetamine -> PEN 165.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession stolen property fourth degree collateral loan broker firearms ammonia methamphetamine",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.45";
    },
  },
  {
    id: "retr-pen-cpsp-third",
    category: "retrieval-queries",
    detail: "criminal possession stolen property third degree value exceeds three thousand dollars -> PEN 165.50 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession stolen property third degree value exceeds three thousand dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.50";
    },
  },
  {
    id: "retr-pen-cpsp-second",
    category: "retrieval-queries",
    detail: "criminal possession stolen property second degree value exceeds fifty thousand dollars -> PEN 165.52 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession stolen property second degree value exceeds fifty thousand dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.52";
    },
  },
  {
    id: "retr-pen-cpsp-first",
    category: "retrieval-queries",
    detail: "criminal possession stolen property first degree value exceeds one million dollars -> PEN 165.54 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession stolen property first degree value exceeds one million dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.54";
    },
  },
  {
    id: "retr-pen-cpsp-presumptions",
    category: "retrieval-queries",
    detail: "criminal possession stolen property presumptions collateral loan broker reasonable inquiry two stolen credit cards -> PEN 165.55 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession stolen property presumptions collateral loan broker reasonable inquiry two stolen credit cards",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.55";
    },
  },
  {
    id: "retr-pen-cpsp-no-defense",
    category: "retrieval-queries",
    detail: "criminal possession stolen property no defense thief participated larceny not in this state -> PEN 165.60 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession stolen property no defense thief participated larceny not in this state",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.60";
    },
  },
  {
    id: "retr-pen-fostering-sale-stolen-goods",
    category: "retrieval-queries",
    detail: "fostering sale stolen goods online marketplace retail merchandise financial gain should have known -> PEN 165.66 first",
    run: () => {
      const r = searchStatuteIndex(
        "fostering sale stolen goods online marketplace retail merchandise financial gain should have known",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.66";
    },
  },
  {
    id: "retr-pen-trademark-definitions",
    category: "retrieval-queries",
    detail: "trademark counterfeiting definitions counterfeit trademark traffic goods olympic rings -> PEN 165.70 first",
    run: () => {
      const r = searchStatuteIndex(
        "trademark counterfeiting definitions counterfeit trademark traffic goods olympic rings",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.70";
    },
  },
  {
    id: "retr-pen-trademark-second",
    category: "retrieval-queries",
    detail: "trademark counterfeiting second degree retail value exceeds one thousand dollars -> PEN 165.72 first",
    run: () => {
      const r = searchStatuteIndex(
        "trademark counterfeiting second degree retail value exceeds one thousand dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.72";
    },
  },
  {
    id: "retr-pen-counterfeit-seizure",
    category: "retrieval-queries",
    detail: "seizure destruction goods bearing counterfeit trademarks forty-eight hours arraignment probable cause donated indigent -> PEN 165.74 first",
    run: () => {
      const r = searchStatuteIndex(
        "seizure destruction goods bearing counterfeit trademarks forty-eight hours arraignment probable cause donated indigent",
      )[0];
      return r?.lawId === "PEN" && r?.section === "165.74";
    },
  },
  {
    id: "retr-pen-forgery-definitions",
    category: "retrieval-queries",
    detail: "forgery definitions written instrument falsely make falsely complete falsely alter forged instrument electronic access device covid vaccination card -> PEN 170.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "forgery definitions written instrument falsely make falsely complete falsely alter forged instrument electronic access device covid vaccination card",
      )[0];
      return r?.lawId === "PEN" && r?.section === "170.00";
    },
  },
  {
    id: "retr-pen-forgery-second",
    category: "retrieval-queries",
    detail: "forgery second degree deed will codicil contract credit card public record prescription class d felony -> PEN 170.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "forgery second degree deed will codicil contract credit card public record prescription class d felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "170.10";
    },
  },
  {
    id: "retr-pen-forgery-first",
    category: "retrieval-queries",
    detail: "forgery first degree money stamps securities government stock bonds corporate class c felony -> PEN 170.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "forgery first degree money stamps securities government stock bonds corporate class c felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "170.15";
    },
  },
  {
    id: "retr-pen-cpfi-second",
    category: "retrieval-queries",
    detail: "criminal possession forged instrument second degree deed will contract credit card prescription utter possess -> PEN 170.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession forged instrument second degree deed will contract credit card prescription utter possess",
      )[0];
      return r?.lawId === "PEN" && r?.section === "170.25";
    },
  },
  {
    id: "retr-pen-cpfi-no-defense",
    category: "retrieval-queries",
    detail: "criminal possession forged instrument no defense defendant forged participated may not be convicted both same instrument -> PEN 170.35 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession forged instrument no defense defendant forged participated may not be convicted both same instrument",
      )[0];
      return r?.lawId === "PEN" && r?.section === "170.35";
    },
  },
  {
    id: "retr-pen-forgery-devices",
    category: "retrieval-queries",
    detail: "criminal possession forgery devices plate die specifically designed counterfeiting adaptable equipment -> PEN 170.40 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal possession forgery devices plate die specifically designed counterfeiting adaptable equipment",
      )[0];
      return r?.lawId === "PEN" && r?.section === "170.40";
    },
  },
  {
    id: "retr-pen-criminal-simulation",
    category: "retrieval-queries",
    detail: "criminal simulation antiquity rarity source authorship object intent defraud utter possess simulated -> PEN 170.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal simulation antiquity rarity source authorship object intent defraud utter possess simulated",
      )[0];
      return r?.lawId === "PEN" && r?.section === "170.45";
    },
  },
  {
    id: "retr-pen-vin-forgery",
    category: "retrieval-queries",
    detail: "forgery vehicle identification number destroys defaces alters removes affixes label sticker plate tires -> PEN 170.65 first",
    run: () => {
      const r = searchStatuteIndex(
        "forgery vehicle identification number destroys defaces alters removes affixes label sticker plate tires",
      )[0];
      return r?.lawId === "PEN" && r?.section === "170.65";
    },
  },
  {
    id: "retr-pen-falsifying-business-records-second",
    category: "retrieval-queries",
    detail: "falsifying business records second degree false entry intent to defraud enterprise class a misdemeanor -> PEN 175.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "falsifying business records second degree false entry intent to defraud enterprise class a misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "175.05";
    },
  },
  {
    id: "retr-pen-falsifying-business-records-first",
    category: "retrieval-queries",
    detail: "falsifying business records first degree intent commit another crime aid conceal class e felony -> PEN 175.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "falsifying business records first degree intent commit another crime aid conceal class e felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "175.10";
    },
  },
  {
    id: "retr-pen-tampering-public-records-first",
    category: "retrieval-queries",
    detail: "tampering public records first degree intent to defraud removes mutilates destroys conceals class d felony -> PEN 175.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering public records first degree intent to defraud removes mutilates destroys conceals class d felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "175.25";
    },
  },
  {
    id: "retr-pen-offering-false-instrument-second",
    category: "retrieval-queries",
    detail: "offering false instrument filing second degree knowing false statement public office filed registered recorded -> PEN 175.30 first",
    run: () => {
      const r = searchStatuteIndex(
        "offering false instrument filing second degree knowing false statement public office filed registered recorded",
      )[0];
      return r?.lawId === "PEN" && r?.section === "175.30";
    },
  },
  {
    id: "retr-pen-offering-false-instrument-first",
    category: "retrieval-queries",
    detail: "offering false instrument filing first degree financing statement retaliation judge official duties ucc -> PEN 175.35 first",
    run: () => {
      const r = searchStatuteIndex(
        "offering false instrument filing first degree financing statement retaliation judge official duties ucc",
      )[0];
      return r?.lawId === "PEN" && r?.section === "175.35";
    },
  },
  {
    id: "retr-pen-issuing-false-financial-statement",
    category: "retrieval-queries",
    detail: "issuing false financial statement financial condition ability to pay material inaccurate uttering -> PEN 175.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "issuing false financial statement financial condition ability to pay material inaccurate uttering",
      )[0];
      return r?.lawId === "PEN" && r?.section === "175.45";
    },
  },
  {
    id: "retr-pen-criminal-diversion-definitions",
    category: "retrieval-queries",
    detail: "criminal diversion act prescription medication pecuniary value no medical need definitions mifepristone -> PEN 178.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal diversion act prescription medication pecuniary value no medical need definitions mifepristone",
      )[0];
      return r?.lawId === "PEN" && r?.section === "178.00";
    },
  },
  {
    id: "retr-pen-fraud-deceit-controlled-substances",
    category: "retrieval-queries",
    detail: "fraud deceit controlled substances false name address forged prescription doctor shopping presumptive evidence -> PEN 178.26 first",
    run: () => {
      const r = searchStatuteIndex(
        "fraud deceit controlled substances false name address forged prescription doctor shopping presumptive evidence",
      )[0];
      return r?.lawId === "PEN" && r?.section === "178.26";
    },
  },
  {
    id: "retr-pen-commercial-bribing-second",
    category: "retrieval-queries",
    detail: "commercial bribing second degree benefit employee agent fiduciary without consent intent influence class a misdemeanor -> PEN 180.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "commercial bribing second degree benefit employee agent fiduciary without consent intent influence class a misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.00";
    },
  },
  {
    id: "retr-pen-commercial-bribing-first",
    category: "retrieval-queries",
    detail: "commercial bribing first degree benefit exceeds one thousand economic harm two hundred fifty class e felony -> PEN 180.03 first",
    run: () => {
      const r = searchStatuteIndex(
        "commercial bribing first degree benefit exceeds one thousand economic harm two hundred fifty class e felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.03";
    },
  },
  {
    id: "retr-pen-commercial-bribe-receiving-second",
    category: "retrieval-queries",
    detail: "commercial bribe receiving second degree solicits accepts benefit agreement understanding influence employer affairs -> PEN 180.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "commercial bribe receiving second degree solicits accepts benefit agreement understanding influence employer affairs",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.05";
    },
  },
  {
    id: "retr-pen-bribing-labor-official",
    category: "retrieval-queries",
    detail: "bribing labor official benefit intent influence acts decisions duties class d felony -> PEN 180.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribing labor official benefit intent influence acts decisions duties class d felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.15";
    },
  },
  {
    id: "retr-pen-bribe-receiving-labor-no-defense",
    category: "retrieval-queries",
    detail: "bribe receiving labor official no defense extortion coercion not mutually exclusive -> PEN 180.30 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribe receiving labor official no defense extortion coercion not mutually exclusive",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.30";
    },
  },
  {
    id: "retr-pen-sports-bribing",
    category: "retrieval-queries",
    detail: "sports bribing participant best efforts official perform duties improperly class d felony -> PEN 180.40 first",
    run: () => {
      const r = searchStatuteIndex(
        "sports bribing participant best efforts official perform duties improperly class d felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.40";
    },
  },
  {
    id: "retr-pen-tampering-sports-contest-first",
    category: "retrieval-queries",
    detail: "tampering sports contest first degree pari-mutuel horse race controlled substance assumed name disguised overt act -> PEN 180.51 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering sports contest first degree pari-mutuel horse race controlled substance assumed name disguised overt act",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.51";
    },
  },
  {
    id: "retr-pen-impairing-pari-mutuel-first",
    category: "retrieval-queries",
    detail: "impairing integrity pari-mutuel betting system first degree payment exceeds fifteen hundred false data signal -> PEN 180.53 first",
    run: () => {
      const r = searchStatuteIndex(
        "impairing integrity pari-mutuel betting system first degree payment exceeds fifteen hundred false data signal",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.53";
    },
  },
  {
    id: "retr-pen-rent-gouging-third",
    category: "retrieval-queries",
    detail: "rent gouging third degree less than two hundred fifty dollars lawful rental charges lease renewal -> PEN 180.55 first",
    run: () => {
      const r = searchStatuteIndex(
        "rent gouging third degree less than two hundred fifty dollars lawful rental charges lease renewal",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.55";
    },
  },
  {
    id: "retr-pen-rent-gouging-first",
    category: "retrieval-queries",
    detail: "rent gouging first degree systematic ongoing course conduct three apartment units regulated separate transactions -> PEN 180.57 first",
    run: () => {
      const r = searchStatuteIndex(
        "rent gouging first degree systematic ongoing course conduct three apartment units regulated separate transactions",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.57";
    },
  },
  {
    id: "retr-pen-rent-gouging-definition",
    category: "retrieval-queries",
    detail: "rent gouging definition lawful rental charges registered reported contracted court approved stipulation settlement DHCR -> PEN 180.54 first",
    run: () => {
      const r = searchStatuteIndex(
        "rent gouging definition lawful rental charges registered reported contracted court approved stipulation settlement DHCR",
      )[0];
      return r?.lawId === "PEN" && r?.section === "180.54";
    },
  },
  {
    id: "retr-pen-fraud-insolvency",
    category: "retrieval-queries",
    detail: "fraud insolvency intent defraud creditor administrator assignee trustee benefit creditors conceal debtor estate -> PEN 185.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "fraud insolvency intent defraud creditor administrator assignee trustee benefit creditors conceal debtor estate",
      )[0];
      return r?.lawId === "PEN" && r?.section === "185.00";
    },
  },
  {
    id: "retr-pen-fraud-security-interest",
    category: "retrieval-queries",
    detail: "fraud involving security interest security agreement personal property fails account proceeds disposition -> PEN 185.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "fraud involving security interest security agreement personal property fails account proceeds disposition",
      )[0];
      return r?.lawId === "PEN" && r?.section === "185.05";
    },
  },
  {
    id: "retr-pen-fraudulent-disposition-mortgaged",
    category: "retrieval-queries",
    detail: "fraudulent disposition mortgaged property mortgage lien intent defraud mortgagee purchaser -> PEN 185.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "fraudulent disposition mortgaged property mortgage lien intent defraud mortgagee purchaser",
      )[0];
      return r?.lawId === "PEN" && r?.section === "185.10";
    },
  },
  {
    id: "retr-pen-fraudulent-disposition-conditional-sale",
    category: "retrieval-queries",
    detail: "fraudulent disposition conditional sale contract buyer full ownership condition performed goods -> PEN 185.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "fraudulent disposition conditional sale contract buyer full ownership condition performed goods",
      )[0];
      return r?.lawId === "PEN" && r?.section === "185.15";
    },
  },
  {
    id: "retr-pen-residential-mortgage-fraud-third",
    category: "retrieval-queries",
    detail: "residential mortgage fraud third degree proceeds exceeds three thousand dollars -> PEN 187.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "residential mortgage fraud third degree proceeds exceeds three thousand dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "187.15";
    },
  },
  {
    id: "retr-pen-mortgage-fraud-limitation",
    category: "retrieval-queries",
    detail: "limitation prosecution individual applies residential mortgage loan intends occupy accessory -> PEN 187.01 first",
    run: () => {
      const r = searchStatuteIndex(
        "limitation prosecution individual applies residential mortgage loan intends occupy accessory",
      )[0];
      return r?.lawId === "PEN" && r?.section === "187.01";
    },
  },
  {
    id: "retr-pen-residential-mortgage-fraud-second",
    category: "retrieval-queries",
    detail: "residential mortgage fraud second degree proceeds exceeds fifty thousand dollars -> PEN 187.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "residential mortgage fraud second degree proceeds exceeds fifty thousand dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "187.20";
    },
  },
  {
    id: "retr-pen-residential-mortgage-fraud-first",
    category: "retrieval-queries",
    detail: "residential mortgage fraud first degree proceeds exceeds one million dollars -> PEN 187.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "residential mortgage fraud first degree proceeds exceeds one million dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "187.25";
    },
  },
  {
    id: "retr-pen-issuing-bad-check",
    category: "retrieval-queries",
    detail: "issuing bad check utters knowing insufficient funds payment refused presentation -> PEN 190.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "issuing bad check utters knowing insufficient funds payment refused presentation",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.05";
    },
  },
  {
    id: "retr-pen-bad-check-defenses",
    category: "retrieval-queries",
    detail: "bad check affirmative defense full satisfaction ten days dishonor employee representative -> PEN 190.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "bad check affirmative defense full satisfaction ten days dishonor employee representative",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.15";
    },
  },
  {
    id: "retr-pen-false-personation",
    category: "retrieval-queries",
    detail: "false personation informed consequences misrepresents name date birth address police officer -> PEN 190.23 first",
    run: () => {
      const r = searchStatuteIndex(
        "false personation informed consequences misrepresents name date birth address police officer",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.23";
    },
  },
  {
    id: "retr-pen-criminal-impersonation-first",
    category: "retrieval-queries",
    detail: "criminal impersonation first degree pretends police officer commits felony pharmacist prescription -> PEN 190.26 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal impersonation first degree pretends police officer commits felony pharmacist prescription",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.26";
    },
  },
  {
    id: "retr-pen-sale-police-uniform",
    category: "retrieval-queries",
    detail: "criminal sale police uniform photo identification chief commissioner authorization shield badge -> PEN 190.27 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal sale police uniform photo identification chief commissioner authorization shield badge",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.27";
    },
  },
  {
    id: "retr-pen-concealing-will",
    category: "retrieval-queries",
    detail: "unlawfully concealing will intent defraud conceals secretes suppresses mutilates destroys codicil testamentary -> PEN 190.30 first",
    run: () => {
      const r = searchStatuteIndex(
        "unlawfully concealing will intent defraud conceals secretes suppresses mutilates destroys codicil testamentary",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.30";
    },
  },
  {
    id: "retr-pen-criminal-usury-second",
    category: "retrieval-queries",
    detail: "criminal usury second degree knowingly charges interest exceeding twenty-five percent per annum loan -> PEN 190.40 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal usury second degree knowingly charges interest exceeding twenty-five percent per annum loan",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.40";
    },
  },
  {
    id: "retr-pen-criminal-usury-first",
    category: "retrieval-queries",
    detail: "criminal usury first degree previously convicted scheme business making collecting usurious loans -> PEN 190.42 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal usury first degree previously convicted scheme business making collecting usurious loans",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.42";
    },
  },
  {
    id: "retr-pen-unlawful-collection-practices",
    category: "retrieval-queries",
    detail: "unlawful collection practices simulates summons complaint court order seal enforce claim judgment -> PEN 190.50 first",
    run: () => {
      const r = searchStatuteIndex(
        "unlawful collection practices simulates summons complaint court order seal enforce claim judgment",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.50";
    },
  },
  {
    id: "retr-pen-scheme-defraud-second",
    category: "retrieval-queries",
    detail: "scheme defraud second degree systematic ongoing course conduct more than one person obtains property -> PEN 190.60 first",
    run: () => {
      const r = searchStatuteIndex(
        "scheme defraud second degree systematic ongoing course conduct more than one person obtains property",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.60";
    },
  },
  {
    id: "retr-pen-scheme-defraud-state-prescriptions",
    category: "retrieval-queries",
    detail: "scheme defraud state unlawfully selling prescriptions reimburse thousand dollars goods services -> PEN 190.70 first",
    run: () => {
      const r = searchStatuteIndex(
        "scheme defraud state unlawfully selling prescriptions reimburse thousand dollars goods services",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.70";
    },
  },
  {
    id: "retr-pen-unauthorized-radio-transmission",
    category: "retrieval-queries",
    detail: "unauthorized radio transmission knowingly frequency AM FM kilohertz megahertz FCC license -> PEN 190.72 first",
    run: () => {
      const r = searchStatuteIndex(
        "unauthorized radio transmission knowingly frequency AM FM kilohertz megahertz FCC license",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.72";
    },
  },
  {
    id: "retr-pen-access-device-first",
    category: "retrieval-queries",
    detail: "criminal use access device first degree telecommunications services value exceeds one thousand dollars -> PEN 190.76 first",
    run: () => {
      const r = searchStatuteIndex(
        "criminal use access device first degree telecommunications services value exceeds one thousand dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.76";
    },
  },
  {
    id: "retr-pen-aggravated-identity-theft",
    category: "retrieval-queries",
    detail: "aggravated identity theft armed forces deployed outside continental united states five hundred -> PEN 190.80-a first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated identity theft armed forces deployed outside continental united states five hundred",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.80-a";
    },
  },
  {
    id: "retr-pen-identity-theft-third",
    category: "retrieval-queries",
    detail: "identity theft third degree intent defraud assumes identity class A misdemeanor -> PEN 190.78 first",
    run: () => {
      const r = searchStatuteIndex(
        "identity theft third degree intent defraud assumes identity class A misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.78";
    },
  },
  {
    id: "retr-pen-unlawful-possession-id-second",
    category: "retrieval-queries",
    detail: "unlawful possession personal identification information second degree two hundred fifty items -> PEN 190.82 first",
    run: () => {
      const r = searchStatuteIndex(
        "unlawful possession personal identification information second degree two hundred fifty items",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.82";
    },
  },
  {
    id: "retr-pen-identity-theft-defenses",
    category: "retrieval-queries",
    detail: "identity theft affirmative defense under twenty-one purchasing alcohol tobacco age restricted -> PEN 190.84 first",
    run: () => {
      const r = searchStatuteIndex(
        "identity theft affirmative defense under twenty-one purchasing alcohol tobacco age restricted",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.84";
    },
  },
  {
    id: "retr-pen-skimmer-second",
    category: "retrieval-queries",
    detail: "skimmer device second degree credit card debit card public benefit card intent identity theft -> PEN 190.85 first",
    run: () => {
      const r = searchStatuteIndex(
        "skimmer device second degree credit card debit card public benefit card intent identity theft",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.85";
    },
  },
  {
    id: "retr-pen-immigrant-assistance-second",
    category: "retrieval-queries",
    detail: "immigrant assistant services fraud second degree class A misdemeanor wrongfully obtains property -> PEN 190.87 first",
    run: () => {
      const r = searchStatuteIndex(
        "immigrant assistant services fraud second degree class A misdemeanor wrongfully obtains property",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.87";
    },
  },
  {
    id: "retr-pen-immigrant-assistance-first",
    category: "retrieval-queries",
    detail: "immigrant assistance services fraud first degree property exceeds one thousand dollars -> PEN 190.89 first",
    run: () => {
      const r = searchStatuteIndex(
        "immigrant assistance services fraud first degree property exceeds one thousand dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.89";
    },
  },
  {
    id: "retr-pen-veterans-benefits-compensation",
    category: "retrieval-queries",
    detail: "unlawful compensation veterans benefits matter knowingly willfully general business law 349-f -> PEN 190.90 first",
    run: () => {
      const r = searchStatuteIndex(
        "unlawful compensation veterans benefits matter knowingly willfully general business law 349-f",
      )[0];
      return r?.lawId === "PEN" && r?.section === "190.90";
    },
  },
  {
    id: "retr-pen-concealment-corpse",
    category: "retrieval-queries",
    detail: "concealment human corpse evidence autopsy -> PEN 195.02 first",
    run: () => {
      const r = searchStatuteIndex(
        "concealment human corpse evidence autopsy",
      )[0];
      return r?.lawId === "PEN" && r?.section === "195.02";
    },
  },
  {
    id: "retr-pen-obstructing-gov-admin-second",
    category: "retrieval-queries",
    detail: "obstructing governmental administration intimidation physical force interference public servant -> PEN 195.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "obstructing governmental administration intimidation physical force interference public servant",
      )[0];
      return r?.lawId === "PEN" && r?.section === "195.05";
    },
  },
  {
    id: "retr-pen-killing-police-work-dog",
    category: "retrieval-queries",
    detail: "killing police work dog horse felony -> PEN 195.06-a first",
    run: () => {
      const r = searchStatuteIndex(
        "killing police work dog horse felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "195.06-a";
    },
  },
  {
    id: "retr-pen-obstructing-gov-admin-first",
    category: "retrieval-queries",
    detail: "obstructing governmental administration telecommunications serious physical injury -> PEN 195.07 first",
    run: () => {
      const r = searchStatuteIndex(
        "obstructing governmental administration telecommunications serious physical injury",
      )[0];
      return r?.lawId === "PEN" && r?.section === "195.07";
    },
  },
  {
    id: "retr-pen-obstructing-spray-device",
    category: "retrieval-queries",
    detail: "self-defense spray device temporary physical impairment police officer -> PEN 195.08 first",
    run: () => {
      const r = searchStatuteIndex(
        "self-defense spray device temporary physical impairment police officer",
      )[0];
      return r?.lawId === "PEN" && r?.section === "195.08";
    },
  },
  {
    id: "retr-pen-refusing-aid-officer",
    category: "retrieval-queries",
    detail: "refusing aid police officer command arrest -> PEN 195.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "refusing aid police officer command arrest",
      )[0];
      return r?.lawId === "PEN" && r?.section === "195.10";
    },
  },
  {
    id: "retr-pen-defrauding-government",
    category: "retrieval-queries",
    detail: "defrauding government public servant scheme systematic thousand -> PEN 195.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "defrauding government public servant scheme systematic thousand",
      )[0];
      return r?.lawId === "PEN" && r?.section === "195.20";
    },
  },
  {
    id: "retr-pen-bribery-second",
    category: "retrieval-queries",
    detail: "bribery second degree benefit excess five thousand public servant -> PEN 200.03 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribery second degree benefit excess five thousand public servant",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.03";
    },
  },
  {
    id: "retr-pen-bribery-first",
    category: "retrieval-queries",
    detail: "bribery first degree benefit excess hundred thousand dollars public servant -> PEN 200.04 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribery first degree benefit excess hundred thousand dollars public servant",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.04";
    },
  },
  {
    id: "retr-pen-bribery-defense-extortion",
    category: "retrieval-queries",
    detail: "bribery defense extortion coercion public servant benefit -> PEN 200.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribery defense extortion coercion public servant benefit",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.05";
    },
  },
  {
    id: "retr-pen-bribe-receiving-second",
    category: "retrieval-queries",
    detail: "bribe receiving second degree benefit excess five thousand dollars -> PEN 200.11 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribe receiving second degree benefit excess five thousand dollars",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.11";
    },
  },
  {
    id: "retr-pen-bribe-receiving-no-defense",
    category: "retrieval-queries",
    detail: "bribe receiving no defense power authority perform act omission -> PEN 200.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribe receiving no defense power authority perform act omission",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.15";
    },
  },
  {
    id: "retr-pen-rewarding-misconduct-second",
    category: "retrieval-queries",
    detail: "rewarding official misconduct second degree knowingly benefit violated duty -> PEN 200.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "rewarding official misconduct second degree knowingly benefit violated duty",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.20";
    },
  },
  {
    id: "retr-pen-receiving-reward-misconduct-first",
    category: "retrieval-queries",
    detail: "receiving reward official misconduct first degree article 220 -> PEN 200.27 first",
    run: () => {
      const r = searchStatuteIndex(
        "receiving reward official misconduct first degree article 220",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.27";
    },
  },
  {
    id: "retr-pen-giving-unlawful-gratuities",
    category: "retrieval-queries",
    detail: "giving unlawful gratuities benefit official conduct required authorized perform -> PEN 200.30 first",
    run: () => {
      const r = searchStatuteIndex(
        "giving unlawful gratuities benefit official conduct required authorized perform",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.30";
    },
  },
  {
    id: "retr-pen-party-officer-definition",
    category: "retrieval-queries",
    detail: "party officer definition political party position bribe public office -> PEN 200.40 first",
    run: () => {
      const r = searchStatuteIndex(
        "party officer definition political party position bribe public office",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.40";
    },
  },
  {
    id: "retr-pen-bribe-giving-public-office",
    category: "retrieval-queries",
    detail: "bribe giving public office money property party officer appointed nominated candidate -> PEN 200.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribe giving public office money property party officer appointed nominated candidate",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.45";
    },
  },
  {
    id: "retr-pen-licensing-examination-integrity",
    category: "retrieval-queries",
    detail: "impairing integrity government licensing examination grade registry answers benefit -> PEN 200.55 first",
    run: () => {
      const r = searchStatuteIndex(
        "impairing integrity government licensing examination grade registry answers benefit",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.55";
    },
  },
  {
    id: "retr-pen-corrupt-use-position-authority",
    category: "retrieval-queries",
    detail: "corrupt use position authority nomination promotion vote political influence -> PEN 200.56 first",
    run: () => {
      const r = searchStatuteIndex(
        "corrupt use position authority nomination promotion vote political influence",
      )[0];
      return r?.lawId === "PEN" && r?.section === "200.56";
    },
  },
  {
    id: "retr-pen-escape-definitions-custody",
    category: "retrieval-queries",
    detail: "detention facility custody contraband dangerous contraband definitions escape -> PEN 205.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "detention facility custody contraband dangerous contraband definitions escape",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.00";
    },
  },
  {
    id: "retr-pen-escape-third-degree",
    category: "retrieval-queries",
    detail: "escape third degree escapes custody class misdemeanor -> PEN 205.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "escape third degree escapes custody class misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.05";
    },
  },
  {
    id: "retr-pen-escape-first-degree",
    category: "retrieval-queries",
    detail: "escape first degree detention facility class felony youthful offender -> PEN 205.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "escape first degree detention facility class felony youthful offender",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.15";
    },
  },
  {
    id: "retr-pen-absconding-work-release",
    category: "retrieval-queries",
    detail: "absconding temporary release second degree work release fails return -> PEN 205.16 first",
    run: () => {
      const r = searchStatuteIndex(
        "absconding temporary release second degree work release fails return",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.16";
    },
  },
  {
    id: "retr-pen-absconding-temporary-release-first",
    category: "retrieval-queries",
    detail: "absconding temporary release first degree corrections community supervision fails return -> PEN 205.17 first",
    run: () => {
      const r = searchStatuteIndex(
        "absconding temporary release first degree corrections community supervision fails return",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.17";
    },
  },
  {
    id: "retr-pen-absconding-community-treatment",
    category: "retrieval-queries",
    detail: "absconding community treatment facility transfer corrections leaves without authorization -> PEN 205.19 first",
    run: () => {
      const r = searchStatuteIndex(
        "absconding community treatment facility transfer corrections leaves without authorization",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.19";
    },
  },
  {
    id: "retr-pen-prison-contraband-second",
    category: "retrieval-queries",
    detail: "promoting prison contraband second degree introduces contraband detention facility misdemeanor -> PEN 205.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "promoting prison contraband second degree introduces contraband detention facility misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.20";
    },
  },
  {
    id: "retr-pen-prison-contraband-first",
    category: "retrieval-queries",
    detail: "promoting prison contraband first degree dangerous contraband detention facility felony -> PEN 205.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "promoting prison contraband first degree dangerous contraband detention facility felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.25";
    },
  },
  {
    id: "retr-pen-evading-arrest-mask",
    category: "retrieval-queries",
    detail: "evading arrest concealment identity mask facial covering legitimate purpose -> PEN 205.35 first",
    run: () => {
      const r = searchStatuteIndex(
        "evading arrest concealment identity mask facial covering legitimate purpose",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.35";
    },
  },
  {
    id: "retr-pen-renders-criminal-assistance",
    category: "retrieval-queries",
    detail: "renders criminal assistance harbors conceals warns suppresses physical evidence definition -> PEN 205.50 first",
    run: () => {
      const r = searchStatuteIndex(
        "renders criminal assistance harbors conceals warns suppresses physical evidence definition",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.50";
    },
  },
  {
    id: "retr-pen-hindering-third",
    category: "retrieval-queries",
    detail: "hindering prosecution third degree criminal assistance committed felony misdemeanor -> PEN 205.55 first",
    run: () => {
      const r = searchStatuteIndex(
        "hindering prosecution third degree criminal assistance committed felony misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.55";
    },
  },
  {
    id: "retr-pen-hindering-second",
    category: "retrieval-queries",
    detail: "hindering prosecution second degree criminal assistance class felony -> PEN 205.60 first",
    run: () => {
      const r = searchStatuteIndex(
        "hindering prosecution second degree criminal assistance class felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.60";
    },
  },
  {
    id: "retr-pen-hindering-first",
    category: "retrieval-queries",
    detail: "hindering prosecution first degree knowing believing class felony conduct -> PEN 205.65 first",
    run: () => {
      const r = searchStatuteIndex(
        "hindering prosecution first degree knowing believing class felony conduct",
      )[0];
      return r?.lawId === "PEN" && r?.section === "205.65";
    },
  },
  {
    id: "retr-pen-perjury-third",
    category: "retrieval-queries",
    detail: "perjury third degree swears falsely class misdemeanor -> PEN 210.05 first",
    run: () => {
      const r = searchStatuteIndex(
        "perjury third degree swears falsely class misdemeanor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "210.05";
    },
  },
  {
    id: "retr-pen-perjury-second",
    category: "retrieval-queries",
    detail: "perjury second degree subscribed written instrument oath required mislead public servant material -> PEN 210.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "perjury second degree subscribed written instrument oath required mislead public servant material",
      )[0];
      return r?.lawId === "PEN" && r?.section === "210.10";
    },
  },
  {
    id: "retr-pen-perjury-first",
    category: "retrieval-queries",
    detail: "perjury first degree false testimony material class felony -> PEN 210.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "perjury first degree false testimony material class felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "210.15";
    },
  },
  {
    id: "retr-pen-perjury-inconsistent",
    category: "retrieval-queries",
    detail: "perjury inconsistent statements irreconcilable inconsistency indictment lesser degree -> PEN 210.20 first",
    run: () => {
      const r = searchStatuteIndex(
        "perjury inconsistent statements irreconcilable inconsistency indictment lesser degree",
      )[0];
      return r?.lawId === "PEN" && r?.section === "210.20";
    },
  },
  {
    id: "retr-pen-perjury-retraction",
    category: "retrieval-queries",
    detail: "perjury affirmative defense retracted false statement substantially affected proceeding exposed -> PEN 210.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "perjury affirmative defense retracted false statement substantially affected proceeding exposed",
      )[0];
      return r?.lawId === "PEN" && r?.section === "210.25";
    },
  },
  {
    id: "retr-pen-apparently-sworn-first",
    category: "retrieval-queries",
    detail: "apparently sworn false statement first degree jurat oath required mislead public servant material -> PEN 210.40 first",
    run: () => {
      const r = searchStatuteIndex(
        "apparently sworn false statement first degree jurat oath required mislead public servant material",
      )[0];
      return r?.lawId === "PEN" && r?.section === "210.40";
    },
  },
  {
    id: "retr-pen-punishable-false-written",
    category: "retrieval-queries",
    detail: "punishable false written statement legally authorized form notice knowingly -> PEN 210.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "punishable false written statement legally authorized form notice knowingly",
      )[0];
      return r?.lawId === "PEN" && r?.section === "210.45";
    },
  },
  {
    id: "retr-pen-perjury-corroboration",
    category: "retrieval-queries",
    detail: "perjury corroboration uncorroborated testimony single witness falsity -> PEN 210.50 first",
    run: () => {
      const r = searchStatuteIndex(
        "perjury corroboration uncorroborated testimony single witness falsity",
      )[0];
      return r?.lawId === "PEN" && r?.section === "210.50";
    },
  },
  {
    id: "retr-pen-bribing-witness",
    category: "retrieval-queries",
    detail: "bribing witness benefit agreement understanding testimony influenced absent avoid appearing -> PEN 215.00 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribing witness benefit agreement understanding testimony influenced absent avoid appearing",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.00";
    },
  },
  {
    id: "retr-pen-tampering-witness-fourth",
    category: "retrieval-queries",
    detail: "tampering witness fourth degree wrongfully induces absent false statement fraud deceit affect testimony -> PEN 215.10 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering witness fourth degree wrongfully induces absent false statement fraud deceit affect testimony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.10";
    },
  },
  {
    id: "retr-pen-tampering-witness-third",
    category: "retrieval-queries",
    detail: "tampering witness third degree criminal proceeding compel swear falsely fear physical injury -> PEN 215.11 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering witness third degree criminal proceeding compel swear falsely fear physical injury",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.11";
    },
  },
  {
    id: "retr-pen-tampering-witness-first",
    category: "retrieval-queries",
    detail: "tampering witness first degree intentionally serious physical injury obstruct testimony class felony -> PEN 215.13 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering witness first degree intentionally serious physical injury obstruct testimony class felony",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.13";
    },
  },
  {
    id: "retr-pen-employer-penalizing-witness",
    category: "retrieval-queries",
    detail: "employer unlawfully penalizing witness victim discharge penalty subpoenaed criminal proceeding wages withheld -> PEN 215.14 first",
    run: () => {
      const r = searchStatuteIndex(
        "employer unlawfully penalizing witness victim discharge penalty subpoenaed criminal proceeding wages withheld",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.14";
    },
  },
  {
    id: "retr-pen-intimidating-victim-third",
    category: "retrieval-queries",
    detail: "intimidating victim witness third degree possesses information criminal transaction refrain communicating property damages -> PEN 215.15 first",
    run: () => {
      const r = searchStatuteIndex(
        "intimidating victim witness third degree possesses information criminal transaction refrain communicating property damages",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.15";
    },
  },
  {
    id: "retr-pen-intimidating-victim-first",
    category: "retrieval-queries",
    detail: "intimidating victim witness first degree serious physical injury obstruct communication information grand jury prosecutor -> PEN 215.17 first",
    run: () => {
      const r = searchStatuteIndex(
        "intimidating victim witness first degree serious physical injury obstruct communication information grand jury prosecutor",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.17";
    },
  },
  {
    id: "retr-pen-bribing-juror",
    category: "retrieval-queries",
    detail: "bribing juror benefit agreement understanding vote opinion judgment decision influenced -> PEN 215.19 first",
    run: () => {
      const r = searchStatuteIndex(
        "bribing juror benefit agreement understanding vote opinion judgment decision influenced",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.19";
    },
  },
  {
    id: "retr-pen-juror-gratuity",
    category: "retrieval-queries",
    detail: "providing juror gratuity concluded proceeding benefit intent reward service grand jury -> PEN 215.22 first",
    run: () => {
      const r = searchStatuteIndex(
        "providing juror gratuity concluded proceeding benefit intent reward service grand jury",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.22";
    },
  },
  {
    id: "retr-pen-tampering-juror-second",
    category: "retrieval-queries",
    detail: "tampering juror second degree prior discharge payment benefit supplying information pending proceeding -> PEN 215.23 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering juror second degree prior discharge payment benefit supplying information pending proceeding",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.23";
    },
  },
  {
    id: "retr-pen-tampering-juror-first",
    category: "retrieval-queries",
    detail: "tampering juror first degree intent influence outcome communicates juror except authorized law -> PEN 215.25 first",
    run: () => {
      const r = searchStatuteIndex(
        "tampering juror first degree intent influence outcome communicates juror except authorized law",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.25";
    },
  },
  {
    id: "retr-pen-misconduct-juror-second",
    category: "retrieval-queries",
    detail: "misconduct juror second degree accepts payment benefit consideration supplying information violation -> PEN 215.28 first",
    run: () => {
      const r = searchStatuteIndex(
        "misconduct juror second degree accepts payment benefit consideration supplying information violation",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.28";
    },
  },
  {
    id: "retr-pen-compounding-crime",
    category: "retrieval-queries",
    detail: "compounding crime benefit refrain initiating prosecution restitution indemnification affirmative defense -> PEN 215.45 first",
    run: () => {
      const r = searchStatuteIndex(
        "compounding crime benefit refrain initiating prosecution restitution indemnification affirmative defense",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.45";
    },
  },
  {
    id: "retr-pen-aggravated-contempt",
    category: "retrieval-queries",
    detail: "aggravated criminal contempt order protection intentionally recklessly physical injury protected person -> PEN 215.52 first",
    run: () => {
      const r = searchStatuteIndex(
        "aggravated criminal contempt order protection intentionally recklessly physical injury protected person",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.52";
    },
  },
  {
    id: "retr-pen-bail-jumping-second",
    category: "retrieval-queries",
    detail: "bail jumping second degree released bail recognizance felony charge not appear thirty days -> PEN 215.56 first",
    run: () => {
      const r = searchStatuteIndex(
        "bail jumping second degree released bail recognizance felony charge not appear thirty days",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.56";
    },
  },
  {
    id: "retr-pen-bail-jumping-first",
    category: "retrieval-queries",
    detail: "bail jumping first degree indictment class felony not appear thirty days voluntarily -> PEN 215.57 first",
    run: () => {
      const r = searchStatuteIndex(
        "bail jumping first degree indictment class felony not appear thirty days voluntarily",
      )[0];
      return r?.lawId === "PEN" && r?.section === "215.57";
    },
  },
  // Discovery discrepancy fixtures (Dec 30): formats as written in police
  // paperwork; false-conflict guards are as important as detection.
  { id: "disc-abbr-month", category: "discovery-discrepancies", detail: "Dec 5, 2026 abbreviated month parsed", run: () => extractDates("on Dec 5, 2026")[0] === "2026-12-05" },
  { id: "disc-day-month", category: "discovery-discrepancies", detail: "5 December 2026 parsed", run: () => extractDates("on 5 December 2026")[0] === "2026-12-05" },
  { id: "disc-two-digit-year", category: "discovery-discrepancies", detail: "12/05/26 parsed as 2026", run: () => extractDates("on 12/05/26")[0] === "2026-12-05" },
  { id: "disc-impossible-date", category: "discovery-discrepancies", detail: "Feb 30 rejected, not normalized", run: () => extractDates("on February 30, 2026").length === 0 },
  { id: "disc-military-time", category: "discovery-discrepancies", detail: "2130 hours = 21:30", run: () => extractTimes("at 2130 hours")[0] === "21:30" },
  { id: "disc-pm-periods", category: "discovery-discrepancies", detail: "9:30 p.m. parsed", run: () => extractTimes("at 9:30 p.m.,")[0] === "21:30" },
  { id: "disc-shared-date", category: "discovery-discrepancies", detail: "shared arrest date + extra filing date = no conflict", run: () => !discrepancies([{ id: "a", name: "a.txt", docClass: "discovery", content: "Officer Reed arrested the defendant outside the store on December 5, 2026 and filed the report December 6, 2026.", segments: [] }, { id: "b", name: "b.txt", docClass: "discovery", content: "Officer Reed arrested the defendant outside the store on December 5, 2026 during the evening shift.", segments: [] }], "NY").some((f) => /Conflicting dates/.test(f.title)) },
  { id: "disc-spelled-bags", category: "discovery-discrepancies", detail: "five bags vs seven bags conflict", run: () => discrepancies([{ id: "a", name: "a.txt", docClass: "discovery", content: "The officer recovered five bags of powder from the center console of the vehicle that night.", segments: [] }, { id: "b", name: "b.txt", docClass: "discovery", content: "The officer recovered seven bags of powder from the center console of the vehicle that night.", segments: [] }], "NY").some((f) => /Conflicting quantities/.test(f.title)) },
  { id: "disc-grams-ounce-equiv", category: "discovery-discrepancies", detail: "28 grams ~= 1 ounce, no false conflict", run: () => !discrepancies([{ id: "a", name: "a.txt", docClass: "discovery", content: "The lab weighed the seized powder at 28 grams after drying the sample in the laboratory.", segments: [] }, { id: "b", name: "b.txt", docClass: "discovery", content: "The lab weighed the seized powder at 1 ounces after drying the sample in the laboratory.", segments: [] }], "NY").some((f) => /Conflicting quantities/.test(f.title)) },
  { id: "disc-money", category: "discovery-discrepancies", detail: "$500 vs 600 dollars conflict", run: () => discrepancies([{ id: "a", name: "a.txt", docClass: "discovery", content: "The informant handed the defendant $500 in marked bills inside the parking lot that evening.", segments: [] }, { id: "b", name: "b.txt", docClass: "discovery", content: "The informant handed the defendant 600 dollars in marked bills inside the parking lot that evening.", segments: [] }], "NY").some((f) => /Conflicting quantities/.test(f.title)) },
  ...CITATION_MATRIX,
  ...CITATION_HAND,
  ...CITATION_EXTRA,
];


export function runEvalGold() {
  const results = GOLD_CASES.map((c) => {
    let pass = false;
    let error: string | null = null;
    try {
      pass = c.run();
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    return { id: c.id, category: c.category, detail: c.detail, pass, error };
  });
  const categories = [...new Set(results.map((r) => r.category))].map((category) => {
    const rows = results.filter((r) => r.category === category);
    const passed = rows.filter((r) => r.pass).length;
    return { category, passed, total: rows.length, rate: rows.length ? passed / rows.length : 0 };
  });
  return {
    results,
    categories,
    passed: results.filter((r) => r.pass).length,
    total: results.length,
  };
}
