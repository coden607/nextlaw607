-- Server matters + research trails + saved authorities (parity milestone 4).
--
-- Privacy model:
--   * Every row is scoped by user_id (Better Auth user id, TEXT — the preview
--     dev user is the string 'dev-user', so no FK to "user"); every server
--     function enforces ownership server-side, never trusting a client id.
--   * Research trails store scan METADATA only (label, summary counts,
--     sections, citations) — never motion/brief text. The validator rejects
--     any text field outright.
--   * Account self-deletion cascades these tables via the Better Auth
--     deleteUser beforeDelete hook in src/lib/auth/server.ts.
--   * Local (browser) matters are never uploaded silently; the /matters UI
--     moves them only on an explicit user tap.

create table if not exists matters (
  id text primary key,
  user_id text not null,
  caption text not null,
  practice text not null default 'criminal',
  county text not null default '',
  status text not null default 'intake',
  facts text not null default '',
  objectives text not null default '',
  parties jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists matters_user_idx
  on matters (user_id, updated_at desc);

create table if not exists research_trails (
  id text primary key,
  user_id text not null,
  matter_id text references matters (id) on delete set null,
  label text not null,
  summary jsonb not null default '{}'::jsonb,
  unfinished_count integer not null default 0,
  sections jsonb not null default '[]'::jsonb,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists research_trails_user_idx
  on research_trails (user_id, created_at desc);

create table if not exists saved_authorities (
  id text primary key,
  user_id text not null,
  matter_id text references matters (id) on delete set null,
  cite text not null,
  pin text,
  source_url text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists saved_authorities_user_idx
  on saved_authorities (user_id, created_at desc);
