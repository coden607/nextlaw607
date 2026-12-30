import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  CASELAW_SOURCES,
  caselawSourceConfigured,
  cornellSupremeCourtUrl,
  cornellUrl,
  courtListenerCitationUrl,
  courtListenerSearchUrl,
  govinfoSearchUrl,
  justiaSearchUrl,
  normalizeCitation,
  nySenateLawUrl,
  scholarUrl,
  verifyQuoteInSource,
} from "./caselaw-sources.ts";
import {
  CaselawFetchError,
  citingCases,
  clearCaselawCache,
  fetchClusterOpinionText,
  fetchOpinionText,
  isAllowedOpinionUrl,
  searchCourtListener,
  type CaselawFetchImpl,
} from "./caselaw.server.ts";

beforeEach(() => clearCaselawCache());

describe("CASELAW_SOURCES registry", () => {
  it("lists all eight public sources, no Lexis/Westlaw", () => {
    assert.deepEqual(
      CASELAW_SOURCES.map((s) => s.id),
      [
        "courtlistener",
        "cornell-lii",
        "justia",
        "google-scholar",
        "nycourts",
        "ny-senate",
        "govinfo",
        "caselaw-access",
      ],
    );
    for (const source of CASELAW_SOURCES) {
      assert.ok(source.label.length > 0);
      assert.ok(source.setupSteps.length >= 1);
      assert.ok(source.rateNote.length > 0);
      assert.ok(source.tosNote.length > 0);
      assert.match(source.homepage, /^https:\/\//);
      assert.match(source.searchUrl("People v De Bour"), /^https:\/\//);
      assert.doesNotMatch(source.label + source.homepage, /lexis|westlaw/i);
    }
  });

  it("marks CourtListener API and CAP as key-needed, the rest keyless", () => {
    const byId = new Map(CASELAW_SOURCES.map((s) => [s.id, s]));
    // Live-checked 2026-12-23: anonymous CourtListener API search = HTTP 401.
    assert.equal(byId.get("courtlistener")?.needsKey, true);
    assert.equal(byId.get("courtlistener")?.envVar, "COURTLISTENER_API_TOKEN");
    assert.equal(byId.get("caselaw-access")?.needsKey, true);
    assert.equal(byId.get("caselaw-access")?.envVar, "CASELAW_ACCESS_API_KEY");
    for (const id of [
      "cornell-lii",
      "justia",
      "google-scholar",
      "nycourts",
      "ny-senate",
      "govinfo",
    ] as const) {
      assert.equal(byId.get(id)?.needsKey, false, id);
      assert.equal(caselawSourceConfigured(byId.get(id)!, {}), true, id);
    }
    assert.equal(caselawSourceConfigured(byId.get("courtlistener")!, {}), false);
    assert.equal(
      caselawSourceConfigured(byId.get("courtlistener")!, { COURTLISTENER_API_TOKEN: " tok " }),
      true,
    );
    assert.equal(
      caselawSourceConfigured(byId.get("courtlistener")!, { COURTLISTENER_API_TOKEN: "  " }),
      false,
    );
  });

  it("marks Google Scholar link-only", () => {
    assert.equal(CASELAW_SOURCES.find((s) => s.id === "google-scholar")?.access, "link-only");
  });
});

describe("URL builders", () => {
  it("builds CourtListener web + citation search URLs", () => {
    assert.equal(
      courtListenerSearchUrl("People v De Bour"),
      "https://www.courtlistener.com/?q=People+v+De+Bour&type=o",
    );
    assert.match(courtListenerSearchUrl("De Bour", "ny"), /court=ny/);
    assert.match(courtListenerCitationUrl("40 N.Y.2d 210"), /q=%2240\+NY2d\+210%22/);
  });

  it("builds Cornell, Justia, Scholar, govinfo search URLs", () => {
    assert.equal(
      cornellUrl("Miranda v Arizona"),
      "https://www.law.cornell.edu/search?query=Miranda%20v%20Arizona",
    );
    assert.equal(
      cornellSupremeCourtUrl(442, 200),
      "https://www.law.cornell.edu/supremecourt/text/442/200",
    );
    assert.match(justiaSearchUrl("People v Bay"), /site%3Alaw\.justia\.com/);
    assert.match(scholarUrl('"People v De Bour"'), /^https:\/\/scholar\.google\.com\/scholar\?/);
    assert.match(govinfoSearchUrl("Miranda"), /^https:\/\/www\.govinfo\.gov\/app\/search\//);
  });

  it("builds official NY Senate statute URLs with aliases", () => {
    assert.equal(
      nySenateLawUrl("CPL", "710.20"),
      "https://www.nysenate.gov/legislation/laws/CPL/710.20",
    );
    assert.equal(
      nySenateLawUrl("Penal Law", "§ 35.15"),
      "https://www.nysenate.gov/legislation/laws/PEN/35.15",
    );
    assert.equal(
      nySenateLawUrl("Criminal Procedure Law", "245.20"),
      "https://www.nysenate.gov/legislation/laws/CPL/245.20",
    );
  });
});

describe("normalizeCitation", () => {
  it("canonicalizes NY/US reporter spacing and strips wrapper punctuation", () => {
    assert.equal(normalizeCitation(" 40 N.Y.2d 210 "), "40 NY2d 210");
    assert.equal(normalizeCitation('"442 U.S. 200."'), "442 US 200");
    assert.equal(
      normalizeCitation("People v. De Bour, 40 NY2d 210"),
      "People v. De Bour, 40 NY2d 210",
    );
  });
});

describe("verifyQuoteInSource", () => {
  const opinion =
    "The graduated framework holds that “the greater the intrusion, the greater\nthe justification required” for a police encounter. People v De Bour, 40 NY2d 210.";

  it("verifies across smart quotes, line breaks, and punctuation", () => {
    const result = verifyQuoteInSource(
      "the greater the intrusion the greater the justification required",
      opinion,
    );
    assert.equal(result.verified, true);
    assert.match(result.excerpt ?? "", /greater the intrusion/i);
  });

  it("rejects altered wording and too-short quotes", () => {
    assert.equal(
      verifyQuoteInSource("the lesser the intrusion the greater the justification", opinion)
        .verified,
      false,
    );
    assert.equal(verifyQuoteInSource("De Bour", opinion).verified, false);
    assert.equal(verifyQuoteInSource("a meaningful quote here", "").verified, false);
  });
});

/* ---------------- mocked fetch layer ---------------- */

function mockResponse(init: {
  status?: number;
  json?: unknown;
  text?: string;
  headers?: Record<string, string>;
  url?: string;
}) {
  const status = init.status ?? 200;
  return {
    ok: status >= 200 && status < 300,
    status,
    url: init.url,
    headers: {
      get: (name: string) => init.headers?.[name.toLowerCase()] ?? null,
    },
    text: async () => init.text ?? "",
    json: async () => init.json,
  };
}

const SEARCH_BODY = {
  count: 42,
  results: [
    {
      cluster_id: 12345,
      caseName: "People v. De Bour",
      citation: ["40 NY2d 210"],
      court: "New York Court of Appeals",
      court_id: "ny",
      dateFiled: "1976-07-06",
      snippet: "The <em>graduated</em> framework &amp; levels",
      absolute_url: "/opinion/12345/people-v-de-bour/",
      citeCount: 900,
      docketNumber: "1",
    },
  ],
};

describe("searchCourtListener (mocked fetch)", () => {
  it("sends Token auth, maps hits, and caches", async () => {
    const calls: { url: string; headers?: Record<string, string> }[] = [];
    const fetchImpl: CaselawFetchImpl = async (url, init) => {
      calls.push({ url, headers: init?.headers });
      return mockResponse({ json: SEARCH_BODY });
    };
    const result = await searchCourtListener("People v De Bour", {
      token: "secret-token",
      fetchImpl,
      minIntervalMs: 0,
    });
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /^https:\/\/www\.courtlistener\.com\/api\/rest\/v4\/search\/\?/);
    assert.match(calls[0].url, /type=o/);
    assert.equal(calls[0].headers?.Authorization, "Token secret-token");
    assert.equal(result.count, 42);
    assert.equal(result.cached, false);
    assert.ok(result.retrievedAt);
    assert.equal(result.results[0].clusterId, 12345);
    assert.equal(
      result.results[0].url,
      "https://www.courtlistener.com/opinion/12345/people-v-de-bour/",
    );
    assert.doesNotMatch(result.results[0].snippet, /<em>/);

    const again = await searchCourtListener("People v De Bour", {
      token: "secret-token",
      fetchImpl,
      minIntervalMs: 0,
    });
    assert.equal(calls.length, 1, "second call served from cache");
    assert.equal(again.cached, true);
    assert.equal(again.retrievedAt, result.retrievedAt);
  });

  it("omits Authorization when no token, and surfaces 401 honestly", async () => {
    let seenHeaders: Record<string, string> | undefined;
    const fetchImpl: CaselawFetchImpl = async (_url, init) => {
      seenHeaders = init?.headers;
      return mockResponse({
        status: 401,
        json: { detail: "Authentication credentials were not provided." },
      });
    };
    await assert.rejects(
      searchCourtListener("People v De Bour", { fetchImpl, minIntervalMs: 0 }),
      (err: unknown) =>
        err instanceof CaselawFetchError &&
        err.code === "auth_required" &&
        /COURTLISTENER_API_TOKEN/.test(err.message),
    );
    assert.equal(seenHeaders?.Authorization, undefined);
  });

  it("surfaces 429 as a rate-limit error with Retry-After", async () => {
    const fetchImpl: CaselawFetchImpl = async () =>
      mockResponse({ status: 429, headers: { "retry-after": "30" } });
    await assert.rejects(
      searchCourtListener("Miranda", { token: "t", fetchImpl, minIntervalMs: 0 }),
      (err: unknown) =>
        err instanceof CaselawFetchError &&
        err.code === "rate_limited" &&
        err.retryAfterSeconds === 30,
    );
  });
});

describe("citingCases (mocked fetch)", () => {
  it("queries cites:(clusterId) newest-first and maps citing hits", async () => {
    let seenUrl = "";
    const fetchImpl: CaselawFetchImpl = async (url) => {
      seenUrl = url;
      return mockResponse({
        json: {
          count: 1,
          results: [
            {
              cluster_id: 999,
              caseName: "People v. Later",
              citation: ["100 NY2d 1"],
              court: "New York Court of Appeals",
              dateFiled: "2020-01-01",
              snippet: "De Bour was distinguished on these facts.",
              absolute_url: "/opinion/999/people-v-later/",
            },
          ],
        },
      });
    };
    const result = await citingCases(12345, { token: "t", fetchImpl, minIntervalMs: 0 });
    assert.match(decodeURIComponent(seenUrl), /cites:\(12345\)/);
    assert.match(seenUrl, /order_by=dateFiled\+desc/);
    assert.equal(result.clusterId, 12345);
    assert.equal(result.results[0].caseName, "People v. Later");
    await assert.rejects(citingCases(0, { fetchImpl, minIntervalMs: 0 }), /cluster id/);
  });
});

describe("fetchOpinionText allowlist", () => {
  it("allows only listed public hosts over https", () => {
    assert.equal(
      isAllowedOpinionUrl("https://www.law.cornell.edu/supremecourt/text/442/200"),
      true,
    );
    assert.equal(
      isAllowedOpinionUrl("https://www.nycourts.gov/reporter/archives/p_debour.htm"),
      true,
    );
    assert.equal(isAllowedOpinionUrl("https://www.nysenate.gov/legislation/laws/CPL/710.20"), true);
    assert.equal(isAllowedOpinionUrl("https://evil.example/opinion"), false);
    assert.equal(isAllowedOpinionUrl("https://law.cornell.edu.evil.example/x"), false);
    assert.equal(isAllowedOpinionUrl("http://www.law.cornell.edu/x"), false);
    assert.equal(isAllowedOpinionUrl("https://user:pass@www.law.cornell.edu/x"), false);
    assert.equal(isAllowedOpinionUrl("not a url"), false);
  });

  it("rejects non-allowlisted hosts without fetching", async () => {
    let fetched = false;
    const fetchImpl: CaselawFetchImpl = async () => {
      fetched = true;
      return mockResponse({ text: "nope" });
    };
    await assert.rejects(
      fetchOpinionText("https://www.lexisnexis.com/some-case", { fetchImpl, minIntervalMs: 0 }),
      (err: unknown) => err instanceof CaselawFetchError && err.code === "not_allowed",
    );
    assert.equal(fetched, false);
  });

  it("returns Scholar as link-only without fetching", async () => {
    let fetched = false;
    const fetchImpl: CaselawFetchImpl = async () => {
      fetched = true;
      return mockResponse({ text: "nope" });
    };
    const result = await fetchOpinionText(scholarUrl("People v De Bour"), {
      fetchImpl,
      minIntervalMs: 0,
    });
    assert.equal(result.linkOnly, true);
    assert.equal(result.text, "");
    assert.equal(fetched, false);
  });

  it("strips HTML/entities from an allowlisted opinion page", async () => {
    const fetchImpl: CaselawFetchImpl = async (url) =>
      mockResponse({
        url,
        headers: { "content-type": "text/html; charset=utf-8" },
        text: "<html><head><style>x{}</style></head><body><script>evil()</script><p>Greater intrusion &amp; greater justification &#8212; required.</p></body></html>",
      });
    const result = await fetchOpinionText(
      "https://www.nycourts.gov/reporter/archives/p_debour.htm",
      {
        fetchImpl,
        minIntervalMs: 0,
      },
    );
    assert.match(result.text, /Greater intrusion & greater justification — required\./);
    assert.doesNotMatch(result.text, /evil|<p>/);
    assert.equal(result.linkOnly, false);
  });

  it("refuses a redirect that leaves the allowlist", async () => {
    const fetchImpl: CaselawFetchImpl = async () =>
      mockResponse({ url: "https://evil.example/landing", text: "<p>hi</p>" });
    await assert.rejects(
      fetchOpinionText("https://www.law.cornell.edu/supremecourt/text/442/200", {
        fetchImpl,
        minIntervalMs: 0,
      }),
      (err: unknown) => err instanceof CaselawFetchError && err.code === "not_allowed",
    );
  });
});

describe("fetchClusterOpinionText (mocked fetch)", () => {
  it("reads plain text, falls back to stripped HTML, joins opinions", async () => {
    let seenUrl = "";
    const fetchImpl: CaselawFetchImpl = async (url) => {
      seenUrl = url;
      return mockResponse({
        json: {
          results: [
            { id: 1, plain_text: "Majority text citing De Bour." },
            { id: 2, plain_text: "", html_with_citations: "<p>Dissent &amp; more.</p>" },
          ],
        },
      });
    };
    const result = await fetchClusterOpinionText(777, {
      token: "t",
      fetchImpl,
      minIntervalMs: 0,
    });
    assert.match(seenUrl, /api\/rest\/v4\/opinions\//);
    assert.match(seenUrl, /cluster=777/);
    assert.equal(result.opinionCount, 2);
    assert.match(result.text, /Majority text/);
    assert.match(result.text, /Dissent & more\./);
    assert.equal(result.truncated, false);
  });

  it("empty CourtListener text stays empty; bad id rejected", async () => {
    const fetchImpl: CaselawFetchImpl = async () =>
      mockResponse({ json: { results: [{ id: 1, plain_text: "" }] } });
    const result = await fetchClusterOpinionText(778, { fetchImpl, minIntervalMs: 0 });
    assert.equal(result.text, "");
    await assert.rejects(
      fetchClusterOpinionText(0, { fetchImpl, minIntervalMs: 0 }),
      /cluster id/,
    );
  });
});
