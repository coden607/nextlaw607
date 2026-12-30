-- Motion/brief uploads are a first-class document class so they route to
-- motion scan (citations, unfinished markers, sections) instead of being
-- mislabeled discovery. Replace the 0003 check constraint.
alter table discovery_files
  drop constraint if exists discovery_files_doc_class_check;
alter table discovery_files
  add constraint discovery_files_doc_class_check
  check (doc_class in ('discovery', 'minutes', 'grand_jury_minutes', 'motion'));
