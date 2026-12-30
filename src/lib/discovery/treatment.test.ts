import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  classifyTreatment,
  classifyTreatmentInFullText,
  extractCitationContexts,
  shortCaseNameNeedle,
  factMappedTreatment,
  goodLawStatus,
  subsequentHistory,
  treatmentTimeline,
} from "./treatment.ts";

describe("classifyTreatment", () => {
  it("classifies each signal from citing context", () => {
    const fixtures: [string, string][] = [
      ["We follow De Bour and apply its graduated framework.", "followed"],
      ["De Bour is distinguishable on its facts.", "distinguished"],
      ["The reasoning has been criticized and called into question.", "criticized"],
      ["That holding was overruled by the Court of Appeals.", "overruled"],
      ["The judgment was reversed and the indictment dismissed.", "reversed"],
      ["Order affirmed.", "affirmed"],
      ["Order affirmed as modified, and as modified affirmed.", "modified"],
      ["The order was vacated and the matter remitted.", "vacated"],
      ["See generally People v De Bour, 40 NY2d 210.", "cited"],
      ["The officer testified about the stop.", "unknown"],
      ["", "unknown"],
    ];
    for (const [text, expected] of fixtures) {
      assert.equal(classifyTreatment(text).signal, expected, text);
    }
  });

  it("negation: 'not overruled' is not overruled", () => {
    const result = classifyTreatment("De Bour has not been overruled and remains the framework.");
    assert.notEqual(result.signal, "overruled");
    assert.equal(result.signal, "cited");
    assert.equal(classifyTreatment("The case was never reversed.").signal, "cited");
    // A real positive signal elsewhere still wins over the negated negative.
    assert.equal(classifyTreatment("It was not overruled; we follow it here.").signal, "followed");
  });

  it("'decline to follow' is distinguished (documented choice)", () => {
    assert.equal(
      classifyTreatment("We decline to follow the Second Department on this point.").signal,
      "distinguished",
    );
    assert.equal(
      classifyTreatment("That case was not followed by this court.").signal,
      "distinguished",
    );
  });

  it("negative history beats positive treatment in the same text", () => {
    assert.equal(
      classifyTreatment("Although once followed, the rule was overruled last year.").signal,
      "overruled",
    );
  });

  it("reports matched phrase and confidence", () => {
    const hit = classifyTreatment("The holding was overruled.");
    assert.equal(hit.confidence, "high");
    assert.match(hit.matchedPhrase ?? "", /overruled/i);
    assert.equal(classifyTreatment("nothing relevant").matchedPhrase, null);
  });
});

describe("goodLawStatus", () => {
  it("honest unknown when evidence is thin", () => {
    assert.equal(goodLawStatus([]).status, "unknown");
    assert.equal(goodLawStatus(["cited", "unknown"]).status, "unknown");
    assert.match(goodLawStatus([]).label, /unknown/i);
  });

  it("good only with followed/affirmed and no negatives", () => {
    assert.equal(goodLawStatus(["followed", "cited"]).status, "good");
    assert.equal(goodLawStatus(["affirmed"]).status, "good");
  });

  it("caution on criticized/distinguished/modified, even if also followed", () => {
    const caution = goodLawStatus(["followed", "criticized"]);
    assert.equal(caution.status, "caution");
    assert.ok(caution.redFlags.length >= 1);
    assert.equal(goodLawStatus(["distinguished"]).status, "caution");
    assert.equal(goodLawStatus(["modified"]).status, "caution");
  });

  it("negative on overruled/reversed/vacated", () => {
    for (const signal of ["overruled", "reversed", "vacated"] as const) {
      const result = goodLawStatus(["followed", signal]);
      assert.equal(result.status, "negative", signal);
      assert.ok(result.redFlags.some((f) => f.includes(signal)));
    }
  });

  it("accepts classification objects", () => {
    assert.equal(goodLawStatus([classifyTreatment("We follow it.")]).status, "good");
  });
});

