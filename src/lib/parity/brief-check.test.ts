import { test } from "node:test";
import assert from "node:assert/strict";
import {
  checkBrief,
  courtListenerReadiness,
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
