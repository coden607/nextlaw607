import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it, before } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "../db.ts";
import { getCitingGraph, recordCitingEdges, validateCitingEdge } from "./citing-graph.ts";

let sql: Sql;
let seq = 0;
const makeId = () => `edge_${++seq}`;

before(async () => {
  const pg = new PGlite();
  await pg.waitReady;
  await pg.exec(readFileSync(new URL("../../../migrations/0008_citing_graph.sql", import.meta.url), "utf8"));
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

const hit = (over: Record<string, unknown> = {}) => ({
  citingClusterId: 2001, caseName: "People v Example", citations: ["123 AD3d 456"],
  court: "Appellate Division, Third Department", courtId: "nyappdiv",
  dateFiled: "2024-05-01", url: "https://www.courtlistener.com/opinion/2001/example/",
  snippet: "We follow De Bour and apply its four levels.",
  signal: "followed", confidence: "high", matchedPhrase: "follow", ...over,
});

describe("citing graph", () => {
  it("validation rejects self-edges, junk ids, and non-CourtListener URLs", () => {
    assert.equal(validateCitingEdge(100, hit({ citingClusterId: 100 })), null);
    assert.equal(validateCitingEdge(100, hit({ citingClusterId: null })), null);
    assert.equal(validateCitingEdge(0, hit()), null);
    assert.equal(validateCitingEdge(100, hit({ url: "https://example.com/x" })), null);
    // Junk signal/confidence/date degrade honestly, never pass through.
    const v = validateCitingEdge(100, hit({ signal: "shepardized", confidence: "sure", dateFiled: "soon" }));
    assert.equal(v?.signal, "unknown");
    assert.equal(v?.confidence, "low");
    assert.equal(v?.dateFiled, null);
  });

  it("empty graph is unknown/not-checked, never good law", async () => {
    const g = await getCitingGraph(sql, 999999);
    assert.equal(g.total, 0);
    assert.equal(g.status, "unknown");
    assert.match(g.statusLabel, /not proof of good law/);
    assert.equal(g.lastCheckedAt, null);
  });

  it("records, dedups on re-check, and summarizes with department from metadata", async () => {
    const first = await recordCitingEdges(sql, 100, [hit(), hit()], makeId); // in-batch dup
    assert.deepEqual(first, { stored: 1, created: 1 });
    const again = await recordCitingEdges(sql, 100, [hit({ snippet: "Distinguished on its facts.", signal: "distinguished" })], makeId);
    assert.deepEqual(again, { stored: 1, created: 0 });

    await recordCitingEdges(sql, 100, [
      hit({ citingClusterId: 2002, caseName: "People v Later", dateFiled: "2025-01-15",
        url: "https://www.courtlistener.com/opinion/2002/later/",
        snippet: "That holding was overruled.", signal: "overruled", matchedPhrase: "overruled" }),
    ], makeId);

    const g = await getCitingGraph(sql, 100);
    assert.equal(g.total, 2);
    assert.equal(g.counts.distinguished, 1); // re-check refreshed the classification
    assert.equal(g.counts.overruled, 1);
    assert.equal(g.latestSignal, "overruled"); // newest filed first
    assert.equal(g.status, "negative");
    assert.ok(g.redFlags.length >= 1);
    assert.ok(g.lastCheckedAt);
    assert.equal(g.edges[0].department, 3); // "Third Department" court metadata
    assert.match(g.label, /not Shepard's\/KeyCite/);
    // Other clusters are isolated.
    assert.equal((await getCitingGraph(sql, 101)).total, 0);
  });

  it("depth-2 reads stored edges citing the citing cases, excluding cycles", async () => {
    // Root 300 cited by 3001; 3001 cited by 3002 (followed) and back by root
    // 300 and by sibling depth-1 case 3003 — cycle/back-edges excluded.
    await recordCitingEdges(sql, 300, [
      hit({ citingClusterId: 3001, url: "https://www.courtlistener.com/opinion/3001/a/" }),
      hit({ citingClusterId: 3003, url: "https://www.courtlistener.com/opinion/3003/c/" }),
    ], makeId);
    const before = await getCitingGraph(sql, 300);
    assert.equal(before.depth2.total, 0);
    assert.equal(before.depth2.parentsChecked, 0);
    assert.equal(before.depth2.parentsTotal, 2);
    assert.match(before.depth2.label, /not been checked itself/);

    await recordCitingEdges(sql, 3001, [
      hit({ citingClusterId: 3002, caseName: "People v Depth2", dateFiled: "2025-06-01",
        url: "https://www.courtlistener.com/opinion/3002/b/", signal: "criticized" }),
      hit({ citingClusterId: 300, url: "https://www.courtlistener.com/opinion/300/root/" }),
      hit({ citingClusterId: 3003, url: "https://www.courtlistener.com/opinion/3003/c/" }),
    ], makeId);
    const g = await getCitingGraph(sql, 300);
    assert.equal(g.depth2.total, 1);
    assert.equal(g.depth2.counts.criticized, 1);
    assert.equal(g.depth2.parentsChecked, 1);
    assert.equal(g.depth2.edges[0].citingClusterId, 3002);
    assert.equal(g.depth2.edges[0].citedClusterId, 3001); // via the depth-1 case
    assert.equal(g.depth2.truncated, false);
  });
});
