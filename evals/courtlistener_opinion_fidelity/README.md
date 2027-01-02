# CourtListener opinion-fidelity evaluation

This directory is reserved for a bounded, public-data evaluation. The experiment is not run by application startup, CI, or production retrieval.

See ../../docs/COURTLISTENER-OPINION-PROVENANCE.md for dataset selection, baseline, metrics, pass criteria, and limitations.

Each reviewed sample must record:
- stable sample ID and CourtListener cluster ID;
- opinion IDs and explicit main-version links, if available;
- opinion-content IDs, source, extraction type, and is_main_version;
- official New York source URL and reporter citation;
- source-text SHA-256 and source retrieval date;
- expected reporter pinpoint and verified pinpoint result;
- proposition, cited excerpt, reviewer support label, and rationale;
- jurisdictional fit, relevant date, current treatment, adverse-authority pass result;
- unresolved/abstain reason.

Do not put client facts, sealed records, or user-uploaded case materials in this public-data fixture. Keep reviewer labels separate from model predictions to prevent evaluation leakage.
