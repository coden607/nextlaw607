# Discovery wizard, cloud import, jurisdiction & case-law treatment

Stacked on PR #70 (defenses/discrepancies/minutes/authority). Merge order:
#68 (already merged) -> #70 -> this PR. Person-merge gate: Steve merges.

## Upload wizard
Source -> Add -> Review -> Process -> Report. Drag-drop, multi-select,
folder upload, ZIP expansion server-side (500 entries / 200MB per entry /
1GB total caps, zip-slip rejected), per-file type review (discovery /
minutes / grand jury minutes, guessed from name/path), chunked 1.5MB
resumable uploads (resume state server-side, pause/resume/retry in UI),
SHA-256 dedupe within a set, overall + per-file progress. On batch
completion defenses/discrepancies/authority analysis runs automatically;
adding more discovery re-runs it. Originals never kept after extraction.

## Cloud import (read-only)
Google Drive (Picker, drive.file scope), Dropbox (Chooser direct links),
OneDrive (picker download URLs), Box (manual file ID + read-only token;
no keyless picker). Provider needs client env vars or UI shows exact
setup steps and disables the picker — never a fake connection:
VITE_GOOGLE_CLIENT_ID + VITE_GOOGLE_API_KEY, VITE_DROPBOX_APP_KEY,
VITE_ONEDRIVE_CLIENT_ID, VITE_BOX_CLIENT_ID. Downloads are SSRF-allowlisted
per provider, size-capped streaming, tokens used once and never stored/logged.

## Jurisdiction
All 62 NY counties mapped to Appellate Division department + federal
district (Broome = 3rd Dept, NDNY; Chemung/Cortland = 3rd). Authorities
re-tagged per county: NY Court of Appeals + U.S. Supreme Court + home
department = controlling; sister departments/trial = persuasive only.
Verified department cases added (Montes/Wheeler AD3, Gaskin AD4) with
nycourts.gov source links opened 2026-12-23.

## Case-law sources & treatment check
Keyless now: Cornell LII, Justia (link-out), Google Scholar (link-only,
never scraped), nycourts.gov, NY Senate legislation, govinfo.
Key needed (free): CourtListener API token (COURTLISTENER_API_TOKEN) —
anonymous API returned HTTP 401 live-checked 2026-12-23; Caselaw Access
Project key for full text. Citation verification checks the quote appears
in fetched source text. Treatment check = citing cases from CourtListener
classified followed/distinguished/criticized/overruled/etc. with timeline,
red flags, fact-mapping helper, honest "treatment unknown" when thin.
Labelled in UI: citation-treatment analysis from public sources — not
Shepard's/KeyCite, verify before filing. No Lexis/Westlaw, no paywall scraping.
