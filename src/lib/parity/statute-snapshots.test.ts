import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it, before } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "../db.ts";
import {
  diffLines, diffSnapshots, getSnapshot, hashSnapshotText, listSnapshotHistory,
  recordSnapshot, searchSnapshots, validateSnapshotInput,
} from "./statute-snapshots.ts";

let sql: Sql;
before(async () => {
  const pg = new PGlite();
  await pg.waitReady;
  await pg.exec(readFileSync(new URL("../../../migrations/0007_statute_snapshots.sql", import.meta.url), "utf8"));
  const run = async (text: string, params: unknown[]) => (await pg.query(text, params)).rows;
  sql = Object.assign(
    async (strings: TemplateStringsArray, ...values: unknown[]) => {
      let text = strings[0];
      for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
      return run(text, values);
    },
    { query: (text: string, params: unknown[] = []) => run(text, params) },
  ) as unknown as Sql;
});

const v1 = {
  lawId: "CPL", section: "245.20", title: "Discovery",
  activeDate: "2025-01-01",
  text: "1. The prosecution shall disclose discovery.\n2. A certificate of compliance is required.",
};
const v2 = {
  ...v1, activeDate: "2026-01-01",
  text: "1. The prosecution shall disclose discovery promptly.\n2. A certificate of compliance is required.\n3. Supplemental certificates are permitted.",
};

describe("statute snapshots", () => {
  it("hash is stable SHA-256 and validation enforces catalog/caps", async () => {
    assert.equal(await hashSnapshotText("abc"), await hashSnapshotText("abc"));
    assert.match(await hashSnapshotText("abc"), /^[0-9a-f]{64}$/);
    assert.equal(validateSnapshotInput({ lawId: "XXX", section: "1", text: "x" }), null);
    assert.equal(validateSnapshotInput({ lawId: "CPL", section: "junk section!", text: "x" }), null);
    assert.equal(validateSnapshotInput({ lawId: "CPL", section: "245.20", text: "  " }), null);
    assert.equal(
      validateSnapshotInput({ lawId: "CPL", section: "245.20", text: "x".repeat(200_001) }), null);
    // CPLR alias normalizes to CVP; bad active dates drop to null, not invented.
    const ok = validateSnapshotInput({ lawId: "CPLR", section: "3211", text: "Motion.", activeDate: "soon" });
    assert.equal(ok?.lawId, "CVP");
    assert.equal(ok?.activeDate, null);
  });

  it("dedups unchanged text, versions amended text, history newest first", async () => {
    const first = await recordSnapshot(sql, "snap_1", v1);
    assert.equal(first?.created, true);
    const again = await recordSnapshot(sql, "snap_2", v1);
    assert.equal(again?.created, false);
    assert.equal(again?.snapshot.id, "snap_1");
    const amended = await recordSnapshot(sql, "snap_3", v2);
    assert.equal(amended?.created, true);

    const history = await listSnapshotHistory(sql, "CPL", "245.20");
    assert.equal(history.length, 2);
    assert.equal(history[0].id, "snap_3");
    assert.equal(history[0].activeDate, "2026-01-01");
    assert.equal(history[1].id, "snap_1");
    assert.ok(history[0].charCount > 0);
    assert.equal(history[0].sourceUrl, "https://www.nysenate.gov/legislation/laws/CPL/245.20");
    assert.equal((await listSnapshotHistory(sql, "CPL", "999.99")).length, 0);
    assert.equal((await getSnapshot(sql, "snap_1"))?.text, v1.text);
    assert.equal(await getSnapshot(sql, "snap_nope"), null);
    // Non-catalog law never enters the shared corpus.
    assert.equal(await recordSnapshot(sql, "snap_x", { lawId: "XXX", section: "1", text: "fake" }), null);
  });

  it("search ranks phrase/title hits deterministically with snippets", async () => {
    await recordSnapshot(sql, "snap_pen", {
      lawId: "PEN", section: "125.25", title: "Murder in the second degree",
      activeDate: "2026-01-01", text: "A person is guilty of murder when he intends to cause death.",
    });
    const hits = await searchSnapshots(sql, "certificate of compliance");
    assert.ok(hits.length >= 2);
    assert.equal(hits[0].section, "245.20");
    assert.ok(hits[0].score > 10); // exact-phrase bonus
    assert.match(hits[0].snippet, /certificate of compliance/i);
    const scoped = await searchSnapshots(sql, "murder", "PEN");
    assert.equal(scoped.length, 1);
    assert.equal(scoped[0].lawId, "PEN");
    assert.equal((await searchSnapshots(sql, "murder", "CPL")).length, 0);
    assert.equal((await searchSnapshots(sql, "  ")).length, 0);
    // LIKE wildcards in the query are escaped, not pattern magic.
    assert.equal((await searchSnapshots(sql, "%")).length, 0);
  });

  it("diff shows added/removed lines and rejects cross-section diffs", async () => {
    const result = await diffSnapshots(sql, "snap_1", "snap_3");
    assert.ok(result);
    assert.equal(result.diff.added, 2); // changed line 1 + new subdivision 3
    assert.equal(result.diff.removed, 1);
    assert.equal(result.diff.unchanged, 1);
    assert.ok(result.diff.lines.some((l) => l.kind === "added" && /Supplemental/.test(l.text)));
    assert.equal(await diffSnapshots(sql, "snap_1", "snap_missing"), null);
    await assert.rejects(() => diffSnapshots(sql, "snap_1", "snap_pen"), /different sections/);
    const same = diffLines("a\nb", "a\nb");
    assert.deepEqual([same.added, same.removed, same.unchanged], [0, 0, 2]);
  });
});
