import assert from "node:assert/strict";
import test from "node:test";
import { deterministicAnalysis, quoteInCorpus, reportMarkdown, type AnalyzedFile } from "./analyze.ts";

const seg = (text: string, page = 1) => [{ start: null, end: null, page, text }];

const files: AnalyzedFile[] = [
  {
    id: "f1", name: "arrest-report.pdf", docClass: "discovery",
    content:
      "Officer Dana Ruiz stopped the vehicle on March 3, 2026 at 9:15 PM and searched the trunk without a warrant. " +
      "The bag contained 28 grams of cocaine recovered from the vehicle trunk area. " +
      "The defendant was questioned in custody after he waived his rights and admitted the bag was his. " +
      "This report is page 1 of 3.",
    segments: seg(
      "Officer Dana Ruiz stopped the vehicle on March 3, 2026 at 9:15 PM and searched the trunk without a warrant. " +
      "The bag contained 28 grams of cocaine recovered from the vehicle trunk area. " +
      "The defendant was questioned in custody after he waived his rights and admitted the bag was his. " +
      "This report is page 1 of 3."),
  },
  {
    id: "f2", name: "suppression-minutes.txt", docClass: "minutes",
    content: [
      "THE COURT: We are on the record for the suppression hearing today.",
      "OFFICER RUIZ: I stopped the vehicle on March 4, 2026 at 9:15 PM and searched the trunk without a warrant.",
      "OFFICER RUIZ: The bag contained 14 grams of cocaine recovered from the vehicle trunk area.",
      "MR. SMITH: Objection, hearsay, Your Honor, as to the radio run.",
      "THE COURT: Overruled. You may answer the question, Officer.",
      "MS. JONES: Objection to the form of that last question asked.",
    ].join("\n"),
    segments: seg([
      "THE COURT: We are on the record for the suppression hearing today.",
      "OFFICER RUIZ: I stopped the vehicle on March 4, 2026 at 9:15 PM and searched the trunk without a warrant.",
      "OFFICER RUIZ: The bag contained 14 grams of cocaine recovered from the vehicle trunk area.",
      "MR. SMITH: Objection, hearsay, Your Honor, as to the radio run.",
      "THE COURT: Overruled. You may answer the question, Officer.",
      "MS. JONES: Objection to the form of that last question asked.",
    ].join("\n"), 12),
  },
];

test("minutes vs paperwork date + quantity discrepancies, sourced both sides", () => {
  const { findings } = deterministicAnalysis(files, "NY");
  const date = findings.find((f) => /Conflicting dates/.test(f.title));
  assert.ok(date, "date conflict found");
  assert.equal(date.sources.length, 2);
  assert.match(date.title, /Minutes vs paperwork/);
  assert.ok(findings.some((f) => /Conflicting quantities \(28 grams vs 14 grams\)/.test(f.title)));
});

test("missing pages flagged", () => {
  const { findings } = deterministicAnalysis(files, "NY");
  assert.ok(findings.some((f) => /Missing pages/.test(f.title) && /2, 3 of 3/.test(f.title)));
});

test("objection preserved + unruled objection flagged with line cites", () => {
  const { findings } = deterministicAnalysis(files, "NY");
  const preserved = findings.find((f) => /preserved/.test(f.title));
  assert.ok(preserved);
  assert.match(preserved.sources[0].locator, /line/);
  assert.ok(findings.some((f) => /no ruling/.test(f.title)));
});

test("defense leads: search/seizure + Miranda, each quoted + authorities attached", () => {
  const { findings } = deterministicAnalysis(files, "NY");
  const search = findings.find((f) => f.category === "search_seizure");
  assert.ok(search && search.sources.length >= 1 && search.verify.length >= 1);
  assert.ok(search.authorities.length >= 1);
  assert.ok(findings.some((f) => f.category === "statements_miranda"));
});

test("no finding is ever emitted without a source quote", () => {
  const { findings } = deterministicAnalysis(files, "NY");
  assert.ok(findings.length > 0);
  for (const f of findings) {
    assert.ok(f.sources.length >= 1, f.title);
    for (const s of f.sources) assert.ok(s.quote.length >= 10, f.title);
  }
});

test("quote validation rejects invented model quotes", () => {
  assert.ok(quoteInCorpus("searched the trunk without a warrant", files));
  assert.equal(quoteInCorpus("the officer planted evidence in the glovebox", files), null);
});

test("report includes authorities table + timeline", () => {
  const r = deterministicAnalysis(files, "NY");
  const md = reportMarkdown("People v. Test", { ...r, modelNote: "Deterministic only.", jurisdiction: "NY" });
  assert.match(md, /## Authorities table/);
  assert.match(md, /## Timeline/);
  assert.match(md, /2026-03-0[34]/);
});
