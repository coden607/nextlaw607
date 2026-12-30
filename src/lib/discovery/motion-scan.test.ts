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
test("extracts federal, slip, pin and short-form citations", () => {
  const r = scanMotion("People v X, 40 NY2d 210, 215; 2024 NY Slip Op 01234; 123 F.3d 456, 460. Id. at 461. supra at 12.");
  assert.ok(r.citations.some((c) => c.kind === "federal" && c.pin === "460"));
  assert.ok(r.citations.some((c) => c.form === "slip"));
  assert.equal(r.citations.filter((c) => c.form === "short").length, 2);
  assert.ok(r.citations.some((c) => c.cite.includes("NY2d") && c.pin === "215"));
});
test("extracts dotted Bluebook-style NY reporters with pins", () => {
  const r = scanMotion(
    "People v Smith, 40 N.Y.2d 210, 215 (1976); People v Jones, 220 A.D.3d 456, 460 (3d Dept 2023); People v Doe, 78 Misc.3d 789 (Sup Ct 2023); 90 F.4th 100. Smith, supra, at 216.",
  );
  assert.ok(r.citations.some((c) => c.cite === "40 N.Y.2d 210" && c.pin === "215"));
  assert.ok(r.citations.some((c) => c.cite === "220 A.D.3d 456" && c.pin === "460"));
  assert.ok(r.citations.some((c) => c.cite === "78 Misc.3d 789" && c.kind === "ny"));
  assert.ok(r.citations.some((c) => c.cite === "90 F.4th 100" && c.kind === "federal"));
  assert.ok(r.citations.some((c) => c.form === "short" && c.pin === "216"));
});
