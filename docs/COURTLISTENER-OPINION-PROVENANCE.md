# CourtListener opinion identity and citation-integrity contract

## Verified source contract

The CourtListener bulk schema is source-specific and must be treated as versioned input.

- The Opinions export includes opinion ID, cluster ID, opinion type, html_with_citations, plain_text, extracted_by_ocr, ordering_key, and main_version_id in the current export script.
- The Opinion Contents export contains one row per content source and includes opinion_id, source, extraction_type, is_main_version, sha1, page_count, download_url, and local_path.
- The CourtListener bulk export script was updated on December 30, 2026 to include ordering_key and main_version_id in the Opinions file. Issue #8730 was closed on that date. These fields must still be treated as optional when reading older snapshots or partial datasets. The REST Opinion API also documents main_version and ordering_key; ordering_key is only populated for some ingestion sources. The actual December 31 bulk archive has not been independently downloaded in this workstream.
- OpinionContent.is_main_version identifies a preferred content record. It must never be conflated with Opinion.main_version, which relates opinion records.

Official references:
- https://wiki.free.law/c/courtlistener/help/api/bulk-data/bulk-legal-data
- https://wiki.free.law/c/courtlistener/help/api/rest/v4/case-law
- https://github.com/freelawproject/courtlistener/discussions/8727
- https://github.com/freelawproject/courtlistener/issues/8730 (closed Dec. 30, 2026; schema change confirmed in the current export script)
- https://github.com/freelawproject/courtlistener/blob/main/scripts/make_bulk_data.sh

## Citation lookup contract

CourtListener Citation Lookup uses POST /api/rest/v4/citation-lookup/ with form-encoded text. The adapter preserves per-citation outcomes:
- 200 = matched record;
- 404 = valid citation not found in CourtListener;
- 400 = invalid/unrecognized reporter citation;
- 300 = ambiguous match; never choose a cluster automatically;
- 429 = request or per-citation throttle; mark unavailable and do not retry blindly.

The official API documents a 64,000-character text limit, at most 250 citations looked up per request, and a throttle of 60 valid citations per minute. The client enforces the character limit, preserves per-citation 429 results, and does not auto-batch or retry. A 200 response proves citation-record existence only; proposition support, source/pinpoint fidelity, temporal validity, and adverse authority remain separate gates.

Official reference: https://wiki.free.law/c/courtlistener/help/api/rest/v4/citation-lookup

## Implementation contract

1. Preserve every Opinion row and every Opinion Contents row. Do not collapse records merely because they share a cluster.
2. Resolve an opinion-version relationship only from an explicit main_version / main_version_id relationship. If the field is absent, return an unresolved status; do not infer it from is_main_version. For older bulk snapshots, this is an expected unresolved condition.
3. Prefer exactly one content record with is_main_version=true. Multiple such records are ambiguous and must not be selected arbitrarily.
4. If no preferred content record exists, use html_with_citations as the documented opinion-text fallback. Keep plain_text as a lower-confidence fallback.
5. Store source SHA-1 separately from a locally computed SHA-256. Never compare them as if they were the same digest.
6. Preserve ordering_key only when supplied by the source. Do not synthesize ordering from row order or IDs.
7. A citation lookup match proves only that a citation record was found. It does not prove pinpoint fidelity, proposition support, current validity, or absence of adverse authority.
8. Use ResearchWorkflow.evaluate_propositions for claim-level research. A source-level authority lookup is not a proposition-level citation clearance. A proposition-citable result requires explicit evidence for existence, source identity, matching pinpoint, proposition support, jurisdictional fit, temporal validity, current treatment, and a completed adverse-authority pass. Unknown states fail closed.

## Public-data evaluation proposal (not executed)

Dataset: 25 New York appellate opinion clusters, selected from public CourtListener records and official New York reporter/court sources. Include source-diverse clusters where available; do not manufacture a main-version relationship for bulk-only records.

Baseline: current NextLaw607 CourtListener search candidate path, retaining its existing rule that search results are candidates and not automatically verified authority.

Comparison: source-aware records using Opinion Contents and, where available, explicit REST main_version / ordering_key metadata.

Metrics:
- correct opinion identity / version resolution rate;
- ambiguous and unresolved relationship detection;
- content-source selection accuracy;
- duplicate false-collapse rate;
- source-text SHA-256 reproducibility;
- reporter pinpoint fidelity against official reporter pagination;
- citation existence precision;
- proposition-support precision, assessed against the cited passage;
- adverse-authority retrieval recall and reviewed-disposition accuracy;
- temporal-validity classification accuracy;
- abstention rate on missing and conflicting evidence.

Proposed pass criteria:
- 100% of explicit main-version links resolve to the referenced opinion;
- 100% of absent or conflicting relationships remain explicitly unresolved;
- zero automatic opinion merges based only on shared cluster ID;
- zero arbitrary selection when multiple content rows are marked main;
- 100% reproducible hashes for identical source text;
- zero citation marked citeable when pinpoint, proposition support, temporal validity, current treatment, or adverse-authority review is unknown;
- at least 95% recall for the manually labeled adverse-authority set, without claiming CourtListener coverage is exhaustive.

The 25-cluster experiment is a proposal only. No bulk data was downloaded, no live query was run, and no benchmark result is claimed. A reversible next step is to run this fixture in an isolated evaluation lane and retain raw public-source snapshots, hashes, labels, and evaluator version.

## Limitations

CourtListener is a discovery and citation-history aid, not a substitute for official New York opinions or a commercial citator. Its records can be incomplete, source text can be OCR-derived, and bulk relationship fields may lag the REST API. The implementation therefore records provenance and uncertainty rather than silently upgrading a repository record into controlling authority.
