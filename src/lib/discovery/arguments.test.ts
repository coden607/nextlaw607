import assert from "node:assert/strict";
import test from "node:test";
import { deterministicAnalysis, reportMarkdown, type AnalyzedFile } from "./analyze.ts";
import { buildArguments, complianceChecks } from "./arguments.ts";

const seg = (text: string) => [{ start: null, end: null, page: 1, text }];
const mk = (id: string, name: string, content: string): AnalyzedFile => ({
  id, name, docClass: "discovery", content, segments: seg(content),
});

const files: AnalyzedFile[] = [
  mk("f1", "arrest-report.pdf",
    "The defendant was arraigned on January 5, 2026 in Broome County Court. " +
    "Officer Dana Ruiz searched the trunk without a warrant on January 3, 2026. " +
    "Body-worn camera video and a lab report were referenced in the property log. " +
    "This report is page 1 of 3."),
  mk("f2", "disclosure-log.txt",
    "The People filed a certificate of compliance and statement of readiness on March 20, 2026. " +
    "The witness gave an inconsistent statement and later recanted part of the identification. " +
    "The case was adjourned on February 10, 2026 at defense request."),
];

test("argument finder argues every finding three ways from quoted sources", () => {
  const { findings } = deterministicAnalysis(files, "NY");
  const args = buildArguments(findings);
  assert.equal(args.length, findings.length);
  assert.ok(args.length > 0);
  for (const a of args) {
    assert.ok(a.defense.length > 40 && a.prosecution.length > 40 && a.bench.length > 40, a.issue);
    assert.ok(a.sources.length >= 1 && a.sources[0].quote.length >= 10, a.issue);
  }
  const search = args.find((a) => a.category === "search_seizure");
  assert.ok(search);
  assert.match(search.prosecution, /exception|consent/i);
  assert.match(search.bench, /De Bour|lawful basis/i);
});

test("Brady flag, CPL 245 flag, CPL 30.30 needs_dates with honest span", () => {
  const { findings } = deterministicAnalysis(files, "NY");
  const checks = complianceChecks(files, findings, "NY");
  assert.deepEqual(checks.map((c) => c.area), ["brady", "cpl_245", "cpl_30_30"]);
  const [brady, c245, c3030] = checks;
  assert.equal(brady.status, "flag");
  assert.ok(brady.sources.some((s) => /recanted|inconsistent/.test(s.quote)));
  assert.equal(c245.status, "flag");
  assert.ok(c245.sources.length >= 1);
  assert.equal(c3030.status, "needs_dates");
  assert.match(c3030.title, /calendar days/);
  assert.match(c3030.detail, /not chargeable time/);
  assert.match(c3030.detail, /no violation is asserted/);
  for (const c of checks) assert.ok(c.authorities.length >= 1, c.area);
});

test("silence is no_signal, never compliance", () => {
  const quiet = [mk("q1", "memo.txt", "A short administrative memo about scheduling the next office meeting for staff.")];
  const checks = complianceChecks(quiet, [], "NY");
  assert.ok(checks.every((c) => c.status === "no_signal"));
  assert.match(checks[0].detail, /neither disclosure nor suppression/);
});

test("report export carries summary, checks, arguments, linked authorities", () => {
  const det = deterministicAnalysis(files, "NY");
  const md = reportMarkdown("People v. Test", {
    ...det,
    arguments: buildArguments(det.findings),
    checks: complianceChecks(files, det.findings, "NY"),
    modelNote: "Deterministic only.",
    jurisdiction: "NY",
  });
  assert.match(md, /## Executive summary/);
  assert.match(md, /## Brady \/ CPL 245 \/ CPL 30\.30 checks/);
  assert.match(md, /## Argument finder/);
  assert.match(md, /\*\*Prosecution:\*\*/);
  assert.match(md, /\*\*Bench \(neutral\):\*\*/);
  assert.match(md, /not Shepard's\/KeyCite/);
  assert.match(md, /\[CPL[^\]]*\]\(https:\/\/www\.nysenate\.gov/);
});
