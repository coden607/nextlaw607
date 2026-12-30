import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate3030, evaluateCpl245, parse3030Periods } from "./ny-criminal-tools.ts";

test("CPL 245 checklist treats unknown/missing as incomplete", () => {
  const r = evaluateCpl245({ statements: "received", "brady-giglio": "missing" });
  assert.equal(r.complete, false);
  assert.equal(r.missing.length, 1);
  assert.ok(r.unknown.length > 0);
});
test("CPL 30.30 arithmetic sums only chargeable periods", () => {
  const periods = parse3030Periods("2026-01-01,2026-01-31,chargeable,People not ready\n2026-01-31,2026-03-02,excluded,defense motion");
  const r = calculate3030("class_a_misdemeanor", periods);
  assert.equal(r.chargeableDays, 30);
  assert.equal(r.excludedDays, 30);
  assert.equal(r.remainingDays, 60);
  assert.match(r.warning, /not a dismissal/);
});
test("CPL 30.30 parser rejects bad lines", () => {
  assert.throws(() => parse3030Periods("soon,later,maybe"), /Line 1/);
});
