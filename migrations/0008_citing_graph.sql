-- Persisted CourtListener citing graph (parity milestone: treatment context).
--
-- Shared corpus of PUBLIC citing-case metadata + snippet excerpts only.
-- Rows enter ONLY from the server checkTreatment path after a successful
-- CourtListener `cites:(clusterId)` response — there is no client write
-- endpoint, so no account can inject fake citing cases or treatment flags.
-- Dedup by (cited_cluster_id, citing_cluster_id): re-checking refreshes
-- last_seen_at and the snippet/classification instead of duplicating.
--
-- signal/confidence are the snippet-heuristic classification from
-- src/lib/discovery/treatment.ts. This is NOT Shepard's/KeyCite: no licensed
-- citator data, headnotes, or annotations are stored or reproduced.
-- An empty graph means "not checked yet", never "no citing cases exist".

create table if not exists citing_edges (
  id text primary key,
  cited_cluster_id bigint not null check (cited_cluster_id > 0),
  citing_cluster_id bigint not null check (citing_cluster_id > 0),
  case_name text not null default '',
  citations_json text not null default '[]',
  court text not null default '',
  court_id text,
  date_filed text,
  url text not null,
  snippet text not null default '',
  signal text not null check (signal in (
    'followed','distinguished','criticized','overruled','reversed',
    'affirmed','modified','vacated','cited','unknown')),
  confidence text not null check (confidence in ('high','medium','low')),
  matched_phrase text,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (cited_cluster_id, citing_cluster_id),
  check (cited_cluster_id <> citing_cluster_id)
);
create index if not exists citing_edges_cited_idx
  on citing_edges (cited_cluster_id, date_filed desc nulls last, last_seen_at desc);
create index if not exists citing_edges_citing_idx
  on citing_edges (citing_cluster_id);
