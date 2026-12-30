import assert from "node:assert/strict";
import test from "node:test";
import { runEvalGold } from "./eval-gold.ts";

test("NY criminal eval gold sets pass with per-category rates", () => {
  const report = runEvalGold();
  for (const c of report.categories) {
    console.log(`eval-gold ${c.category}: ${c.passed}/${c.total} (${Math.round(c.rate * 100)}%)`);
  }
  console.log(`eval-gold total: ${report.passed}/${report.total}`);
  const failures = report.results.filter((r) => !r.pass);
  assert.deepEqual(
    failures,
    [],
    `gold failures are product gaps, fix code not expectations: ${JSON.stringify(failures)}`,
  );
  assert.ok(report.total >= 100, "gold set must stay at 100+ labeled cases");
});
