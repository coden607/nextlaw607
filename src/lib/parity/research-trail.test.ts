import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkBrief } from "./brief-check.ts";
import { buildBriefCheckReport, buildTableOfAuthorities, makeTrailEntry, parseTrails } from "./research-trail.ts";

const TEXT = "NOTICE OF MOTION\nCPL 245.20. Miranda v Arizona, 384 U.S. 436, 444. People v. Smith, 40 NY2d 210, 215. TO BE VERIFIED date.\nCONCLUSION";

describe("research trail / table of authorities", () => {
  it("builds a TOA split by cases and statutes with verify flags", () => {
    const toa = buildTableOfAuthorities(checkBrief(TEXT));
    assert.match(toa, /TABLE OF AUTHORITIES/);
    assert.match(toa, /Statutes:/);
    assert.match(toa, /245\.20/);
    assert.match(toa, /VERIFY LIVE|in verified bank/);
  });
  it("report carries honest not-Shepard's labeling and counts", () => {
    const report = buildBriefCheckReport(checkBrief(TEXT), "test motion");
    assert.match(report, /Not Shepard's or KeyCite/);
    assert.match(report, /Unfinished markers: 1/);
  });
  it("trail entry stores metadata only, round-trips, and parse fails closed", () => {
    const entry = makeTrailEntry(checkBrief(TEXT), "test", new Date("2026-12-29T00:00:00Z"));
    assert.equal(entry.savedAt, "2026-12-29T00:00:00.000Z");
    assert.ok(!JSON.stringify(entry).includes("NOTICE OF MOTION"));
    assert.equal(parseTrails(JSON.stringify([entry])).length, 1);
    assert.deepEqual(parseTrails("not json"), []);
    assert.deepEqual(parseTrails(null), []);
  });
});
