-- Cross-document discovery audit (PR2).
-- Analysis records and extracted claims are private to the owning user.
-- Source excerpts are persisted only as short quotations that were checked
-- against the original extracted text before insertion.
create table if not exists discovery_analyses (
  id text primary key,
  set_id text not null references discovery_sets (id) on delete cascade,
  user_id text not null,
  status text not null default 'processing'
    check (status in ('processing', 'complete', 'partial', 'failed')),
  report jsonb,
  processed_chunks integer not null default 0,
  ai_chunks integer not null default 0,
  ai_consent boolean not null default false,
  ai_enabled boolean not null default true,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists discovery_analyses_owner_idx
  on discovery_analyses (user_id, set_id, created_at desc);

create table if not exists discovery_analysis_chunks (
  analysis_id text not null references discovery_analyses (id) on delete cascade,
  file_id text not null references discovery_files (id) on delete cascade,
  chunk_index integer not null,
  ai_available boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (analysis_id, file_id, chunk_index)
);

create table if not exists discovery_claims (
  id text primary key,
  analysis_id text not null references discovery_analyses (id) on delete cascade,
  set_id text not null references discovery_sets (id) on delete cascade,
  user_id text not null,
  file_id text not null references discovery_files (id) on delete cascade,
  chunk_index integer not null,
  claim_index integer not null,
  event text not null,
  subject text not null,
  attribute text not null,
  value text not null,
  quote text not null,
  locator text not null,
  confidence text not null check (confidence in ('high', 'medium', 'low')),
  created_at timestamptz not null default now(),
  unique (analysis_id, file_id, chunk_index, claim_index)
);
create index if not exists discovery_claims_analysis_idx
  on discovery_claims (analysis_id, user_id, file_id);
