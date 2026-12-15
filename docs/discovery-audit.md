# Discovery intake and evidence-audit workflow

## User workflow

1. Open **Discovery** and create a discovery set linked to the appropriate matter.
2. Choose an entire folder or select individual files. Folder-relative paths are retained in each uploaded filename.
3. Keep the page open while the browser uploads files in chunks and the server extracts document text or transcribes supported media.
4. Review each file's extraction status and source text/transcript before analysis.
5. Run the evidence and defense-issue audit. The browser submits bounded source chunks sequentially and displays progress.
6. Review discrepancy candidates against the original documents and recordings. Export the JSON report for counsel's working file.
7. Re-run after adding supplemental discovery; a new run creates a separate analysis record. Delete a set or all discovery data from the UI when no longer needed.

## Current intake limits and formats

- PDF, DOCX, TXT, MP3, WAV, M4A, MP4 and MOV.
- 200 MB per file; 1 GB per discovery set.
- Original file bytes are staged in upload chunks and purged after successful extraction/transcription. Failed or abandoned chunks are removed by best-effort cleanup after 24 hours when discovery sets are listed; this is not a guaranteed timed deletion.
- Extracted text, transcripts, source locators and metadata persist in the application's database, scoped by the authenticated user.
- Audio/video transcription and AI claim extraction send source material to the configured xAI service using the existing server-side key, only when the user affirmatively opts in through the UI. Without that consent, document extraction and deterministic audit passes remain local to the app.

These limits do not support a 34 GB production as one set. Scalable object storage, multi-set matter-level aggregation, OCR for scanned PDFs/photos, and additional formats (email, RTF, spreadsheets) are follow-on requirements. Do not describe the current feature as unrestricted whole-production ingestion.

## Audit passes

- **Coverage:** counts all files, readable files, and extraction gaps; identifies unsupported, failed, or unavailable text/transcription.
- **Provenance:** chunks extracted text while preserving PDF page or media timestamp locators. Each AI claim is accepted only if its quote appears in the exact source chunk; when possible, its locator is resolved to the exact segment.
- **Cross-source comparison:** groups claims by normalized event, subject and attribute. Different values appearing in at least two files become discrepancy candidates, not credibility findings.
- **Chronology:** extracts explicit dates and nearby explicit times from source segments. It does not infer missing years, time zones, event sequence, or deadlines.
- **Duplicates:** detects exact duplicate extracted text after whitespace/case normalization.
- **Legal issue leads:** the report always includes a baseline review checklist for CPL Article 245/COC, Brady/Giglio/Rosario, CPL 30.30/30.20, grand-jury notice, preliminary-hearing procedure, suppression, justification, element sufficiency, identity/alibi, hearsay/confrontation, expert disclosure, trial preservation, plea/bail/sentencing, jurisdiction/double jeopardy, post-conviction review, medical/forensic proof, digital evidence and witness investigation. Keyword matches are identified separately; no match does not remove a category from manual review.

## Legal reliability and limitations

- Every legal issue lead is **PENDING VERIFICATION**. The workflow does not assert that a statutory or constitutional violation occurred.
- No legal deadline or speedy-trial computation is made. Trigger dates, exclusions, adjournments and governing statutory versions must be established from the court record and current primary law.
- Model extraction is fallible. An exact quote match establishes only that the words appear in extracted source text; it does not establish authenticity, context, accuracy of OCR/transcription, admissibility, or truth.
- Automated transcripts must be checked against original recordings. A text-extraction failure may indicate a scanned document; OCR is not currently performed.
- No speaker identification, forensic enhancement, metadata authentication, handwriting recognition, or chain-of-custody determination is performed.
- A missing item from an upload is not proof that the prosecution or law enforcement never possessed it.
- The report is an attorney-review aid, not legal advice or a filing-ready work product.

## Data isolation

All discovery server functions use the authenticated user ID from authMiddleware, and every query touching a set, file, text, analysis or claim is owner-scoped. Model output is treated as untrusted data. Discovery contents are not committed to the repository or attached to pull requests. Users must be authorized to upload and process the material through the configured transcription/analysis provider.
