import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it, before } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "../db.ts";
import {
  diffLines, diffSnapshots, getSnapshot, hashSnapshotText, listSnapshotHistory,
  markSectionAttempt, nextSectionsToIngest, recordSnapshot, recordTocSections,
  searchSnapshots, snapshotCoverage, validateSnapshotInput,
} from "./statute-snapshots.ts";

let sql: Sql;
before(async () => {
  const pg = new PGlite();
  await pg.waitReady;
  await pg.exec(readFileSync(new URL("../../../migrations/0007_statute_snapshots.sql", import.meta.url), "utf8"));
  await pg.exec(readFileSync(new URL("../../../migrations/0010_statute_corpus.sql", import.meta.url), "utf8"));
  await pg.exec(readFileSync(new URL("../../../migrations/0011_statute_snapshot_fts.sql", import.meta.url), "utf8"));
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

  it("FTS search: stemming, prefix, phrase, exclusion, law scope, ranking", async () => {
    await recordSnapshot(sql, "snap_pen", {
      lawId: "PEN", section: "125.25", title: "Murder in the second degree",
      activeDate: "2026-01-01", text: "A person is guilty of murder when he intends to cause death.",
    });
    await recordSnapshot(sql, "snap_body_murder", {
      lawId: "PEN", section: "125.27", title: "Aggravated offense",
      activeDate: "2026-01-01",
      text: "This section mentions murder once in passing among many other words about sentencing and procedure and courts.",
    });
    const hits = await searchSnapshots(sql, "certificate of compliance");
    assert.ok(hits.length >= 2);
    assert.equal(hits[0].section, "245.20");
    assert.ok(hits[0].score > 0 && hits[0].score <= 1); // ts_rank_cd normalized
    assert.match(hits[0].snippet, /certificate of compliance/i);
    // English stemming: "disclosing" finds "disclose" in the stored text.
    assert.ok((await searchSnapshots(sql, "disclosing")).some((h) => h.section === "245.20"));
    // Prefix union: partial word still finds the section.
    assert.ok((await searchSnapshots(sql, "certificat")).some((h) => h.section === "245.20"));
    // Quoted phrase requires the phrase; exclusion is never broadened
    // by the prefix union (v2 has "Supplemental", v1 does not).
    const excl = await searchSnapshots(sql, "certificate -supplemental");
    assert.deepEqual(excl.map((h) => h.id), ["snap_1"]);
    // Title-weighted hit outranks a body-only mention.
    const scoped = await searchSnapshots(sql, "murder", "PEN");
    assert.equal(scoped[0].section, "125.25");
    assert.ok(scoped.some((h) => h.section === "125.27"));
    assert.equal((await searchSnapshots(sql, "murder", "CPL")).length, 0);
    assert.equal((await searchSnapshots(sql, "  ")).length, 0);
    // Operator/wildcard junk never becomes tsquery syntax or a match-all.
    assert.equal((await searchSnapshots(sql, "%")).length, 0);
    assert.equal((await searchSnapshots(sql, "'; drop table statute_snapshots; --")).length, 0);
    assert.ok((await searchSnapshots(sql, "murder", "PEN")).length >= 1); // table intact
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

describe("statute corpus index + ingestion queue", () => {
  it("coverage pct is null until a TOC is stored, then honest math", async () => {
    const before = await snapshotCoverage(sql);
    const cplBefore = before.find((c) => c.lawId === "CPL");
    assert.equal(cplBefore?.coveragePct, null); // unknown, not 0%
    assert.ok((cplBefore?.snapshotVersions ?? 0) >= 2); // 245.20 v1+v2

    const stored = await recordTocSections(sql, "CPL", [
      { locationId: "-CH40", title: "Article 245", docType: "ARTICLE" },
      { locationId: "245.10", title: "Initial discovery", docType: "SECTION" },
      { locationId: "245.20", title: "Discovery", docType: "SECTION" },
      { locationId: "245.25", title: "Repealed thing", docType: "SECTION", repealed: true },
      { locationId: "junk section!", title: "Junk", docType: "SECTION" },
      { locationId: "245.30", title: "Protective orders", docType: "SECTION" },
    ]);
    assert.equal(stored, 4); // article + junk skipped
    // Non-catalog law stores nothing.
    assert.equal(await recordTocSections(sql, "XXX", [
      { locationId: "1", docType: "SECTION" },
    ]), 0);

    const cpl = (await snapshotCoverage(sql)).find((c) => c.lawId === "CPL");
    assert.equal(cpl?.tocSections, 3); // repealed excluded from denominator
    assert.equal(cpl?.repealedSections, 1);
    assert.equal(cpl?.ingestedSections, 1); // only 245.20 snapshotted
    assert.equal(cpl?.coveragePct, 33.3);
  });

  it("queue is missing-first in TOC order, capped, repealed excluded", async () => {
    const queue = await nextSectionsToIngest(sql, "CPL", 10);
    assert.deepEqual(queue.map((q) => q.section), ["245.10", "245.30", "245.20"]);
    assert.deepEqual(queue.map((q) => q.reason), ["missing", "missing", "refresh"]);
    const capped = await nextSectionsToIngest(sql, "CPL", 999);
    assert.ok(capped.length <= 10);
    assert.deepEqual(await nextSectionsToIngest(sql, "XXX"), []);
  });

  it("recent failures deprioritize; success clears error and stamps ingest", async () => {
    await markSectionAttempt(sql, "CPL", "245.10", "NY Senate returned no text (HTTP 500).");
    const queue = await nextSectionsToIngest(sql, "CPL", 10);
    assert.equal(queue[0].section, "245.30"); // failed section no longer blocks
    await recordSnapshot(sql, "snap_24510", {
      lawId: "CPL", section: "245.10", title: "Initial discovery",
      activeDate: "2026-01-01", text: "Initial discovery text.",
    });
    await markSectionAttempt(sql, "CPL", "245.10", null);
    const cpl = (await snapshotCoverage(sql)).find((c) => c.lawId === "CPL");
    assert.equal(cpl?.ingestedSections, 2);
    assert.equal(cpl?.coveragePct, 66.7);
    assert.ok(cpl?.lastIngestedAt);
    // TOC refresh upserts without erasing ingest history or known sections.
    await recordTocSections(sql, "CPL", [
      { locationId: "245.20", title: "Discovery (renamed)", docType: "SECTION" },
    ]);
    const after = (await snapshotCoverage(sql)).find((c) => c.lawId === "CPL");
    assert.equal(after?.tocSections, 3);
    assert.ok(after?.lastIngestedAt);
  });
});
