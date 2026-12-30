-- Postgres full-text search over statute snapshots (parity milestone:
-- statute full-text search). Replaces scored-substring matching with a
-- real tsvector + GIN index: english stemming, title/section weighted
-- above body text, ts_rank_cd ranking, ts_headline snippets.
--
-- Honest limits: this is Postgres FTS, not BM25 and not a licensed
-- citator/annotation layer. It searches only stored snapshots (the
-- corpus fills as sections are fetched/ingested), so a miss means
-- "not in the stored corpus", never "not in the law". The generated
-- column recomputes automatically when the upsert in recordSnapshot
-- refreshes title/active_date, so no write path changes.
-- Clean-room public law only; no Lexis/Westlaw content or annotations.

alter table statute_snapshots
  add column if not exists search_tsv tsvector
  generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(section, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(text, '')), 'B')
  ) stored;

create index if not exists statute_snapshots_search_tsv_idx
  on statute_snapshots using gin (search_tsv);

-- Unstemmed twin for prefix matching: english stemming stores
-- "certificate" as lexeme 'certif', so a partial-word prefix query
-- (certificat:*) can never match it. The 'simple' config keeps word
-- forms as written, so prefix queries match partial words while the
-- english column handles stemming/phrases/exclusion ranking.
alter table statute_snapshots
  add column if not exists search_tsv_simple tsvector
  generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(section, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(text, '')), 'B')
  ) stored;

create index if not exists statute_snapshots_search_tsv_simple_idx
  on statute_snapshots using gin (search_tsv_simple);