describe("subsequentHistory / treatmentTimeline", () => {
  const events = [
    { citation: "Later case", text: "We decline to follow it on these facts.", year: 2024 },
    { citation: "Early case", text: "We follow the rule.", year: 2019 },
    { citation: "Middle case", signal: "criticized" as const, year: 2021 },
    { citation: "Undated", text: "See generally the case." },
  ];

  it("summarizes counts, latest, negatives", () => {
    const history = subsequentHistory(events);
    assert.equal(history.total, 4);
    assert.equal(history.counts.followed, 1);
    assert.equal(history.counts.distinguished, 1);
    assert.equal(history.latestSignal, "distinguished"); // 2024 is latest dated
    assert.equal(history.hasNegative, false);
    assert.match(history.summary, /4 citing events/);
    assert.equal(subsequentHistory([]).latestSignal, "unknown");
    assert.equal(subsequentHistory([{ text: "It was overruled.", year: 2020 }]).hasNegative, true);
  });

  it("timeline sorts oldest to newest, undated last", () => {
    const timeline = treatmentTimeline(events);
    assert.deepEqual(
      timeline.map((e) => e.citation),
      ["Early case", "Middle case", "Later case", "Undated"],
    );
    assert.equal(timeline[0].signal, "followed");
    assert.equal(timeline[2].signal, "distinguished");
  });
});

describe("factMappedTreatment", () => {
  const discovery =
    "The officer testified he saw a bulge in the defendant's waistband. " +
    "He then frisked the outer clothing and recovered a pistol. " +
    "No consent to search the vehicle was given.";

  it("finds the distinguishing fact in discovery, with exact quote", () => {
    const result = factMappedTreatment(
      "officer observed a bulge in the waistband before the frisk",
      discovery,
    );
    assert.equal(result.factPresent, true);
    assert.ok(result.quote);
    assert.ok(discovery.includes(result.quote as string));
    assert.match(result.quote as string, /bulge/);
    assert.ok(result.coverage >= 0.6);
  });

  it("absent fact is reported absent", () => {
    const result = factMappedTreatment(
      "consent search of a locked glove compartment during inventory",
      discovery,
    );
    assert.equal(result.factPresent, false);
    assert.ok(result.missingTerms.length > 0);
  });

  it("accepts a citing-case object and handles empty inputs", () => {
    const result = factMappedTreatment({ distinguishingFact: "bulge in waistband" }, discovery);
    assert.equal(result.factPresent, true);
    assert.equal(factMappedTreatment("", discovery).factPresent, false);
    assert.equal(factMappedTreatment("bulge waistband", "").factPresent, false);
  });
});

describe("full citing-context classification", () => {
  const filler = "The hearing testimony covered the stop. ".repeat(60);

  it("finds treatment stated far outside any search snippet", () => {
    const full =
      filler +
      "We have reconsidered People v. De Bour, 40 N.Y.2d 210. " +
      "To the extent De Bour held otherwise, it is overruled. " +
      filler;
    const result = classifyTreatmentInFullText(full, ["40 NY2d 210", "De Bour"]);
    assert.equal(result.signal, "overruled");
    assert.ok(result.contextsChecked >= 1);
    assert.match(result.contextExcerpt ?? "", /overruled/);
  });

  it("matches reporter punctuation variants and merges overlapping windows", () => {
    const contexts = extractCitationContexts(
      "See 40 N.Y.2d 210; De Bour controls here and we follow it.",
      ["40 NY2d 210", "De Bour"],
    );
    assert.equal(contexts.length, 1);
    assert.match(contexts[0], /follow/);
  });

  it("no located mention is unknown, never good", () => {
    const result = classifyTreatmentInFullText(filler, ["40 NY2d 210"]);
    assert.equal(result.signal, "unknown");
    assert.equal(result.contextsChecked, 0);
    assert.equal(result.contextExcerpt, null);
  });

  it("negation still applies inside full-text windows", () => {
    const result = classifyTreatmentInFullText(
      filler + "De Bour has not been overruled; we follow it here. " + filler,
      ["De Bour"],
    );
    assert.equal(result.signal, "followed");
  });

  it("short-name needle rejects generic one-word names", () => {
    assert.equal(shortCaseNameNeedle("People v. De Bour"), "De Bour");
    assert.equal(shortCaseNameNeedle("People v Bay"), null);
    assert.equal(shortCaseNameNeedle("People v. Smith"), "Smith");
  });
});
