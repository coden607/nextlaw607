import assert from "node:assert/strict";
import test from "node:test";
import { deterministicAnalysis, discrepancies, extractDates, extractTimes, quoteInCorpus, reportMarkdown, type AnalyzedFile } from "./analyze.ts";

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


const pair = (a: string, b: string) =>
  discrepancies(
    [
      { id: "a", name: "a.txt", docClass: "discovery", content: a, segments: [] },
      { id: "b", name: "b.txt", docClass: "discovery", content: b, segments: [] },
    ],
    "NY",
  ).map((f) => f.title);

test("date formats in police paperwork: abbreviated month, day-month, 2-digit year", () => {
  assert.deepEqual(extractDates("on Dec 5, 2026"), ["2026-12-05"]);
  assert.deepEqual(extractDates("on 5 December 2026"), ["2026-12-05"]);
  assert.deepEqual(extractDates("on 12/05/26"), ["2026-12-05"]);
  assert.deepEqual(extractDates("on February 30, 2026"), [], "impossible date rejected");
  assert.ok(pair(
    "Officer Reed arrested the defendant outside the store on Dec 5, 2026 during the evening shift.",
    "Officer Reed arrested the defendant outside the store on Dec 6, 2026 during the evening shift.",
  ).some((t) => /Conflicting dates/.test(t)));
});

test("shared date is not a conflict (arrest date + filing date vs arrest date)", () => {
  assert.ok(!pair(
    "Officer Reed arrested the defendant outside the store on December 5, 2026 and filed the report December 6, 2026.",
    "Officer Reed arrested the defendant outside the store on December 5, 2026 during the evening shift.",
  ).some((t) => /Conflicting dates/.test(t)));
});

test("times: p.m. with periods and military hours", () => {
  assert.deepEqual(extractTimes("at 9:30 p.m.,"), ["21:30"]);
  assert.deepEqual(extractTimes("at 2130 hours"), ["21:30"]);
  assert.deepEqual(extractTimes("at 25:99"), [], "impossible time rejected");
  assert.ok(pair(
    "Officer Reed stopped the vehicle on Main Street at 2130 hours and detained the driver there.",
    "Officer Reed stopped the vehicle on Main Street at 10:30 PM and detained the driver there.",
  ).some((t) => /Conflicting times/.test(t)));
  assert.ok(!pair(
    "Officer Reed stopped the vehicle on Main Street at 2130 hours and detained the driver there.",
    "Officer Reed stopped the vehicle on Main Street at 9:30 p.m. and detained the driver there.",
  ).some((t) => /Conflicting times/.test(t)), "2130 hours == 9:30 p.m., no false conflict");
});

test("quantities: spelled counts, unit aliases, money, cross-unit equivalence", () => {
  assert.ok(pair(
    "The officer recovered five bags of powder from the center console of the vehicle that night.",
    "The officer recovered seven bags of powder from the center console of the vehicle that night.",
  ).some((t) => /Conflicting quantities \(5 bags vs 7 bags\)/.test(t)));
  assert.ok(pair(
    "The officer seized the package weighing 2 lbs from the trunk of the vehicle during the search.",
    "The officer seized the package weighing 3 pounds from the trunk of the vehicle during the search.",
  ).some((t) => /Conflicting quantities/.test(t)));
  assert.ok(pair(
    "The informant handed the defendant $500 in marked bills inside the parking lot that evening.",
    "The informant handed the defendant 600 dollars in marked bills inside the parking lot that evening.",
  ).some((t) => /Conflicting quantities \(500 dollars vs 600 dollars\)/.test(t)));
  assert.ok(!pair(
    "The lab weighed the seized powder at 28 grams after drying the sample in the laboratory.",
    "The lab weighed the seized powder at 1 ounces after drying the sample in the laboratory.",
  ).some((t) => /Conflicting quantities/.test(t)), "28g ~= 1oz, no false conflict");
  assert.ok(pair(
    "The lab weighed the seized powder at 28 grams after drying the sample in the laboratory.",
    "The lab weighed the seized powder at 2 ounces after drying the sample in the laboratory.",
  ).some((t) => /Conflicting quantities/.test(t)), "28g vs 2oz is a real conflict");
});
