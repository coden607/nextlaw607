-- Saved searches + in-app new-opinion alerts (parity milestone: alerts).
--
-- Honest scope: a saved search is re-run against CourtListener only when
-- the signed-in owner taps "Check now" in the app. There is NO background
-- job, email, or push delivery, and no docket feed (NY eCourts has no
-- public API; PACER is fee-based). "New" means a CourtListener cluster id
-- that was not in the seen set from earlier checks of this saved search;
-- the first check only establishes the baseline. CourtListener coverage
-- lags slip opinions, so "no new hits" is never proof nothing was decided.
--
-- Privacy: rows are scoped by user_id (Better Auth user id, TEXT, no FK —
-- same pattern as matters); every server function enforces ownership
-- server-side. Account self-deletion cascades via deleteAllUserData.

create table if not exists saved_searches (
  id text primary key,
  user_id text not null,
  label text not null,
  query text not null,
  preset_id text not null default 'ny-criminal',
  seen_cluster_ids jsonb not null default '[]'::jsonb,
  last_new jsonb not null default '[]'::jsonb,
  last_new_count integer not null default 0,
  check_count integer not null default 0,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists saved_searches_user_idx
  on saved_searches (user_id, updated_at desc);
