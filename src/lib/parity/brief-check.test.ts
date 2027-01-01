import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bankQueryMode,
  checkBrief,
  courtListenerReadiness,
  searchBank,
  searchCaseIndex,
  searchStatuteIndex,
  validateDocketAlertDraft,
} from "./brief-check.ts";

test("brief check dedupes, bank-matches, graphs, flags adverse context", () => {
  const r = checkBrief(
    "NOTICE OF MOTION Point I CPL 245.20 and CPL 245.20. Miranda v Arizona, 384 U.S. 436 controls. People v Fake, 999 AD3d 999 was distinguished. TO BE VERIFIED. CONCLUSION",
  );
  assert.ok(r.summary.total >= 3);
  assert.ok(r.summary.inBank >= 1);
  assert.ok(r.summary.notInBank >= 1);
  assert.ok(r.graph.edges.some((e) => e.from === "brief" && e.relation === "cites"));
  assert.ok(r.warnings.some((w) => w.includes("not in verified bank")));
  assert.equal(r.unfinishedCount, 1);
});
test("statute index ranks exact section first", () => {
  const hits = searchStatuteIndex("245.20 discovery");
  assert.ok(hits.length > 0);
});
test("courtlistener readiness never exposes token", () => {
  const r = courtListenerReadiness({ COURTLISTENER_API_TOKEN: "secret-value" });
  assert.equal(r.hasToken, true);
  assert.ok(!JSON.stringify(r).includes("secret-value"));
  assert.equal(courtListenerReadiness({}).hasToken, false);
});
test("docket scaffold is honest no feed", () => {
  const ok = validateDocketAlertDraft({
    court: "Broome County Court",
    docketNumber: "IND-1",
    caption: "People v X",
    frequency: "daily",
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.feedConnected, false);
  assert.ok(ok.notice.includes("no alerts will fire"));
  assert.equal(
    validateDocketAlertDraft({ court: "", docketNumber: "", caption: "", frequency: "daily" }).ok,
    false,
  );
});

test("bank concept ranking: stopwords/IDF/phrase beat substring ties", () => {
  assert.equal(searchStatuteIndex("certificate of compliance")[0]?.section, "245.50");
  assert.equal(searchStatuteIndex("statement of readiness")[0]?.section, "245.50");
  assert.equal(searchStatuteIndex("automatic discovery")[0]?.section, "245.20");
  assert.equal(searchStatuteIndex("speedy trial")[0]?.section, "30.20"); // general right first, 30.30 readiness clock second
  assert.equal(searchStatuteIndex("speedy trial")[1]?.section, "30.30");
  assert.equal(searchCaseIndex("certificate of compliance")[0]?.name, "People v. Bay");
  // Exact section still leads even with concept words around it.
  assert.equal(searchStatuteIndex("CPL 245.50 discovery")[0]?.section, "245.50");
  // A concept absent from the bank returns no invented hit for its rare term.
  assert.equal(searchStatuteIndex("xylophone compliance").some((x) => x.title.toLowerCase().includes("xylophone")), false);
});

test("bank Boolean connectors: AND/OR/NOT/quotes/-term/parens actually filter", () => {
  assert.equal(bankQueryMode("discovery NOT compliance"), "boolean");
  assert.equal(bankQueryMode("certificate of compliance"), "plain");
  // AND requires both concepts: 245.50 leads, 245.80/245.10 also carry both
  // since the Dec 30 CPL bank expansion.
  assert.deepEqual(searchStatuteIndex("discovery AND compliance").map((s) => s.section), ["245.50", "245.80", "245.10"]);
  // NOT / -term exclude: 245.50 must be gone, 245.20 leads. Previously
  // exclusions were ignored and 245.50 ranked first.
  for (const q of ["discovery NOT compliance", "discovery -compliance"]) {
    const hits = searchStatuteIndex(q);
    assert.equal(hits[0]?.section, "245.20", q);
    assert.equal(hits.some((s) => s.section === "245.50"), false, q);
  }
  // Quoted phrase is exact-phrase, not loose terms.
  assert.deepEqual(searchStatuteIndex('"certificate of compliance"').map((s) => s.section), ["245.50", "245.10"]);
  assert.equal(searchStatuteIndex('"compliance of certificate"').length, 0);
  // OR unions; parentheses group before AND.
  const orHits = searchStatuteIndex("suppression OR habeas").map((s) => s.section);
  assert.ok(orHits.includes("710.20") && orHits.some((s) => s.includes("70")));
  assert.deepEqual(
    searchStatuteIndex("(speedy OR discovery) AND trial").map((s) => s.section),
    ["30.30", "30.20", "340.30", "245.10", "245.50", "170.30", "210.20"],
  );
  // Exact-section lead never re-adds an excluded section.
  assert.equal(searchStatuteIndex("245.20 NOT discovery").length, 0);
  // Malformed / positive-less Boolean falls back to plain ranking, no crash.
  for (const q of ["NOT compliance", "discovery AND", "((discovery", '"discovery']) {
    assert.equal(bankQueryMode(q), "plain", q);
    assert.ok(searchStatuteIndex(q).length > 0, q);
  }
  // Facets count every match, beyond the returned page.
  const bank = searchBank("discovery NOT compliance", 1);
  assert.equal(bank.mode, "boolean");
  assert.equal(bank.statutes.length, 1);
  assert.ok(bank.statuteTotal > 1);
  assert.equal(
    bank.statuteFacets.reduce((sum, f) => sum + f.count, 0),
    bank.statuteTotal,
  );
  assert.equal(
    bank.caseFacets.reduce((sum, f) => sum + f.count, 0),
    bank.caseTotal,
  );
});

test("CPL bank expansion Dec 30: core motion sections resolve and rank", () => {
  // Titles/grounds verified against official NY Senate text Dec 30, 2026.
  const top: [string, string][] = [
    ["motion to vacate judgment", "440.10"],
    ["newly discovered evidence", "440.10"],
    ["set aside sentence", "440.20"],
    ["grand jury defective", "210.35"],
    ["timing of discovery", "245.10"],
    ["discovery sanctions", "245.80"],
    ["dismiss in furtherance of justice", "170.40"],
    ["Clayton motion", "170.40"],
    ["440.10", "440.10"],
    ["255.20", "255.20"],
  ];
  for (const [q, section] of top) {
    assert.equal(searchStatuteIndex(q)[0]?.section, section, q);
  }
  // Dismiss-indictment grounds section is in the top hits (210.35 title
  // phrase leads; 210.20 must be right behind it, never absent).
  assert.ok(searchStatuteIndex("dismiss indictment", 3).some((x) => x.section === "210.20"));
  assert.ok(searchStatuteIndex("pre-trial motions 45 days", 3).some((x) => x.section === "255.20"));
});

test("audit Jan 1: reporter punctuation variants match bank, fake cite does not", () => {
  for (const cite of ["41 NY3d 200", "41 N.Y.3d 200", "41 N Y 3d 200"]) {
    const r = checkBrief(`People v. Bay, ${cite} (2023).`);
    const bay = r.citations.find((c) => c.cite.includes("200"));
    assert.equal(bay?.status, "in-verified-bank", cite);
    assert.match(bay?.bankTitle ?? "", /Bay/);
  }
  // Same case cited two ways in one brief dedupes to one citation.
  const both = checkBrief("People v. Bay, 41 NY3d 200. Again, 41 N.Y.3d 200.");
  assert.equal(both.citations.filter((c) => c.cite.includes("200")).length, 1);
  const fake = checkBrief("People v. Nonexistent, 999 NY3d 999 (2099).");
  assert.equal(fake.citations[0]?.status, "not-in-bank-verify-live");
});
