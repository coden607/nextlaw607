import assert from "node:assert/strict";
import test from "node:test";
import {
  buildOpinionSearchUrl,
  citingCasesWebUrl,
  classifyCourt,
  enrichOpinionHit,
  extractOpinionText,
  extractOpinionTextWithSource,
  parseOpinionSourceMetadata,
  orderOpinionSources,
  findInOpinion,
  homeDepartmentRelation,
  isRealIsoDate,
  normalizeOrder,
  parseClusterSubOpinions,
  parseDepartment,
  presetById,
  validateDateRange,
} from "./opinion-search.ts";

test("court presets cover NY criminal first and nationwide drops the filter", () => {
  assert.equal(presetById("ny-criminal").courts, "ny,nyappdiv,nysupct,ca2");
  assert.equal(presetById("court-of-appeals").courts, "ny");
  assert.equal(presetById("nationwide").courts, null);
  assert.equal(presetById("bogus").id, "ny-criminal");
  assert.equal(presetById(undefined).id, "ny-criminal");
});

test("order normalization only accepts CourtListener order_by values", () => {
  assert.equal(normalizeOrder("dateFiled desc"), "dateFiled desc");
  assert.equal(normalizeOrder("citeCount desc"), "citeCount desc");
  assert.equal(normalizeOrder("dateFiled; DROP"), "score desc");
  assert.equal(normalizeOrder(undefined), "score desc");
});

test("date validation rejects impossible and reversed ranges", () => {
  assert.equal(isRealIsoDate("2024-02-29"), true);
  assert.equal(isRealIsoDate("2026-02-30"), false);
  assert.equal(isRealIsoDate("2026-13-01"), false);
  assert.equal(isRealIsoDate("12/01/2026"), false);
  assert.deepEqual(validateDateRange("2020-01-01", "2024-12-31"), {
    ok: true,
    filedAfter: "2020-01-01",
    filedBefore: "2024-12-31",
  });
  assert.deepEqual(validateDateRange("", undefined), { ok: true, filedAfter: null, filedBefore: null });
  assert.equal(validateDateRange("2026-02-30", null).ok, false);
  assert.equal(validateDateRange("2025-01-01", "2024-01-01").ok, false);
});

test("search URL carries preset courts, dates, order, clamped page size", () => {
  const url = new URL(
    buildOpinionSearchUrl({
      q: "CPL 245.20",
      presetId: "appellate-division",
      filedAfter: "2020-01-01",
      filedBefore: "2024-12-31",
      orderBy: "dateFiled desc",
      pageSize: 99,
    }),
  );
  assert.equal(url.searchParams.get("q"), "CPL 245.20");
  assert.equal(url.searchParams.get("type"), "o");
  assert.equal(url.searchParams.get("court"), "nyappdiv");
  assert.equal(url.searchParams.get("filed_after"), "2020-01-01");
  assert.equal(url.searchParams.get("filed_before"), "2024-12-31");
  assert.equal(url.searchParams.get("order_by"), "dateFiled desc");
  assert.equal(url.searchParams.get("page_size"), "20");

  const nationwide = new URL(buildOpinionSearchUrl({ q: "x", presetId: "nationwide", pageSize: 0 }));
  assert.equal(nationwide.searchParams.get("court"), null);
  assert.equal(nationwide.searchParams.get("page_size"), "1");

  const legacy = new URL(buildOpinionSearchUrl({ q: "x", courts: "ny,ca2" }));
  assert.equal(legacy.searchParams.get("court"), "ny,ca2");
  assert.equal(legacy.searchParams.get("page_size"), "8");
});

test("citing-cases URL is the raw cites search, null without a cluster", () => {
  assert.equal(
    citingCasesWebUrl(12345),
    "https://www.courtlistener.com/?q=cites%3A%2812345%29&type=o",
  );
  assert.equal(citingCasesWebUrl(null), null);
  assert.equal(citingCasesWebUrl(0), null);
  assert.equal(citingCasesWebUrl(1.5), null);
});

test("department parses from metadata/citation only, never guessed", () => {
  assert.equal(parseDepartment({ courtId: "nyappdiv4th" }), 4);
  assert.equal(parseDepartment({ court: "Appellate Division, Third Department" }), 3);
  assert.equal(parseDepartment({ citations: ["123 AD3d 456 (2d Dept 2024)"] }), 2);
  assert.equal(parseDepartment({ citations: ["45 Misc 3d 123 (Sup Ct, Broome County 2024)"] }), null);
  assert.equal(parseDepartment({ courtId: "nyappdiv", court: "New York Appellate Division" }), null);
  assert.equal(parseDepartment({}), null);
});

