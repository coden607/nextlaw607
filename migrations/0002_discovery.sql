-- Discovery upload + ingest (PR1 of the NextLaw607 discovery feature).
--
-- Privacy model (see src/routes/discovery.tsx for the user-facing copy):
--   * Original file bytes are NEVER stored after ingest. Chunked-upload bytes
--     live briefly in discovery_upload_chunks and are deleted on successful
--     finalize; abandoned uploads are purged after 24h (best-effort cleanup
--     in listDiscoverySets).
--   * What persists: extracted text / transcripts + per-segment locators in
--     discovery_file_texts, plus file metadata. All rows are scoped by
--     user_id; every server function enforces ownership via authMiddleware.
--   * Delete-everything = delete the discovery_sets row; files, texts and
--     chunks cascade.
-- Applied by both appliers (scripts/migrate.mjs on deploy, src/lib/db.ts
-- PGLite fallback at startup) — keyed by basename, run once.

create table if not exists discovery_sets (
  id text primary key,
  user_id text not null,
  matter_id text,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists discovery_sets_user_idx
  on discovery_sets (user_id, created_at desc);

create table if not exists discovery_files (
  id text primary key,
  set_id text not null references discovery_sets (id) on delete cascade,
  user_id text not null,
  name text not null,
  mime_type text not null default '',
  kind text not null check (kind in ('document', 'audio', 'video')),
  size_bytes bigint not null default 0,
  status text not null default 'uploading' check (status in (
    'uploading', 'processing', 'ready', 'failed', 'transcription_unavailable'
  )),
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists discovery_files_set_idx
  on discovery_files (set_id, created_at);

-- Transient staging for the chunked upload. Rows are deleted by
-- finalizeDiscoveryFile on success; never read back as file bytes after ingest.
create table if not exists discovery_upload_chunks (
  file_id text not null references discovery_files (id) on delete cascade,
  idx integer not null,
  chunk_base64 text not null,
  created_at timestamptz not null default now(),
  primary key (file_id, idx)
);

create table if not exists discovery_file_texts (
  file_id text primary key references discovery_files (id) on delete cascade,
  user_id text not null,
  content text not null default '',
  segments jsonb not null default '[]'::jsonb,
  -- segments: [{ start: number|null (seconds into audio/video),
  --              end: number|null, page: number|null (PDF page),
  --              text: string }]
  source text not null default 'extracted' check (source in ('extracted', 'transcribed')),
  created_at timestamptz not null default now()
);
create index if not exists discovery_file_texts_user_idx
  on discovery_file_texts (user_id);
