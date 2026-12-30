import { test } from "node:test";
import assert from "node:assert/strict";
import { extractDocumentText } from "./extract.server.ts";

test("extracts TXT motion text for Brief Check", async () => {
  const r = await extractDocumentText("motion.txt", Buffer.from("NOTICE OF MOTION\nCPL 245.20"));
  assert.match(r.content, /CPL 245\.20/);
  assert.equal(r.segments.length, 1);
});
test("rejects unsupported Brief Check file types", async () => {
  await assert.rejects(() => extractDocumentText("motion.exe", Buffer.from("x")), /unsupported/);
});
