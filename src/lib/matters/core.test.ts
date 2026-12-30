import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it, before } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "../db.ts";
import {
  createAuthority, createMatter, createTrail, deleteAllUserData, deleteMatter,
  deleteTrail, exportAccountData, listAuthorities, listMatters, listTrails,
  updateMatter, validateTrailInput,
} from "./core.ts";

let sql: Sql;
before(async () => {
  const pg = new PGlite();
  await pg.waitReady;
  for (const f of ["0002_discovery.sql", "0006_server_matters.sql", "0009_saved_searches.sql"]) {
    await pg.exec(readFileSync(new URL(`../../../migrations/${f}`, import.meta.url), "utf8"));
  }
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

const matter = { caption: "People v. Test", practice: "criminal", county: "Broome", status: "research", facts: "stop", objectives: "suppress", parties: [{ role: "defendant", name: "Test" }] };

describe("server matters/trails/authorities", () => {
  it("ownership isolation: user B cannot see, update, or delete user A rows", async () => {
    const m = await createMatter(sql, "user-a", "mat_a1", matter);
    assert.equal((await listMatters(sql, "user-a")).length, 1);
    assert.equal((await listMatters(sql, "user-b")).length, 0);
    await assert.rejects(() => updateMatter(sql, "user-b", m.id, matter), /not found/);
    await assert.rejects(() => deleteMatter(sql, "user-b", m.id), /not found/);
    const t = await createTrail(sql, "user-a", "trl_a1", {
      label: "scan", summary: { total: 1 }, unfinishedCount: 0, sections: [],
      citations: [{ cite: "384 U.S. 436", status: "verify-live", pin: "441", occurrences: 1, sourceUrl: "https://example.com" }],
      matterId: m.id,
    });
    assert.equal((await listTrails(sql, "user-b")).length, 0);
    await assert.rejects(() => deleteTrail(sql, "user-b", t.id), /not found/);
    // Trail cannot attach to another user's matter.
    await assert.rejects(
      () => createTrail(sql, "user-b", "trl_b1", { label: "x", matterId: m.id }),
      /Matter not found/,
    );
  });

  it("trails are metadata-only and caps/URLs are enforced", async () => {
    assert.throws(() => validateTrailInput({ label: "x", text: "motion body" }), /metadata only/);
    assert.throws(
      () => validateTrailInput({ label: "x", citations: Array(201).fill({ cite: "1 NY3d 1" }) }),
      /200 citations/,
    );
    await assert.rejects(
      () => createAuthority(sql, "user-a", "aut_bad", { cite: "1 NY3d 1", sourceUrl: "javascript:alert(1)" }),
      /http/,
    );
    await assert.rejects(
      () => createMatter(sql, "user-a", "mat_bad", { caption: "x", practice: "nope" }),
      /practice/,
    );
  });

  it("saved authorities + JSON export are own-rows only", async () => {
    await createAuthority(sql, "user-a", "aut_a1", {
      cite: "People v. De Bour, 40 NY2d 210", pin: "215",
      sourceUrl: "https://www.nycourts.gov", note: "stop levels", matterId: "mat_a1",
    });
    assert.equal((await listAuthorities(sql, "user-a")).length, 1);
    const exp = await exportAccountData(sql, "user-a");
    assert.equal(exp.matters.length, 1);
    assert.equal(exp.researchTrails.length, 1);
    assert.equal(exp.savedAuthorities.length, 1);
    assert.ok(!JSON.stringify(exp).includes("motion body"));
    const expB = await exportAccountData(sql, "user-b");
    assert.equal(expB.matters.length + expB.researchTrails.length + expB.savedAuthorities.length, 0);
  });

  it("account-deletion cascade removes only that user's rows", async () => {
    await createMatter(sql, "user-b", "mat_b1", matter);
    await deleteAllUserData(sql, "user-a");
    assert.equal((await listMatters(sql, "user-a")).length, 0);
    assert.equal((await listTrails(sql, "user-a")).length, 0);
    assert.equal((await listAuthorities(sql, "user-a")).length, 0);
    assert.equal((await listMatters(sql, "user-b")).length, 1);
  });
});
