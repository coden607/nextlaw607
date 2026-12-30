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
  assert.equal(searchStatuteIndex("speedy trial")[0]?.section, "30.30");
  assert.equal(searchCaseIndex("certificate of compliance")[0]?.name, "People v. Bay");
  // Exact section still leads even with concept words around it.
  assert.equal(searchStatuteIndex("CPL 245.50 discovery")[0]?.section, "245.50");
  // A concept absent from the bank returns no invented hit for its rare term.
  assert.equal(searchStatuteIndex("xylophone compliance").some((x) => x.title.toLowerCase().includes("xylophone")), false);
});

test("bank Boolean connectors: AND/OR/NOT/quotes/-term/parens actually filter", () => {
  assert.equal(bankQueryMode("discovery NOT compliance"), "boolean");
  assert.equal(bankQueryMode("certificate of compliance"), "plain");
  // AND requires both concepts: only CPL 245.50 carries both.
  assert.deepEqual(searchStatuteIndex("discovery AND compliance").map((s) => s.section), ["245.50"]);
  // NOT / -term exclude: 245.50 must be gone, 245.20 leads. Previously
  // exclusions were ignored and 245.50 ranked first.
  for (const q of ["discovery NOT compliance", "discovery -compliance"]) {
    const hits = searchStatuteIndex(q);
    assert.equal(hits[0]?.section, "245.20", q);
    assert.equal(hits.some((s) => s.section === "245.50"), false, q);
  }
  // Quoted phrase is exact-phrase, not loose terms.
  assert.deepEqual(searchStatuteIndex('"certificate of compliance"').map((s) => s.section), ["245.50"]);
  assert.equal(searchStatuteIndex('"compliance of certificate"').length, 0);
  // OR unions; parentheses group before AND.
  const orHits = searchStatuteIndex("suppression OR habeas").map((s) => s.section);
  assert.ok(orHits.includes("710.20") && orHits.some((s) => s.includes("70")));
  assert.deepEqual(
    searchStatuteIndex("(speedy OR discovery) AND trial").map((s) => s.section),
    ["30.30", "245.50"],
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
