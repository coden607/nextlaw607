/**
 * NY criminal eval gold sets — deterministic, offline, clean-room.
 * Fixtures are synthetic/public-domain-style only: no LexisNexis/Westlaw
 * headnotes, annotations, or citator data. Failing cases are gaps to fix
 * in product code, never expectations edited silently to pass.
 */
import { checkBrief, searchStatuteIndex } from "./brief-check.ts";
import { calculate3030, evaluateCpl245 } from "./ny-criminal-tools.ts";
import {
  filterToc,
  normalizeLawId,
  normalizeSection,
  parseLawDocument,
  parseLawTree,
  type TocEntry,
} from "./ny-statutes.ts";
import {
  classifyCourt,
  homeDepartmentRelation,
  parseDepartment,
} from "./opinion-search.ts";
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
  | "ranking-department";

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
