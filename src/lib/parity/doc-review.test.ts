import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { reviewDocument } from "./doc-review.ts";
describe("doc review", () => {
  it("extracts terms, obligations, money, dates, red flags", () => {
    const r = reviewDocument('The "Borrower" shall pay $1,500 by Jan 15, 2027. Borrower agrees to waive jury trial and indemnify lender. Arbitration applies.');
    assert.ok(r.definedTerms.includes("Borrower"));
    assert.ok(r.obligations.length >= 2);
    assert.deepEqual(r.money, ["$1,500"]);
    assert.ok(r.dates.length >= 1);
    assert.ok(r.redFlags.some((f) => f.term === "waive"));
    assert.ok(r.redFlags.some((f) => f.term === "arbitration"));
  });
  it("empty text is empty, not a pass", () => {
    const r = reviewDocument("");
    assert.equal(r.redFlags.length, 0);
    assert.equal(r.definedTerms.length, 0);
  });
});
