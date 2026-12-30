import assert from "node:assert/strict";
import test from "node:test";
import {
  cleanLawText,
  filterToc,
  normalizeLawId,
  normalizeSection,
  nySenateReadiness,
  officialLawUrl,
  parseLawDocument,
  parseLawSearch,
  parseLawTree,
} from "./ny-statutes.ts";

test("law aliases normalize CPLR->CVP and Penal Law->PEN, junk rejected", () => {
  assert.equal(normalizeLawId("cplr"), "CVP");
  assert.equal(normalizeLawId("Penal Law"), "PEN");
  assert.equal(normalizeLawId("cpl"), "CPL");
  assert.equal(normalizeLawId("not a law!"), null);
  assert.equal(normalizeSection("§ 245.20"), "245.20");
  assert.equal(normalizeSection("../../etc"), null);
  assert.equal(officialLawUrl("CPL", "245.20"), "https://www.nysenate.gov/legislation/laws/CPL/245.20");
});

test("law tree flattens TOC with depth, repealed flags, section count", () => {
  const tree = parseLawTree(
    {
      result: {
        lawVersion: { lawId: "CPL", activeDate: "2026-12-01" },
        info: { lawId: "CPL", name: "Criminal Procedure" },
        documents: {
          locationId: "-CH11-C", title: "Criminal Procedure", docType: "CHAPTER", docLevelId: "11-C",
          documents: { items: [
            { locationId: "A245", title: "Discovery", docType: "ARTICLE", docLevelId: "245",
              documents: { items: [
                { locationId: "245.20", title: "Automatic discovery", docType: "SECTION", docLevelId: "245.20", activeDate: "2025-08-07", documents: { items: [] } },
                { locationId: "245.99", title: "Old section", docType: "SECTION", docLevelId: "245.99", repealed: true, documents: { items: [] } },
              ] } },
          ] },
        },
      },
    },
    "CPL",
  );
  assert.ok(tree);
  assert.equal(tree.activeDate, "2026-12-01");
  assert.equal(tree.sectionCount, 2);
  assert.equal(tree.toc.find((t) => t.locationId === "245.20")?.depth, 2);
  assert.equal(tree.toc.find((t) => t.locationId === "245.99")?.repealed, true);
  assert.equal(filterToc(tree.toc, "245.20")[0]?.locationId, "245.20");
  assert.equal(filterToc(tree.toc, "automatic discovery")[0]?.locationId, "245.20");
});

test("law document cleans literal newlines and keeps parents/siblings", () => {
  assert.equal(cleanLawText("a\\nb"), "a\nb");
  const doc = parseLawDocument({
    result: {
      lawId: "PEN", lawName: "Penal", locationId: "125.25", title: "Murder in the second degree",
      docType: "SECTION", activeDate: "2024-01-01", text: "1. A person is guilty\\nof murder.",
      parents: [{ locationId: "A125", title: "Homicide", docType: "ARTICLE" }],
      prevSibling: { locationId: "125.20", title: "Manslaughter" },
      nextSibling: null,
    },
  });
  assert.ok(doc);
  assert.match(doc.text, /guilty\nof murder/);
  assert.equal(doc.parents[0]?.locationId, "A125");
  assert.equal(doc.prev?.locationId, "125.20");
  assert.equal(doc.officialUrl, "https://www.nysenate.gov/legislation/laws/PEN/125.25");
  assert.equal(parseLawDocument({ result: { text: 42 } }), null);
});

test("law search parses nested hits and strips markup", () => {
  const hits = parseLawSearch({
    result: { items: [
      { result: { lawId: "CPL", locationId: "30.30", title: "Speedy trial", docType: "SECTION", text: "<b>ready</b> for trial" } },
      { lawId: "CPL", locationId: "245.20", title: "Automatic discovery", docType: "SECTION" },
      { title: "no ids" },
    ] },
  });
  assert.equal(hits.length, 2);
  assert.equal(hits[0]?.snippet, "ready for trial");
});

test("readiness reports presence only and exact setup when missing", () => {
  assert.equal(nySenateReadiness({}).hasKey, false);
  assert.match(nySenateReadiness({}).nextStep, /NYSENATE_API_KEY/);
  assert.equal(nySenateReadiness({ NYSENATE_API_KEY: "x" }).hasKey, true);
});
