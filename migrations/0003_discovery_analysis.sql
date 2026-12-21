-- Discovery/minutes analysis (PR2, stacked on 0002/PR #68).
-- doc_class: minutes (hearing/trial) and grand_jury_minutes are first-class
-- ingest alongside discovery. Findings cascade-delete with their set, same
-- privacy model as 0002: originals never kept, deletion removes everything.

alter table discovery_files
  add column if not exists doc_class text not null default 'discovery'
  check (doc_class in ('discovery', 'minutes', 'grand_jury_minutes'));

create table if not exists discovery_analyses (
  id text primary key,
  set_id text not null references discovery_sets (id) on delete cascade,
  user_id text not null,
  jurisdiction text not null default 'NY',
  model_status text not null default 'no_key',
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists discovery_analyses_set_idx
  on discovery_analyses (set_id, created_at desc);
