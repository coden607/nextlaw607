import { test } from "node:test";
import assert from "node:assert/strict";
import { scanMotion } from "./motion-scan.ts";
test("extracts NY/US/statute citations and flags unfinished", () => {
  const r = scanMotion("NOTICE OF MOTION Point I CPL 210.40 People v X, 126 AD3d 1300; 384 U.S. 436. TO BE VERIFIED date. CONCLUSION");
  assert.equal(r.citations.length, 3);
  assert.equal(r.unfinished.length, 1);
  assert.ok(r.sections.find((s) => s.name === "notice of motion")?.present);
  assert.ok(r.warnings.some((w) => w.includes("do not file")));
});
test("no citations warns", () => {
  assert.ok(scanMotion("hello").warnings[0].includes("No citations"));
});
