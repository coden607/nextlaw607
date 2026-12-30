# NY criminal parity scorecard — Dec 29, 2026 (honest)

Overall before this slice: ~28% of LexisNexis/Westlaw for NY criminal workflow,
~10% general. After motion-upload fix + citation parser v2 + CPL tools: ~31% NY
criminal. Not parity. Clean-room public sources only; no Lexis/Westlaw content.

| Category | Before | After | Evidence / gap |
|---|---:|---:|---|
| Statutes Penal/CPL/CPLR | 15% | 15% | 37-statute bank, official links; no full-text corpus/TOC/history |
| Opinions / CourtListener | 35% | 35% | CL search/snippets; token, full text, dept parsing still needed |
| Controlling department | 55% | 55% | 62-county mapping; thin home-dept authority depth |
| Citation extraction/treatment | 30% | 38% | NY/US/federal/slip/statute + pin + Id./supra; still no citator corpus |
| Brief/motion scan | 40% | 50% | File upload PDF/DOCX/TXT, motion type, sections, graph; no quote/pin verification yet |
| Discovery discrepancies | 50% | 50% | Quoted conflicts/timeline; heuristic pairing, no OCR |
| Brady/Giglio/CPL245/30.30 | 35% | 45% | Signal checks + 245 checklist + 30.30 day chart; human classification required |
| Arguments | 40% | 40% | Defense/prosecution/bench templates from quoted sources |
| Search/ranking | 20% | 20% | Bank substring + CL relevance; no Boolean/facets/BM25 |
| Provenance/pin cites | 35% | 42% | Source URLs + pin extraction; no pin validation/snapshots |
| Saved matters/trails | 25% | 25% | Local matters, server discovery sets; no research trail |
| Alerts/dockets | 5% | 5% | Draft scaffold only, no lawful feed |
| Export | 20% | 24% | Markdown/JSON exports; no DOCX/PDF table of authorities |
| Evals/tests | 25% | 28% | Unit tests incl. new tools; no retrieval/citation gold set |

## Next milestones (in order)
1. NY Senate Open Legislation full PEN/CPL/CVP ingestion with Steve's API key,
   versioned snapshots, TOC, FTS/BM25, history/effective dates.
2. CourtListener token in Vercel; full opinion text, department parsing,
   court/date filters, persisted citing graph, treatment over full context.
3. Brief Check quote + pin verification against fetched opinion text;
   adverse-authority search per citation.
4. Server matters/research trails/saved authorities; DOCX/PDF export with
   table of authorities.
5. Eval gold sets: 100 research queries, 200 labeled citations, discrepancy
   fixtures; publish recall/precision before claiming gains.
6. Slip-opinion freshness feed (nycourts.gov) + saved-search alerts.
   Dockets remain blocked: NY eCourts no public API, PACER fee-based.

## Blockers Steve must clear
- CourtListener API token, NY Senate Open Legislation key, FreeLLMAPI key/host
  pasted into Vercel env (never chat).
- DATABASE_URL for durable production storage; embedded PGLite is ephemeral.
- Editorial/legal review for authority depth; licensed citator/headnotes/
  annotations cannot be reproduced clean-room.

Production auth/storage note (Dec 29 retest): Vercel runtime did not inherit
the build-time `VITE_AUTH_ENABLED=false`, so server functions demanded a
Better Auth session whose tables were never migrated. Fix in this branch:
server auth defaults to the shipped client flag (explicit
`VITE_AUTH_ENABLED=true` + GROK_AUTH_*/BETTER_AUTH_*/DATABASE_URL required to
enable; enabling auth later must also copy `migrations/auth/0001_auth.sql`
into `migrations/`). Until durable DATABASE_URL + real auth are
configured, Discovery storage is embedded PGLite, ephemeral, shared dev-user —
labeled as such in the UI, not a private vault.
