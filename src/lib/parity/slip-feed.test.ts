import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  criminalSignalFor, daysSince, mapCourtListenerHit, normalizeDepartment,
  parseSlipIndex, resolveSlipOpinionUrl, slipIndexUrl,
} from "./slip-feed.ts";

// Synthetic fixture in the official index's published shape (Title |
// Judge | Docket No. | Slip Opinion No., "Cases Decided <date>"
// headings). No real opinion text.
const FIXTURE = `<html><head><title>Appellate Division Third Department - December 2026</title></head>
<body><h1>Appellate Division Third Department - December 2026</h1>
<table>
<tr><td colspan="4"><b><i>Cases Decided December 29th</i></b></td></tr>
<tr><th>Title</th><th>Judge</th><th>Docket No.</th><th>Slip Opinion No.</th></tr>
<tr><td><a href="../3dseries/2026/2026_07768.shtml">People v Sanchez</a></td><td></td>
<td>Ind No. 1515/18 Appeal No. 7799</td><td>2026 NY Slip Op 07768</td></tr>
<tr><td><a href="../3dseries/2026/2026_07754.shtml">Anonymous v Cosby</a></td><td></td>
<td>Index No. 952230/23</td><td>2026 NY Slip Op 07754</td></tr>
<tr><td><a href="https://evil.example/x">People v Fake</a></td><td></td>
<td>Ind No. 1/26</td><td>2026 NY Slip Op 07799</td></tr>
<tr><td><a href="../3dseries/2026/2026_07768.shtml">People v Sanchez</a></td><td></td>
<td>Ind No. 1515/18</td><td>2026 NY Slip Op 07768</td></tr>
</table>
<table>
<tr><td colspan="4">Cases Decided 22nd</td></tr>
<tr><td><a href="/reporter/current/3dseries/2026/2026_07545.shtml">Matter of Doe &amp; Roe</a></td>
<td>Smith, J.</td><td>SCI No. 12/25</td><td>2026 NY Slip Op 07545</td></tr>
</table></body></html>`;

describe("slip feed parser", () => {
  it("parses rows, dates, dedupe, and drops non-nycourts links", () => {
    const r = parseSlipIndex(FIXTURE, 3);
    assert.equal(r.indexMonth, "December 2026");
    assert.equal(r.opinions.length, 3);
    assert.equal(r.latestDateDecided, "2026-12-29");
    assert.equal(r.criminalCount, 2);
    const sanchez = r.opinions[0];
    assert.equal(sanchez.slipOp, "2026 NY Slip Op 07768");
    assert.equal(sanchez.dateDecided, "2026-12-29");
    assert.equal(sanchez.url, "https://www.nycourts.gov/reporter/current/3dseries/2026/2026_07768.shtml");
    assert.equal(sanchez.criminalSignal, true);
    const doe = r.opinions[2];
    assert.equal(doe.title, "Matter of Doe & Roe");
    assert.equal(doe.dateDecided, "2026-12-22"); // month from title
    assert.equal(doe.judge, "Smith, J.");
    assert.equal(doe.criminalSignalReason, "indictment/SCI docket");
  });

  it("criminal signal is a labeled heuristic, not a classification", () => {
    assert.equal(criminalSignalFor("People ex rel. Bleecker v Imperati", ""), "People caption");
    assert.equal(criminalSignalFor("Silverman v Pret", "Index No. 1/24"), null);
    assert.equal(criminalSignalFor("Matter of Smith", "Case No. 2025-1"), null);
  });

  it("URL allowlist: only https nycourts reporter paths", () => {
    assert.equal(resolveSlipOpinionUrl("javascript:alert(1)", 3), null);
    assert.equal(resolveSlipOpinionUrl("https://www.nycourts.gov/courts/ad3/x.pdf", 3), null);
    assert.equal(resolveSlipOpinionUrl("http://www.nycourts.gov/reporter/x.shtml", 3), null);
    assert.ok(resolveSlipOpinionUrl("../3dseries/2026/2026_00001.shtml", 1));
    assert.equal(slipIndexUrl(3), "https://www.nycourts.gov/reporter/current/index/aidxtable_3.shtml");
  });

  it("department defaults to home 3d; freshness math is honest", () => {
    assert.equal(normalizeDepartment(2), 2);
    assert.equal(normalizeDepartment("2"), 3);
    assert.equal(normalizeDepartment(undefined), 3);
    assert.equal(daysSince("2026-12-29", "2026-12-30"), 1);
    assert.equal(daysSince("2026-12-30", "2026-12-30"), 0);
    assert.equal(daysSince("2027-01-01", "2026-12-30"), null);
    assert.equal(daysSince(null, "2026-12-30"), null);
  });

  it("CourtListener fallback mapping keeps slip cite and rejects junk", () => {
    const o = mapCourtListenerHit({
      caseName: "People v Example",
      citation: ["2026 NY Slip Op 07768"],
      dateFiled: "2026-12-29",
      absolute_url: "/opinion/123/people-v-example/",
      cluster_id: 123,
      docketNumber: "Ind No. 1/26",
    });
    assert.equal(o?.slipOp, "2026 NY Slip Op 07768");
    assert.equal(o?.url, "https://www.courtlistener.com/opinion/123/people-v-example/");
    assert.equal(o?.criminalSignal, true);
    assert.equal(mapCourtListenerHit({ caseName: "X", absolute_url: "https://evil.example/" }), null);
    assert.equal(mapCourtListenerHit({ absolute_url: "/opinion/1/x/" }), null);
  });

  it("empty/garbage index parses to empty, never invented opinions", () => {
    const r = parseSlipIndex("<html><body>maintenance</body></html>", 3);
    assert.deepEqual(r.opinions, []);
    assert.equal(r.latestDateDecided, null);
  });
});