test("court classification labels trial level and binding CoA honestly", () => {
  assert.equal(classifyCourt("ny").level, "ny-court-of-appeals");
  assert.match(classifyCourt("ny").levelLabel, /binding statewide/);
  assert.equal(classifyCourt("nyappdiv").level, "ny-appellate-division");
  assert.match(classifyCourt("nysupct").levelLabel, /trial level/);
  assert.equal(classifyCourt("ca2").level, "federal-circuit");
  assert.equal(classifyCourt("nynd").level, "federal-district");
  assert.equal(classifyCourt("scotus").level, "scotus");
  assert.equal(classifyCourt(null, "Some Court").levelLabel, "Some Court");
});

test("home department relation: home controlling, sister persuasive, null unknown", () => {
  assert.equal(homeDepartmentRelation(3, 3).relation, "home");
  const sister = homeDepartmentRelation(1, 3);
  assert.equal(sister.relation, "sister");
  assert.match(sister.label, /Mountain View Coach Lines/);
  assert.equal(homeDepartmentRelation(null, 3).relation, "unknown");
});

test("enrichOpinionHit adds level/department/citing link from metadata", () => {
  const hit = enrichOpinionHit({
    cluster_id: 999,
    court_id: "nyappdiv",
    court: "New York Appellate Division",
    citation: ["200 AD3d 100 (3d Dept 2023)"],
    docketNumber: "12345",
    status: "Published",
  });
  assert.equal(hit.clusterId, 999);
  assert.equal(hit.level, "ny-appellate-division");
  assert.equal(hit.department, 3);
  assert.equal(hit.citingUrl, "https://www.courtlistener.com/?q=cites%3A%28999%29&type=o");
  assert.equal(hit.docketNumber, "12345");
  assert.equal(hit.status, "Published");

  const bare = enrichOpinionHit({ court_id: "ny" });
  assert.equal(bare.clusterId, null);
  assert.equal(bare.department, null);
  assert.equal(bare.citingUrl, null);
});

test("cluster sub-opinions allowlist drops anything off CourtListener API", () => {
  assert.deepEqual(
    parseClusterSubOpinions({
      sub_opinions: [
        "https://www.courtlistener.com/api/rest/v4/opinions/111/",
        "https://www.courtlistener.com/api/rest/v4/opinions/222",
        "https://evil.example/api/rest/v4/opinions/333/",
        "http://www.courtlistener.com/api/rest/v4/opinions/444/",
        555,
      ],
    }),
    [
      "https://www.courtlistener.com/api/rest/v4/opinions/111/",
      "https://www.courtlistener.com/api/rest/v4/opinions/222/",
    ],
  );
  assert.deepEqual(parseClusterSubOpinions(null), []);
  assert.deepEqual(parseClusterSubOpinions({}), []);
});

test("extractOpinionText prefers substantial plain_text, else stripped HTML", () => {
  const long = "word ".repeat(60).trim();
  assert.equal(extractOpinionText({ plain_text: long, html: "<p>short</p>" }), long);
  assert.equal(
    extractOpinionText({ plain_text: "tiny", html_with_citations: "<p>First &amp; second</p><p>Third&nbsp;para</p>" }),
    "First & second\nThird para",
  );
  assert.equal(extractOpinionText({}), "");
  assert.equal(extractOpinionText(null), "");
});

test("findInOpinion counts all matches and returns bounded contexts", () => {
  const text = "Certificate of compliance. The certificate was late. CERTIFICATE again.";
  const found = findInOpinion(text, "certificate");
  assert.equal(found.count, 3);
  assert.equal(found.contexts.length, 3);
  assert.match(found.contexts[0], /Certificate of compliance/);
  assert.deepEqual(findInOpinion(text, "  "), { count: 0, contexts: [] });
  assert.deepEqual(findInOpinion(text, "absent"), { count: 0, contexts: [] });
  const many = findInOpinion("a a a a a a a a", "a", 3);
  assert.equal(many.count, 8);
  assert.equal(many.contexts.length, 3);
});


test("opinion sources sort only when ordering keys are complete and unique", () => {
  const records = [
    { opinionId: 1, orderingKey: "0002" },
    { opinionId: 2, orderingKey: "0001" },
  ];
  const ordered = orderOpinionSources(records);
  assert.equal(ordered.status, "ordered_by_key");
  assert.deepEqual(ordered.items.map((item) => item.opinionId), [2, 1]);

  const incomplete = orderOpinionSources([records[0], { opinionId: 3, orderingKey: null }]);
  assert.equal(incomplete.status, "ordering_key_incomplete");
  assert.equal(incomplete.items[0].opinionId, 1);

  const duplicate = orderOpinionSources([records[0], { opinionId: 3, orderingKey: "0002" }]);
  assert.equal(duplicate.status, "duplicate_ordering_keys");
});
