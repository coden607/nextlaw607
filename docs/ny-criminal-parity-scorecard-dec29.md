# NY criminal parity scorecard — Dec 29, 2026 (honest)

Overall: ~36% of LexisNexis/Westlaw for NY criminal workflow after PRs
#82-#87 + eval gold sets,
~10% general. PR #81 opinion-filters/reader slice was live-verified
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
| Statutes Penal/CPL/CPLR | 15% | 24% | 37-statute bank + PEN/CPL/CVP TOC/search/as-of-date explorer via NY Senate API; versioned snapshot store shipped in code (server-fetch-only writes of official text, SHA-256 hash dedup, history, scored-substring snapshot search — not FTS/BM25, line diff) with PGLite tests; corpus starts empty and fills only as sections are fetched after deploy, live text still needs key-validity check |
| Opinions / CourtListener | 35% | 38% | CL search + court presets/date/sort filters, dept parsing from metadata only (null = not in metadata), full-text reader + find-in-opinion, citing-cases link treatment-unchecked; live text pending COURTLISTENER_API_TOKEN |
| Controlling department | 55% | 55% | 62-county mapping; thin home-dept authority depth |
| Citation extraction/treatment | 30% | 40% | NY/US/federal/slip/statute + pin + Id./supra; persisted CourtListener citing graph (server-fetch-only writes, deduped edges, snippet-heuristic signal/confidence, department from metadata, freshness via last-checked; empty = not checked, not good law) — corpus starts empty and fills only as treatment checks run after deploy; still no licensed citator corpus, not Shepard's/KeyCite |
| Brief/motion scan | 40% | 60% | File upload PDF/DOCX/TXT, motion type, sections, graph, table of authorities + report export (#79); quote exact/altered/near/not-found + fabricated-quote flagging + adverse signals (#82); document deep review defined terms/obligations/money-dates/red-flag signals (#87) |
| Discovery discrepancies | 50% | 50% | Quoted conflicts/timeline; heuristic pairing, no OCR |
| Brady/Giglio/CPL245/30.30 | 35% | 45% | Signal checks + 245 checklist + 30.30 day chart; human classification required |
| Arguments | 40% | 40% | Defense/prosecution/bench templates from quoted sources |
| Search/ranking | 20% | 24% | Bank substring + CL relevance/newest/oldest/most-cited with court + filed-date filters; no Boolean/facets/BM25 |
| Provenance/pin cites | 35% | 48% | Source URLs + pin extraction; pin page-marker/subdivision checks and honest pin-unverifiable (#82, live-verified Dec 29); statute snapshots now store hash + active-date metadata, but corpus is empty until post-deploy fetches, so no score move yet |
| Saved matters/trails | 25% | 40% | Local matters, server discovery sets on durable Neon Postgres, device-local research trails (#79); public email/password accounts (#84-#86); server matters/research trails/saved authorities implemented (user-scoped tables, ownership isolation, explicit local-to-account move, metadata-only trails, JSON export, account-deletion cascade, PGLite integration tests); score held at 40% until signed-in live create/reload/second-account check passes after deploy |
| Alerts/dockets | 5% | 5% | Draft scaffold only, no lawful feed |
| Export | 20% | 28% | Markdown/JSON + text table of authorities/report (#79); no DOCX/PDF yet |
| Evals/tests | 25% | 38% | Unit tests + deterministic offline NY criminal eval gold sets 37/37 (citation 9/9, statute 9/9, Brief Check 8/8, CPL tools 5/5, ranking/department 6/6); still no 100-query/200-citation retrieval gold set |

## Next milestones (in order)
1. NY Senate Open Legislation full PEN/CPL/CVP ingestion with Steve's API key,
   versioned snapshots, TOC, FTS/BM25, history/effective dates.
2. CourtListener citing graph persisted (this slice); next: treatment over
   full citing context (not just search snippets), graph depth-2 expansion.
3. Expand Brief Check quote/pin gold fixtures and pagination coverage
   (#82 shipped exact/altered/near/not-found, fabricated-quote flagging,
   honest pin-unverifiable, treatment-unchecked adverse signals).
4. Server matters/research trails/saved authorities; DOCX/PDF export with
   table of authorities.
5. Expand eval gold sets from 37 seed cases to 100 research queries, 200
   labeled citations, discrepancy fixtures; publish recall/precision
   before claiming gains.
6. Slip-opinion freshness feed (nycourts.gov) + saved-search alerts.
   Dockets remain blocked: NY eCourts no public API, PACER fee-based.

## Blockers / verification still needed
- CourtListener and NY Senate keys are present by env name in Vercel
  (`COURTLISTENER_API_KEY` alias accepted, `NYSENATE_API_KEY`); live
  validity/rate limits still need a signed-in Research/statute check.
  Keys belong in Vercel env only, never chat.
- Deployment lag verified Dec 30, 2026 ~01:10 EST via Vercel API: newest
  READY production deployment of project `nextlaw607` is PR #86
  (f2abd8f); PRs #87-#90 are merged to main but not yet deployed
  (deployment rate limit). Server matters/trails (#89) therefore could
  not be signed-in live-verified this run and stay held at 40%; overall
  stays ~36% NY criminal / ~10% general until a production deploy lands
  and the signed-in create/reload/second-account check passes.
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
