-- Statute corpus index (parity milestone: full PEN/CPL/CVP ingestion).
--
-- One row per SECTION in the official NY Senate table of contents, written
-- ONLY by the server fetch path after a successful NY Senate response
-- (fetchNyLawTree in src/lib/courtlistener.ts) — no client write endpoint.
-- This is the denominator for honest corpus-coverage %: coverage is
-- distinct snapshotted sections / non-repealed TOC sections, never a guess.
-- Rows are upserted, never deleted on a TOC refresh (an as-of-date or
-- partial tree must not erase known sections); repealed sections stay
-- flagged and are excluded from coverage and ingestion.
-- last_attempt_at/last_error record bounded batch-ingest attempts so a
-- failing section is deprioritized instead of blocking the queue forever.
-- Official public law metadata only; no Lexis/Westlaw content.

create table if not exists statute_corpus_sections (
  law_id text not null check (law_id in ('PEN', 'CPL', 'CVP')),
  section text not null,
  title text not null default '',
  repealed boolean not null default false,
  toc_order int not null default 0,
  toc_active_date text,
  toc_seen_at timestamptz not null default now(),
  last_attempt_at timestamptz,
  last_ingested_at timestamptz,
  last_error text,
  primary key (law_id, section)
);
create index if not exists statute_corpus_order_idx
  on statute_corpus_sections (law_id, repealed, toc_order);
