import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cannotVerifyQuote,
  extractQuoteClaims,
  scanAdverseSignals,
  verifyQuoteAgainstSource,
} from "./quote-verify.ts";

/**
 * Gold-set seed fixtures (scorecard milestone 5). Short public-domain style
 * excerpts with known outcomes; fabricated-quote precision is asserted here
 * before any score gain is claimed.
 */
const OPINION =
  "[441] The prosecution may not use statements stemming from custodial interrogation of the defendant unless it demonstrates the use of procedural safeguards effective to secure the privilege against self-incrimination. [442] By custodial interrogation, we mean questioning initiated by law enforcement officers after a person has been taken into custody.";
const STATUTE =
  "1. Discovery materials. 4. The prosecution shall disclose all items and information that relate to the subject matter of the case.";

function verify(quote: string, sourceText = OPINION, pin: string | null = null, cite = "384 U.S. 436") {
  return verifyQuoteAgainstSource({
    cite,
    quote,
    sourceText,
    sourceUrl: "https://www.courtlistener.com/opinion/1/example/",
    pin,
  });
}

test("gold seed: exact quote and verified pin", () => {
  const r = verify(
    "the prosecution may not use statements stemming from custodial interrogation of the defendant",
    OPINION,
    "441",
  );
  assert.equal(r.status, "exact");
  assert.equal(r.pinStatus, "pin-verified");
  assert.match(r.matchedPassage ?? "", /prosecution may not use/);
});

test("gold seed: bracketed and ellipsis alterations are recorded, not forgiven silently", () => {
  const bracket = verify("[T]he prosecution may not use statements stemming from custodial interrogation");
  assert.equal(bracket.status, "altered");
  assert.ok(bracket.alterations.some((a) => a.includes("[T]")));

  const ellipsis = verify("The prosecution may not use statements ... unless it demonstrates the use of procedural safeguards");
  assert.equal(ellipsis.status, "altered");
  assert.ok(ellipsis.alterations.includes("ellipsis omission"));
});

test("gold seed: one-word change is near with diff, fabricated quote is not-found", () => {
  const near = verify(
    "the prosecution may not use statements stemming from custodial questioning of the defendant unless it demonstrates",
  );
  assert.equal(near.status, "near");
  assert.ok(near.diff?.onlyInQuote.includes("questioning"));

  const fabricated = verify(
    "every confession obtained after midnight is automatically excluded from evidence at trial",
  );
  assert.equal(fabricated.status, "not-found");
  assert.match(fabricated.reason, /possible fabricated quote/);
});

test("gold seed: wrong-authority quote does not verify against another source", () => {
  const r = verify(
    "the prosecution shall disclose all items and information that relate to the subject matter",
    OPINION,
  );
  assert.equal(r.status, "not-found");
});

test("pin fixtures: wrong page and unpaginated source are honest", () => {
  const wrong = verify(
    "By custodial interrogation, we mean questioning initiated by law enforcement officers",
    OPINION,
    "441",
  );
  assert.equal(wrong.status, "exact");
  assert.equal(wrong.pinStatus, "pin-not-on-cited-page");

  const unpaginated = verify(
    "the prosecution may not use statements stemming from custodial interrogation",
    OPINION.replace(/\[\d+\]/g, ""),
    "441",
  );
  assert.equal(unpaginated.pinStatus, "pin-unverifiable-no-pagination");
});

test("statute subdivision present and absent", () => {
  const present = verifyQuoteAgainstSource({
    cite: "CPL 245.20(4)",
    quote: "the prosecution shall disclose all items and information",
    sourceText: STATUTE,
    sourceUrl: "https://www.nysenate.gov/legislation/laws/CPL/245.20",
  });
  assert.equal(present.status, "exact");
  assert.equal(present.pinStatus, "subdivision-present");

  const absent = verifyQuoteAgainstSource({
    cite: "CPL 245.20(9)",
    quote: "the prosecution shall disclose all items and information",
    sourceText: STATUTE,
    sourceUrl: "https://www.nysenate.gov/legislation/laws/CPL/245.20",
  });
  assert.equal(absent.pinStatus, "subdivision-absent");
});

test("adverse fixtures: treatment terms signal, clean and negated text do not", () => {
  const signals = scanAdverseSignals([
    {
      title: "Later case",
      url: "https://www.courtlistener.com/opinion/2/later/",
      text: "We decline to follow the earlier rule; it was distinguished and later overruled.",
    },
    {
      title: "Clean case",
      url: "https://www.courtlistener.com/opinion/3/clean/",
      text: "The earlier case was not overruled and remains cited for its reasoning.",
    },
  ]);
  assert.ok(signals.some((s) => s.term === "declined to follow"));
  assert.ok(signals.some((s) => s.term === "distinguished"));
  assert.ok(signals.some((s) => s.term === "overruled"));
  assert.ok(signals.every((s) => s.label.includes("not Shepard's/KeyCite")));
  assert.equal(
    scanAdverseSignals([{ title: "Clean", url: "https://example.com", text: "We apply the rule." }]).length,
    0,
  );
});

test("not-configured path is cannot-verify, never a pass", () => {
  const r = cannotVerifyQuote({
    cite: "999 AD3d 999",
    quote: "a quoted rule that cannot be checked yet",
    sourceUrl: "https://www.courtlistener.com/?q=999+AD3d+999",
    reason: "CourtListener token not configured.",
  });
  assert.equal(r.status, "cannot-verify");
  assert.equal(r.matchedPassage, null);
});

test("quote extraction attaches nearby quote and block quote to citation", () => {
  const text =
    'The court held “the prosecution may not use statements stemming from custodial interrogation” (384 U.S. 436, at 441).';
  const citeIndex = text.indexOf("384 U.S. 436");
  const claims = extractQuoteClaims(text, citeIndex, "384 U.S. 436".length);
  assert.equal(claims[0]?.relation, "before-citation");
  assert.match(claims[0]?.quote ?? "", /prosecution may not use/);

  const block =
    "    The prosecution shall disclose all items and information that relate\n    to the subject matter of the case.\nCPL 245.20(4).";
  const blockClaims = extractQuoteClaims(block, block.indexOf("CPL"), "CPL 245.20(4)".length);
  assert.equal(blockClaims[0]?.relation, "block-quote");
});
