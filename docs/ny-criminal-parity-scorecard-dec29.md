# NY criminal parity scorecard — Dec 29, 2026 (honest)

Overall: ~37% of LexisNexis/Westlaw for NY criminal workflow after PRs
#82-#110 plus the Dec 30 evening CPL grand jury/indictment and PEN sex/fraud/corruption/contempt and CPL accusatory-instrument/felony-complaint/waiver/bail and Dec 31 CPL orders-of-protection/competency/youthful-offender and CPL jury-selection/mistrial and CPL sentencing-procedure and CPL Article 690 search-warrant and PEN culpability/defenses and CPL Article 700 eavesdropping/video-surveillance and complete CPL Article 450 appeals + 460.10 and PEN defenses/CPL sentencing remainder and CPL Article 470 appeals-determination and complete CPL Article 220 plea + local-court plea/trial and complete CPL Article 705 pen register/trap-and-trace + suppression remainder and CPL Article 160 fingerprinting/sealing + 715/720/730 remainder and CPL trial/verdict and CPL Article 330 post-verdict + PEN Article 240 disorderly/harassment/loitering and PEN Article 260 children/disabled/vulnerable-elderly and complete PEN Article 235 obscenity/indecent-material-to-minors + PEN 245.11 and complete PEN Article 245 remainder + PEN 250.00-250.20 eavesdropping bank-expansion slices (328 statutes; pre-existing CPL 450.10/470.05 entries corrected Dec 31 -- their titles described the wrong sections, 470.05 is preservation) (statute batch ingestion + Postgres FTS, full citing-context
treatment, slip-opinion freshness feed with CourtListener fallback
live-verified Dec 30; signed-in corpus/treatment verification still
pending, so overall held),
~10% general. Dec 30, 2026 ~03:10 EST live verification on
https://nextlaw607.vercel.app (production deployment of f6c5161/PR #92
succeeded 02:22 EST, ending the #87-#92 deployment lag): CourtListener
search returned real hits signed-out ("CPL 245.20 discovery", 153 hits,
People v Bay leading) and the NY Senate explorer returned official
CPL 245.20 text, saved as the first versioned snapshot (30,494 chars,
hash-deduped) — both API keys are live-valid in Vercel. Signed-in server
matters persistence/isolation is still NOT live-verified (disposable
account creation needs a password set by Steve; detached run cannot),
so Saved matters/trails stays held at 40%. PR #81 opinion-filters/reader slice was live-verified
Dec 29, 2026 (https://nextlaw607.vercel.app/research HTTP 200 with court
presets, date/sort filters, department parsing from metadata only,
full-text reader with find-in-opinion, citing-cases link labeled
treatment-unchecked — not Shepard's/KeyCite): Opinions 35% -> 38%,
Search/ranking 20% -> 24%, overall ~33% -> ~34% NY criminal.
Brief Check quote/pin verification slice (PR #82, merge ffec845) was
live-verified Dec 29, 2026 (https://nextlaw607.vercel.app/brief-check
and https://nextlaw607.vercel.app/research HTTP 200; production
brief-check asset contains Verify quotes / Quote Verification /
treatment-unchecked adverse-signal UI): Brief/motion scan 52% -> ~58%,
Provenance/pin cites 42% -> ~48%, Evals/tests 28% -> 30%,
overall ~34% -> ~35% NY criminal. Live search/full text still need COURTLISTENER_API_TOKEN in
Vercel env; without it the API returns 401 and the UI says
not-configured (public-page reader fallback may still work). Hourly slice Dec 29 evening: NY statute explorer
(PEN/CPL/CVP table of contents, in-law full-text search, as-of-date
versions, active-date/parent metadata) wired to the server-only
NYSENATE_API_KEY. The old hard-coded key=DEMO always returned HTTP 401
(verified live), so statute text was never actually fetching. Live text
turns on only once Steve sets the free key in Vercel env — until then the
UI says not-configured and only the verified bank + official links work,
so the score moves only ~32% -> ~33% NY criminal. Not parity. Clean-room
public sources only; no Lexis/Westlaw content.

| Category | Before | After | Evidence / gap |
|---|---:|---:|---|
| Statutes Penal/CPL/CPLR | 15% | 50% | 328-statute bank (CPL 245.50 added Dec 30; 12 core CPL motion sections added Dec 30 evening -- 30.20, 170.30, 170.40, 210.20, 210.35, 245.10, 245.80, 255.20, 440.10, 440.20, 710.30, 710.60; 12 PEN sentencing sections added Dec 30 evening -- 60.05, 65.00, 65.05, 70.00, 70.02, 70.06, 70.08, 70.10, 70.15, 70.20, 70.25, 70.30; 12 CPL evidence/trial sections added Dec 30 evening -- 60.20, 60.22, 60.35, 60.40, 60.45, 60.50, 290.10, 300.10, 300.50, 310.30, 320.10, 330.30; 12 PEN specific-offense sections added Dec 30 evening -- 120.00, 120.05, 125.25, 140.20, 140.25, 155.25, 155.30, 160.10, 160.15, 220.03, 220.16, 265.03; 12 CPL grand jury/indictment sections added Dec 30 evening -- 190.25, 190.30, 190.40, 190.45, 190.50, 190.60, 190.65, 190.75, 200.20, 200.30, 200.50, 200.70; 12 PEN sex/fraud/corruption/contempt sections added Dec 30 evening -- 130.35, 130.52, 130.65, 190.65, 190.80, 195.00, 200.00, 200.10, 205.30, 215.40, 215.50, 215.51; 12 CPL accusatory-instrument/felony-complaint/waiver/bail sections added Dec 30 late evening -- 100.15, 100.40, 170.55, 180.10, 180.60, 180.70, 180.80, 195.10, 195.20, 510.10, 510.30, 520.10; 12 CPL orders-of-protection/competency/youthful-offender sections added Dec 31 -- 530.11, 530.12, 530.13, 530.14, 730.10, 730.20, 730.30, 730.40, 730.50, 730.60, 720.10, 720.20; 12 CPL jury-selection/mistrial sections added Dec 31 -- 270.05, 270.10, 270.15, 270.20, 270.25, 270.30, 270.35, 270.40, 270.45, 270.50, 270.55, 280.10; 12 CPL sentencing-procedure sections added Dec 31 -- 380.20, 380.30, 380.40, 380.50, 390.20, 390.30, 390.40, 390.50, 400.10, 400.15, 400.20, 400.21; all 13 CPL Article 690 search-warrant sections added Dec 31 -- 690.05, 690.10, 690.15, 690.20, 690.25, 690.30, 690.35, 690.36, 690.40, 690.45, 690.50, 690.55, 690.60; 12 PEN culpability/defenses sections added Dec 31 -- 15.20, 15.25, 20.00, 30.00, 35.00, 35.10, 35.15, 35.20, 35.30, 40.00, 40.05, 40.15; 14 CPL Article 700 eavesdropping/video-surveillance sections added Dec 31 -- 700.05, 700.10, 700.15, 700.20, 700.21, 700.25, 700.30, 700.35, 700.40, 700.50, 700.55, 700.60, 700.65, 700.70 (700.45 does not exist on official NY Senate site, 700.21 substituted); complete CPL Article 450 appeals + 460.10 added Dec 31 -- 450.15, 450.20, 450.30, 450.40, 450.50, 450.55, 450.60, 450.70, 450.80, 450.90, 460.10, with pre-existing 450.10/470.05 titles/blackletter corrected against official text; PEN defenses/CPL sentencing remainder added Dec 31 -- PEN 25.00, 35.05, 35.25, 35.27, 40.10 and CPL 380.10, 380.60, 380.70, 380.80, 380.90, 390.10, 710.10 (CPL 380.70 determinate wording effective September 1, 2027 noted); complete CPL Article 470 determination of appeals + 460.20/460.30 added Dec 31 -- 470.15, 470.20, 470.25, 470.30, 470.35, 470.40, 470.45, 470.50, 470.55, 470.60, 460.20, 460.30; complete CPL Article 220 plea + local-court plea/trial added Dec 31 -- 220.10, 220.15, 220.20, 220.30, 220.35, 220.40, 220.50, 220.51, 220.60, 340.20, 340.30, 340.40 (220.10(5)(i) interest-of-justice below-floor override and (5)(j) predicate-sentencing paragraph present in current official text, effective dates not shown on official pages and not banked); complete CPL Article 705 pen register/trap-and-trace + suppression remainder added Dec 31 -- 705.00, 705.05, 705.10, 705.15, 705.20, 705.25, 705.30, 705.35, 710.50, 710.70, 460.15, 715.10 (705.40 does not exist on official NY Senate site, 715.10 substituted; 705.25 cross-reference to CPL 705.10 subdivision one noted, finding stated in subdivision two); CPL Article 160 fingerprinting/sealing + 715/720/730 remainder added Dec 31 -- 160.10, 160.20, 160.30, 160.50, 160.55, 160.58, 160.59, 160.60, 715.20, 720.30, 720.35, 730.70 (730.80 and 160.65 do not exist on official NY Senate site); CPL trial/verdict added Dec 31 -- 260.10, 260.20, 260.30, 300.30, 300.40, 310.10, 310.20, 310.40, 310.50, 310.60, 310.70, 310.80 (260.40, 290.30 and 300.20 do not exist on official NY Senate site); CPL Article 330 post-verdict remainder + PEN Article 240 added Dec 31 -- CPL 330.10, 330.20, 330.40, 330.50 and PEN 240.20, 240.25, 240.26, 240.30, 240.31, 240.32, 240.35, 240.36 (PEN 240.30(2) electronic-contact expansion effective November 1, 2027 noted; PEN 240.35 official text lists only subdivisions 2, 5, 6); PEN Article 260 added Dec 31 -- 260.00, 260.05, 260.06, 260.10, 260.11, 260.15, 260.20, 260.21, 260.24, 260.25, 260.32, 260.34 (260.22, both sections numbered 260.31, and 260.35 deferred; caregiver/vulnerable-elderly definitions in 260.31 referenced but not yet banked); complete PEN Article 235 + PEN 245.11 added Dec 31 -- 235.00, 235.05, 235.06, 235.07, 235.10, 235.15, 235.20, 235.21, 235.22, 235.23, 235.24, 245.11 (Article 235 has only those 11 sections on the official NY Senate TOC); complete PEN Article 245 remainder + PEN eavesdropping added Dec 31 -- 245.00, 245.01, 245.02, 245.03, 245.05, 245.10, 245.15 (with 245.11 the whole Article 245 on the official NY Senate TOC) and 250.00, 250.05, 250.10, 250.15, 250.20 -- titles and operative rules verified against official NY Senate text for each section, blackletter is paraphrase with official link, retrieval gold-encoded) + PEN/CPL/CVP TOC/search/as-of-date explorer via NY Senate API; versioned snapshot store shipped in code (server-fetch-only writes of official text, SHA-256 hash dedup, history, line diff) with PGLite tests; live-verified Dec 30: official CPL 245.20 text fetched in production and saved as first snapshot (30,494 chars); corpus fills only as sections are fetched; bounded batch ingestion shipped in code Dec 30 (official TOC stored as coverage denominator, signed-in batches of 10 missing-then-oldest sections, failure deprioritization, honest coverage % — null until TOC stored, PGLite tests), pending signed-in live batch in production; no background job, corpus still near-empty until batches run; Postgres FTS over snapshots shipped in code Dec 30 (migration 0011: english stemming + quoted phrase/-exclusion via websearch_to_tsquery, unstemmed prefix union for partial words, title/section weighted over body, ts_rank_cd ranking, ts_headline snippets, GIN indexes, PGLite tests) — not BM25, pending live corpus search after deploy |
| Opinions / CourtListener | 35% | 40% | CL search + court presets/date/sort filters, dept parsing from metadata only (null = not in metadata), full-text reader + find-in-opinion, citing-cases link treatment-unchecked; live search verified Dec 30 in production (153 hits for CPL 245.20 discovery) — token live-valid |
| Controlling department | 55% | 55% | 62-county mapping; thin home-dept authority depth |
| Citation extraction/treatment | 30% | 44% | NY/US/federal/slip/statute + pin + Id./supra; persisted CourtListener citing graph (server-fetch-only writes, deduped edges, snippet-heuristic signal/confidence, department from metadata, freshness via last-checked; empty = not checked, not good law); depth-2 expansion shipped in code (stored edges citing the citing cases, cycle/back-edge excluded, parents-checked ratio, honest not-checked-itself label, PGLite tests) — corpus starts empty and fills only as treatment checks run after deploy; full citing-context classification shipped in code Dec 30 (weak snippet signals upgraded by reading full citing opinion text from CourtListener opinions API, mention windows around citation/short-name needles with reporter-punctuation variants, strongest signal wins, excerpt shown, max 5 full-text reads per check, failures keep snippet; PGLite-free unit tests) pending signed-in live treatment check; still no licensed citator corpus, not Shepard's/KeyCite; Dec 30 extraction expansion: parallel regional cites (NE3d/NYS3d etc., volume never mistaken for pin — was a real bug), WL/LEXIS forms (kind other, court not guessed), VTL/Executive/Correction/Family Court Act and other NY laws, U.S. Code with title number, NYCRR, Fed. R. Crim./Civ. P., NY/US constitutions, bracket subdivisions, (U)/(A) suffixes, star pins, supra-note short form; non-CPL/PEN/CPLR statute sections can no longer false-match the verified bank |
| Brief/motion scan | 40% | 61% | File upload PDF/DOCX/TXT, motion type, sections, graph, table of authorities + report export (#79); quote exact/altered/near/not-found + fabricated-quote flagging + adverse signals (#82); document deep review defined terms/obligations/money-dates/red-flag signals (#87); dotted Bluebook-style NY reporters (40 N.Y.2d 210, 220 A.D.3d 456, 78 Misc.3d 789) + F.4th + supra pin + statute subdivisions now extract — previously dotted cites extracted nothing (found by eval expansion Dec 30, pending live click-through) |
| Discovery discrepancies | 50% | 52% | Quoted conflicts/timeline; heuristic pairing, no OCR; Dec 30 discrepancy fixtures: abbreviated-month/day-month/2-digit-year dates, military + p.m. times, spelled-out counts, unit aliases (lbs/pounds), $ amounts, cross-unit equivalence (28g ~= 1oz no false conflict, 28g vs 2oz flagged), shared-date no longer falsely flagged, impossible dates/times rejected — gold-encoded, pending live click-through |
| Brady/Giglio/CPL245/30.30 | 35% | 45% | Signal checks + 245 checklist + 30.30 day chart; human classification required |
| Arguments | 40% | 40% | Defense/prosecution/bench templates from quoted sources |
| Search/ranking | 20% | 28% | Verified-bank concept ranking fixed Dec 30: field/IDF-weighted token match, stopwords dropped, light stemming, phrase bonus, term coverage, exact-section lead, practice notes indexed -- "certificate of compliance"/"statement of readiness" now rank CPL 245.50 first (previously unrelated DOM/FCT sections tied on "of"), gold-encoded; CL relevance/newest/oldest/most-cited with court + filed-date filters; Boolean connectors over the bank shipped in code Dec 30 (uppercase AND/OR/NOT, quoted exact phrase, -term exclusion, +term, parentheses, juxtaposition=AND inside Boolean queries, malformed/positive-less syntax falls back to plain concept ranking, exact-section lead never re-adds an excluded section; NOT/-term were previously ignored and ranked the excluded section first) with law/court facet counts over all matches, wired into the Research verified-bank panel (previously unranked substring, first 5); pending live click-through; still no BM25 over bank, bank is only 328 statutes |
| Provenance/pin cites | 35% | 48% | Source URLs + pin extraction; pin page-marker/subdivision checks and honest pin-unverifiable (#82, live-verified Dec 29); statute snapshots now store hash + active-date metadata, but corpus is empty until post-deploy fetches, so no score move yet |
| Saved matters/trails | 25% | 40% | Local matters, server discovery sets on durable Neon Postgres, device-local research trails (#79); public email/password accounts (#84-#86); server matters/research trails/saved authorities implemented (user-scoped tables, ownership isolation, explicit local-to-account move, metadata-only trails, JSON export, account-deletion cascade, PGLite integration tests); score held at 40% until signed-in live create/reload/second-account check passes after deploy |
| Alerts/dockets | 5% | 16% | Saved searches with in-app new-opinion alerts shipped in code (per-account, baseline first check, cluster-id diff, check-on-tap against CourtListener newest-first, failed fetch records nothing, PGLite ownership/cap tests); official slip-opinion freshness feed shipped Dec 30 (Law Reporting Bureau current-month AD index per department, server fetch of fixed allowlisted nycourts.gov URLs only, 15-min cache, criminal-signal caption/docket heuristic labeled as heuristic, latest-decided freshness, uncorrected/subject-to-revision + current-month-only labels, parser tests); live verification Dec 30 found nycourts.gov returns HTTP 403 to the production server fetch for every department, so a labeled CourtListener newest-first fallback (lags slip opinions, all departments, official link kept) was added and live-verified Dec 30 (latest decided 2026-12-29, criminal-signal 3 of 20, matching official index); no background job/email/push, dockets still blocked (no lawful feed) |
| Export | 20% | 38% | Markdown/JSON + text table of authorities/report (#79); DOCX report export with table of authorities (dependency-free stored-ZIP writer, XML-escaped, CRC-tested); PDF report export (dependency-free PDF 1.4 writer, Helvetica/Helvetica-Bold, wrapped/paginated, xref-offset tested, WinAnsi-safe mapping); DOCX/PDF pending live click-through |
| Evals/tests | 25% | 46% | Unit tests + deterministic offline NY criminal eval gold sets 499/499 (citation 205/205 — reporter-matrix permutations across 33 dotted/undotted NY/regional/federal forms with pin/no-pin/short variants, hand-labeled written-law/slip/parallel/short cases, 10 false-positive negatives; matrix permutations are not 205 distinct real cases, statute 18/18, Brief Check 13/13, CPL tools 11/11, ranking/department 26/26, retrieval queries 216/216 (incl. 8 Boolean-connector cases and 8 top hits each for the CPL-motion, PEN-sentencing, CPL-trial, PEN-offense, CPL-grand-jury, PEN-contempt, CPL-accusatory/bail, CPL-protection/competency, CPL-jury-selection, CPL-sentencing-procedure, CPL search-warrant, PEN culpability/defenses, CPL eavesdropping-warrant, CPL Article 450 appeals, PEN defenses/CPL sentencing remainder, CPL Article 470 appeals-determination, CPL Article 220 plea, and CPL Article 705 pen register/suppression-remainder and CPL Article 160 sealing and CPL trial/verdict and CPL Article 330/PEN Article 240 and PEN Article 260 and complete PEN Article 235/PEN 245.11 and complete PEN Article 245 remainder/PEN 250 eavesdropping bank expansions), discovery discrepancies 10/10); 200-citation labeled set reached Dec 30, still no labeled set from real filed briefs |

## Next milestones (in order)
1. NY Senate full PEN/CPL/CVP ingestion: TOC denominator + bounded signed-in
   batch ingest + Postgres FTS over snapshots shipped in code; next run
   live batches until coverage is material, history/effective dates.
2. CourtListener citing graph persisted + depth-2 expansion + full
   citing-context treatment shipped in code; next: signed-in live
   verification, then slip-opinion freshness feed.
3. Expand Brief Check quote/pin gold fixtures and pagination coverage
   (#82 shipped exact/altered/near/not-found, fabricated-quote flagging,
   honest pin-unverifiable, treatment-unchecked adverse signals).
4. Server matters/research trails/saved authorities; DOCX + PDF export shipped.
5. Eval gold sets expanded 37 -> 119 labeled cases Dec 30 (incl. 16
   retrieval top-hit queries, bank concept-ranking fix, 10 discovery
   discrepancy fixtures with false-conflict guards); 200 labeled citations reached Dec 30 (205, matrix + hand + negatives);
   next: labeled set from real filed briefs, publish recall/precision.
6. Saved-search in-app alerts + official slip-opinion freshness feed
   shipped in code; next: live-verify each department index, then
   email/push delivery if a lawful sender is configured. Dockets remain
   blocked: NY eCourts no public API, PACER fee-based.

## Blockers / verification still needed
- CourtListener and NY Senate keys are live-valid in Vercel production
  (verified Dec 30, 2026 ~03:10 EST: real search hits + official statute
  text + snapshot saved). Keys belong in Vercel env only, never chat.
- Production deployed f6c5161 (PR #92) Dec 30, 2026 02:22 EST, so
  #89-#92 are live. Remaining verification: signed-in create/reload/
  second-account isolation for server matters (#89), a signed-in
  treatment check to seed the citing graph (#92), and a signed-in
  saved-search baseline/new check — all need an account password set
  by Steve (or his go-ahead for a disposable test account), so those
  category scores stay held until then.
- Editorial/legal review for authority depth; licensed citator/headnotes/
  annotations cannot be reproduced clean-room.

Production auth/storage/domain note (Dec 29 night, corrected): Better Auth
email/password + /login shipped (#84), public-signup safeguards and
unauthenticated-LLM-spend closure (#85), shipped auth flag on (#86), and
trusted origins for canonical + tau (#87). Free Neon Postgres is connected
to the real Vercel project `nextlaw607` (`DATABASE_URL` present by name,
Production+Preview); the canonical domain
https://nextlaw607.vercel.app was moved off the env-less duplicate project
`nextlaw607-ztrn` onto that real project, and
https://nextlaw607-tau.vercel.app remains a Production alias of the same
project. https://nextlaw.vercel.app is a third party's site, not Steve's.
Live disposable sign-up + session read succeeded Dec 29 night on
https://nextlaw607.vercel.app; account self-deletion is enabled in this
slice so disposable/public accounts can be removed with their password.
Discovery storage is durable Postgres scoped per signed-in account, not
the old ephemeral shared dev-user PGLite.
