-- Discovery import: content-hash dedupe + import source (upload wizard /
-- cloud import / zip expansion, stacked on 0003).
--
-- content_hash is the SHA-256 (hex) of the original file bytes, computed at
-- ingest. The bytes themselves are still never kept (see 0002 privacy
-- model); the hash only lets a re-upload / re-import of identical material
-- into the same set be recognised as a duplicate instead of stored twice.
-- source records where the file came from: a direct upload, a cloud
-- provider import, or an entry expanded out of an uploaded/imported .zip.
-- Applied by both appliers (scripts/migrate.mjs on deploy, src/lib/db.ts
-- PGLite fallback at startup) — keyed by basename, run once.

alter table discovery_files
  add column if not exists content_hash text;

alter table discovery_files
  add column if not exists source text not null default 'upload'
  check (source in ('upload', 'google-drive', 'dropbox', 'onedrive', 'box', 'zip'));

create index if not exists discovery_files_set_hash_idx
  on discovery_files (set_id, content_hash);
