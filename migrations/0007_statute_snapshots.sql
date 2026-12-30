-- Versioned NY statute snapshots (parity milestone: statute history).
--
-- Shared/global corpus of OFFICIAL public law text only. Rows enter ONLY
-- from the server fetch path in src/lib/courtlistener.ts after a successful
-- NY Senate Open Legislation response is parsed — there is no client write
-- endpoint, so no account (or anonymous visitor) can inject arbitrary text
-- into the corpus. Dedup is by (law_id, section, content_hash): re-fetching
-- unchanged text updates last_seen_at instead of duplicating the row, and a
-- changed text (amendment) lands as a new version row beside the old one.
--
-- active_date is the NY Senate metadata date the returned version was
-- current through; it is NOT labeled an effective date anywhere in the UI.
-- fetched_at is when NextLaw607 retrieved it. The official source remains
-- nysenate.gov (source_url); snapshots are a research convenience, not the
-- official publication. No Lexis/Westlaw content, headnotes, or annotations.

create table if not exists statute_snapshots (
  id text primary key,
  law_id text not null check (law_id in ('PEN', 'CPL', 'CVP')),
  section text not null,
  title text not null default '',
  active_date text,
  text text not null,
  content_hash text not null,
  source_url text not null,
  fetched_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (law_id, section, content_hash)
);
create index if not exists statute_snapshots_history_idx
  on statute_snapshots (law_id, section, active_date desc nulls last, fetched_at desc);
create index if not exists statute_snapshots_fetched_idx
  on statute_snapshots (fetched_at desc);
