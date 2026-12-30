import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it, before } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "../db.ts";
import {
  createSavedSearch, deleteSavedSearch, diffSavedSearchHits, getSavedSearch,
  listSavedSearches, recordSavedSearchCheck, validateSavedSearchHit,
  validateSavedSearchInput, SAVED_SEARCH_CAP,
} from "./saved-searches.ts";

let sql: Sql;
let seq = 0;
const makeId = () => `svs_test_${++seq}`;

before(async () => {
  const pg = new PGlite();
  await pg.waitReady;
  await pg.exec(readFileSync(new URL("../../../migrations/0009_saved_searches.sql", import.meta.url), "utf8"));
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

const hit = (clusterId: number, over: Record<string, unknown> = {}) => ({
  clusterId, caseName: `People v Case ${clusterId}`, citations: ["123 AD3d 456"],
  court: "Appellate Division, Third Department", dateFiled: "2026-12-01",
  url: `https://www.courtlistener.com/opinion/${clusterId}/case/`, ...over,
});

describe("saved searches", () => {
  it("validation rejects short queries and unknown presets; label defaults to query", () => {
    assert.throws(() => validateSavedSearchInput({ query: "x" }), /at least 2/);
    assert.throws(
      () => validateSavedSearchInput({ query: "CPL 245", presetId: "lexis" }),
      /Unknown court preset/,
    );
    const v = validateSavedSearchInput({ query: "  CPL 245.20 discovery  " });
    assert.equal(v.query, "CPL 245.20 discovery");
    assert.equal(v.label, "CPL 245.20 discovery");
    assert.equal(v.presetId, "ny-criminal");
  });

  it("hit validation rejects junk ids and non-CourtListener URLs", () => {
    assert.equal(validateSavedSearchHit(hit(0)), null);
    assert.equal(validateSavedSearchHit(hit(5, { url: "https://example.com/x" })), null);
    assert.equal(validateSavedSearchHit(hit(5, { dateFiled: "soon" }))?.dateFiled, null);
  });

  it("diff: baseline reports nothing new; later checks report only unseen ids", () => {
    const hits = [hit(1), hit(2), hit(2)]; // in-batch dup
    const base = diffSavedSearchHits([], hits, true);
    assert.deepEqual(base.newHits, []);
    assert.deepEqual(base.nextSeenIds, [1, 2]);
    const next = diffSavedSearchHits(base.nextSeenIds, [hit(3), hit(2)], false);
    assert.deepEqual(next.newHits.map((h) => h.clusterId), [3]);
    assert.deepEqual(next.nextSeenIds, [3, 2, 1]);
  });

  it("ownership isolation: other account cannot list, read, check, or delete", async () => {
    const mine = await createSavedSearch(sql, "user-a", makeId(), { query: "Huntley hearing" });
    assert.equal((await listSavedSearches(sql, "user-b")).length, 0);
    assert.equal(await getSavedSearch(sql, "user-b", mine.id), null);
    assert.equal(await recordSavedSearchCheck(sql, "user-b", mine.id, [hit(10)]), null);
    assert.equal(await deleteSavedSearch(sql, "user-b", mine.id), false);
    assert.equal((await listSavedSearches(sql, "user-a")).length, 1);
  });

  it("first check is baseline, second surfaces only the new opinion", async () => {
    const s = await createSavedSearch(sql, "user-c", makeId(), {
      query: "CPL 30.30", presetId: "appellate-division", label: "Speedy trial watch",
    });
    const first = await recordSavedSearchCheck(sql, "user-c", s.id, [hit(100), hit(101)]);
    assert.equal(first?.baseline, true);
    assert.deepEqual(first?.newHits, []);
    assert.equal(first?.savedSearch.checkCount, 1);
    assert.ok(first?.savedSearch.lastCheckedAt);
    assert.match(first?.label ?? "", /no background job, email, or push/);

    const second = await recordSavedSearchCheck(sql, "user-c", s.id, [hit(102), hit(101), hit(100)]);
    assert.equal(second?.baseline, false);
    assert.deepEqual(second?.newHits.map((h) => h.clusterId), [102]);
    assert.equal(second?.savedSearch.lastNewCount, 1);
    assert.equal(second?.savedSearch.lastNew[0]?.caseName, "People v Case 102");

    const third = await recordSavedSearchCheck(sql, "user-c", s.id, [hit(102), hit(101)]);
    assert.deepEqual(third?.newHits, []); // already seen — no repeat alert
    assert.equal(third?.savedSearch.lastNewCount, 0);
  });

  it("per-account cap is enforced", async () => {
    for (let i = 0; i < SAVED_SEARCH_CAP; i += 1) {
      await createSavedSearch(sql, "user-cap", makeId(), { query: `query number ${i}` });
    }
    await assert.rejects(
      () => createSavedSearch(sql, "user-cap", makeId(), { query: "one too many" }),
      /At most 25 saved searches/,
    );
    // Another account is unaffected by the cap.
    const other = await createSavedSearch(sql, "user-other", makeId(), { query: "Mapp hearing" });
    assert.ok(other.id);
  });
});
