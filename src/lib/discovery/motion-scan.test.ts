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
test("parallel regional cites extract and volume is never a pin", () => {
  const r = scanMotion("People v A, 35 NY3d 123, 123 NE3d 456 (2020); People v B, 220 AD3d 456, 140 NYS3d 789 (3d Dept 2023).");
  assert.equal(r.citations.length, 4);
  assert.ok(r.citations.every((c) => c.pin === null));
  assert.ok(r.citations.some((c) => c.cite === "123 NE3d 456"));
});
test("written law beyond CPL/Penal extracts: VTL, USC title, NYCRR, rules, constitutions", () => {
  const r = scanMotion("VTL 1192(2); 42 U.S.C. § 1983; 22 NYCRR 200.5; Fed. R. Crim. P. 16(a)(1); NY Const, art I, § 12; U.S. Const. amend. XIV, § 1.");
  assert.equal(r.citations.filter((c) => c.kind === "statute").length, 6);
  assert.ok(r.citations.some((c) => c.cite === "42 U.S.C. § 1983"));
});
test("extracts letter-spaced OCR/voice reporter cites", () => {
  const r = scanMotion(
    "People v Bay, 41 N Y 3d 200, 205 (2023); People v Jones, 220 A D 3d 456 (3d Dept 2023); 140 N Y S 3d 789; 410 U S 113.",
  );
  assert.ok(r.citations.some((c) => c.cite === "41 N Y 3d 200" && c.pin === "205" && c.kind === "ny"));
  assert.ok(r.citations.some((c) => c.cite === "220 A D 3d 456" && c.kind === "ny"));
  assert.ok(r.citations.some((c) => c.cite === "140 N Y S 3d 789"));
  assert.ok(r.citations.some((c) => c.cite === "410 U S 113" && c.kind === "us"));
});
test("WL/LEXIS forms are other-kind, star pins kept", () => {
  const r = scanMotion("2023 WL 1234567, at *4; 2023 NY Misc LEXIS 1234; Id. at *5; Smith, supra note 3, at 131.");
  assert.ok(r.citations.some((c) => c.kind === "other" && c.pin === "*4"));
  assert.ok(r.citations.some((c) => c.cite.includes("LEXIS")));
  assert.ok(r.citations.some((c) => c.pin === "*5"));
  assert.ok(r.citations.some((c) => c.pin === "131"));
});
