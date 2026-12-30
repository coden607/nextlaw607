import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildDocxFromReport, buildStoredZip, crc32, escapeXml } from "./docx-export.ts";
import { buildBriefCheckReport } from "./research-trail.ts";
import { checkBrief } from "./brief-check.ts";

/** Parse stored ZIP local headers -> name -> text (test-only reader). */
function unzipStored(bytes: Uint8Array): Map<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dec = new TextDecoder();
  const out = new Map<string, string>();
  let pos = 0;
  while (view.getUint32(pos, true) === 0x04034b50) {
    assert.equal(view.getUint16(pos + 8, true), 0, "stored method");
    const crc = view.getUint32(pos + 14, true);
    const size = view.getUint32(pos + 18, true);
    const nameLen = view.getUint16(pos + 26, true);
    const extraLen = view.getUint16(pos + 28, true);
    const name = dec.decode(bytes.subarray(pos + 30, pos + 30 + nameLen));
    const data = bytes.subarray(pos + 30 + nameLen + extraLen, pos + 30 + nameLen + extraLen + size);
    assert.equal(crc32(data), crc, `CRC mismatch for ${name}`);
    out.set(name, dec.decode(data));
    pos += 30 + nameLen + extraLen + size;
  }
  return out;
}

describe("docx export", () => {
  it("produces a valid DOCX package with report + table of authorities", () => {
    const report = buildBriefCheckReport(
      checkBrief("NOTICE OF MOTION\nCPL 245.20 discovery. People v Bay, 41 NY3d 200.\nCONCLUSION"),
      "Test motion",
    );
    const bytes = buildDocxFromReport(report);
    assert.equal(bytes[0], 0x50); // P
    assert.equal(bytes[1], 0x4b); // K
    const parts = unzipStored(bytes);
    assert.ok(parts.has("[Content_Types].xml"));
    assert.ok(parts.has("_rels/.rels"));
    const doc = parts.get("word/document.xml") ?? "";
    assert.match(doc, /Brief Check report/);
    assert.match(doc, /TABLE OF AUTHORITIES/);
    assert.match(doc, /Not Shepard/);
    assert.match(doc, /245\.20/);
  });

  it("escapes XML and strips invalid control chars, keeps bold runs", () => {
    const doc = unzipStored(buildDocxFromReport("# T <x> & \"y\"\n- **exact** \u0001done")).get("word/document.xml") ?? "";
    assert.match(doc, /&lt;x&gt; &amp; &quot;y&quot;/);
    assert.match(doc, /<w:b\/>/);
    assert.ok(!doc.includes("\u0001"));
    assert.equal(escapeXml("a<b"), "a&lt;b");
  });

  it("zip central directory count matches parts", () => {
    const bytes = buildStoredZip([{ name: "a.txt", text: "hi" }, { name: "b.txt", text: "yo" }]);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50);
    assert.equal(view.getUint16(bytes.length - 22 + 10, true), 2);
  });
});
