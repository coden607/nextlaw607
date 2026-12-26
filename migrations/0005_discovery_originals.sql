-- Private original-evidence archive metadata and access audit.
alter table discovery_files add column if not exists original_storage_status text not null default 'not_configured' check (original_storage_status in ('stored','not_configured','failed','deleted'));
alter table discovery_files add column if not exists original_storage_key text;
alter table discovery_files add column if not exists original_sha256 text;
alter table discovery_files add column if not exists original_stored_at timestamptz;
create table if not exists discovery_original_audit (id bigserial primary key, file_id text not null references discovery_files(id) on delete cascade, set_id text not null references discovery_sets(id) on delete cascade, user_id text not null, action text not null check (action in ('stored','download_url_issued','deleted','storage_failed')), content_sha256 text, created_at timestamptz not null default now());
create index if not exists discovery_original_audit_user_idx on discovery_original_audit(user_id, created_at desc);
create index if not exists discovery_original_audit_file_idx on discovery_original_audit(file_id, created_at desc);