import assert from "node:assert/strict";
import test from "node:test";
import { buildPdfFromReport, escapePdfString, toPdfText } from "./pdf-export.ts";

const REPORT = [
  "# Brief Check Report",
  "",
  "## Table of Authorities",
  "- **People v. Bay**, 41 NY3d 200 (2023) — CPL § 245.20",
  "- Quote (with parens) and \\ backslash",
  "",
  "Not Shepard's/KeyCite. Verify every authority before filing.",
].join("\n");

test("pdf header, xref offsets point at objects, EOF", () => {
  const bytes = buildPdfFromReport(REPORT);
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.startsWith("%PDF-1.4\n"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
  const xrefAt = Number(text.match(/startxref\n(\d+)/)![1]);
  assert.equal(text.slice(xrefAt, xrefAt + 4), "xref");
  const entries = [...text.slice(xrefAt).matchAll(/^(\d{10}) 00000 n $/gm)];
  assert.ok(entries.length >= 6);
  entries.forEach((m, i) => {
    const off = Number(m[1]);
    assert.ok(text.slice(off).startsWith(`${i + 1} 0 obj`), `object ${i + 1} offset`);
  });
});

test("report text, headings, bold font and disclaimer are in content stream", () => {
  const text = new TextDecoder().decode(buildPdfFromReport(REPORT));
  assert.match(text, /Brief Check Report/);
  assert.match(text, /Table of Authorities/);
  assert.match(text, /People v\. Bay/);
  assert.match(text, /\/F2 16 Tf/); // bold heading
  assert.match(text, /Not Shepard's\/KeyCite/);
  assert.match(text, /page 1 of 1/);
});

test("escaping and unicode mapping keep output pure ASCII", () => {
  assert.equal(escapePdfString("a (b) \\ c"), "a \\(b\\) \\\\ c");
  assert.equal(toPdfText("§ 245.20 — “quote” ✓"), "S 245.20 -- \"quote\" [x]");
  const bytes = buildPdfFromReport(REPORT + "\nÜnïcodé § — ✓".repeat(50));
  assert.ok(bytes.every((b) => b < 128));
});

test("long report paginates with correct page count", () => {
  const long = Array.from({ length: 200 }, (_, i) => `- Authority number ${i} with a reasonably long citation line`).join("\n");
  const text = new TextDecoder().decode(buildPdfFromReport(long));
  const count = Number(text.match(/\/Count (\d+)/)![1]);
  assert.ok(count >= 3, `expected >=3 pages, got ${count}`);
  assert.match(text, new RegExp(`page ${count} of ${count}`));
});

test("very long unbroken word is hard-split, not overflowing silently", () => {
  const text = new TextDecoder().decode(buildPdfFromReport("x".repeat(500)));
  assert.ok(text.startsWith("%PDF-1.4"));
  // split into multiple Tj lines
  assert.ok((text.match(/ Tj/g) ?? []).length > 3);
});
