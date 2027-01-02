from __future__ import annotations

import csv
import hashlib
import re
from dataclasses import dataclass
from enum import Enum
from typing import Any, Iterator, Mapping, Sequence, TextIO


def _optional_int(value: Any) -> int | None:
    if value in (None, ""):
        return None
    if isinstance(value, bool):
        raise ValueError("identifier must be an integer")
    if isinstance(value, int):
        return value if value > 0 else None
    match = re.search(r"(?:^|/)(\d+)/?$", str(value).strip())
    if match:
        parsed = int(match.group(1))
        return parsed if parsed > 0 else None
    raise ValueError("identifier must be a positive integer or API URL ending in one")


def _optional_bool(value: Any) -> bool | None:
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        return value
    normalized = str(value).strip().lower()
    if normalized in {"true", "1", "yes", "t"}:
        return True
    if normalized in {"false", "0", "no", "f"}:
        return False
    raise ValueError("boolean field has an unrecognized value")


@dataclass(frozen=True)
class OpinionRecord:
    """One CourtListener Opinion row. Missing bulk relationship fields stay unknown."""
    opinion_id: int
    cluster_id: int | None
    main_version_id: int | None = None
    ordering_key: str | None = None
    opinion_type: str | None = None
    html_with_citations: str | None = None
    plain_text: str | None = None
    extracted_by_ocr: bool | None = None

    @classmethod
    def from_mapping(cls, row: Mapping[str, Any]) -> "OpinionRecord":
        opinion_id = _optional_int(row.get("id", row.get("opinion_id")))
        if opinion_id is None:
            raise ValueError("opinion row is missing a valid id")
        ordering = row.get("ordering_key")
        return cls(
            opinion_id=opinion_id,
            cluster_id=_optional_int(row.get("cluster_id", row.get("cluster"))),
            main_version_id=_optional_int(row.get("main_version_id", row.get("main_version"))),
            ordering_key=None if ordering in (None, "") else str(ordering),
            opinion_type=str(row["type"]) if row.get("type") not in (None, "") else None,
            html_with_citations=str(row["html_with_citations"]) if row.get("html_with_citations") else None,
            plain_text=str(row["plain_text"]) if row.get("plain_text") else None,
            extracted_by_ocr=_optional_bool(row.get("extracted_by_ocr")),
        )


@dataclass(frozen=True)
class OpinionContentRecord:
    """One source-specific OpinionContent row; is_main_version is not Opinion.main_version."""
    content_id: int
    opinion_id: int
    source: str | None
    extraction_type: str | None
    is_main_version: bool | None
    content: str
    source_sha1: str | None = None
    page_count: int | None = None
    download_url: str | None = None
    local_path: str | None = None

    @classmethod
    def from_mapping(cls, row: Mapping[str, Any]) -> "OpinionContentRecord":
        content_id = _optional_int(row.get("id"))
        opinion_id = _optional_int(row.get("opinion_id"))
        if content_id is None or opinion_id is None:
            raise ValueError("opinion-content row requires valid id and opinion_id")
        content = row.get("content")
        if not isinstance(content, str):
            raise ValueError("opinion-content content must be text")
        page_count = _optional_int(row.get("page_count"))
        return cls(
            content_id=content_id,
            opinion_id=opinion_id,
            source=str(row["source"]) if row.get("source") not in (None, "") else None,
            extraction_type=str(row["extraction_type"]) if row.get("extraction_type") not in (None, "") else None,
            is_main_version=_optional_bool(row.get("is_main_version")),
            content=content,
            source_sha1=str(row["sha1"]) if row.get("sha1") not in (None, "") else None,
            page_count=page_count,
            download_url=str(row["download_url"]) if row.get("download_url") not in (None, "") else None,
            local_path=str(row["local_path"]) if row.get("local_path") not in (None, "") else None,
        )

    @property
    def content_sha256(self) -> str:
        return hashlib.sha256(self.content.encode("utf-8")).hexdigest()


def read_opinion_csv(stream: TextIO) -> Iterator[OpinionRecord]:
    """Stream the CourtListener Opinions CSV; relationship fields remain optional for old dumps."""
    reader = csv.DictReader(stream)
    headers = set(reader.fieldnames or ())
    missing = {"id", "cluster_id"} - headers
    if missing:
        raise ValueError(f"opinions CSV is missing required columns: {', '.join(sorted(missing))}")
    for row in reader:
        yield OpinionRecord.from_mapping(row)


def read_opinion_contents_csv(stream: TextIO) -> Iterator[OpinionContentRecord]:
    """Stream the source-specific Opinion Contents CSV without collapsing source rows."""
    reader = csv.DictReader(stream)
    headers = set(reader.fieldnames or ())
    missing = {"id", "opinion_id", "content"} - headers
    if missing:
        raise ValueError(f"opinion-contents CSV is missing required columns: {', '.join(sorted(missing))}")
    for row in reader:
        yield OpinionContentRecord.from_mapping(row)


class OpinionVersionStatus(str, Enum):
    RESOLVED = "resolved"
    NO_BULK_RELATIONSHIP_FIELD = "no_bulk_relationship_field"
    TARGET_MISSING = "target_missing"
    SELF_REFERENCE = "self_reference"
    CYCLE = "cycle"


@dataclass(frozen=True)
class OpinionVersionResolution:
    opinion_id: int
    main_version_id: int | None
    status: OpinionVersionStatus
    chain: tuple[int, ...] = ()

    @property
    def resolved(self) -> bool:
        return self.status is OpinionVersionStatus.RESOLVED


def resolve_main_version(opinions: Sequence[OpinionRecord], opinion_id: int) -> OpinionVersionResolution:
    """Resolve only explicit Opinion.main_version relationships; never infer from content flags."""
    by_id = {item.opinion_id: item for item in opinions}
    if opinion_id not in by_id:
        raise KeyError(f"unknown opinion id: {opinion_id}")
    chain: list[int] = []
    current = by_id[opinion_id]
    while True:
        if current.opinion_id in chain:
            return OpinionVersionResolution(opinion_id, None, OpinionVersionStatus.CYCLE, tuple(chain))
        chain.append(current.opinion_id)
        target = current.main_version_id
        if target is None:
            status = OpinionVersionStatus.NO_BULK_RELATIONSHIP_FIELD if len(chain) == 1 else OpinionVersionStatus.RESOLVED
            return OpinionVersionResolution(opinion_id, None if len(chain) == 1 else chain[-1], status, tuple(chain))
        if target == current.opinion_id:
            return OpinionVersionResolution(opinion_id, None, OpinionVersionStatus.SELF_REFERENCE, tuple(chain))
        if target not in by_id:
            return OpinionVersionResolution(opinion_id, target, OpinionVersionStatus.TARGET_MISSING, tuple(chain + [target]))
        current = by_id[target]


class OpinionOrderingStatus(str, Enum):
    COMPLETE = "complete"
    INCOMPLETE = "incomplete"
    DUPLICATE_KEYS = "duplicate_keys"


@dataclass(frozen=True)
class OpinionOrderingResult:
    opinions: tuple[OpinionRecord, ...]
    status: OpinionOrderingStatus

    @property
    def ordered(self) -> bool:
        return self.status is OpinionOrderingStatus.COMPLETE


def order_cluster_opinions(opinions: Sequence[OpinionRecord]) -> OpinionOrderingResult:
    """Use source ordering_key only when every row has a unique key; otherwise preserve input and abstain."""
    rows = tuple(opinions)
    if any(not item.ordering_key for item in rows):
        return OpinionOrderingResult(rows, OpinionOrderingStatus.INCOMPLETE)
    keys = [item.ordering_key for item in rows]
    if len(set(keys)) != len(keys):
        return OpinionOrderingResult(rows, OpinionOrderingStatus.DUPLICATE_KEYS)
    return OpinionOrderingResult(tuple(sorted(rows, key=lambda item: item.ordering_key or "")), OpinionOrderingStatus.COMPLETE)


class ContentSelectionStatus(str, Enum):
    EXPLICIT_MAIN_CONTENT = "explicit_main_content"
    AMBIGUOUS_MAIN_CONTENT = "ambiguous_main_content"
    OPINION_HTML_WITH_CITATIONS = "opinion_html_with_citations"
    OPINION_PLAIN_TEXT_FALLBACK = "opinion_plain_text_fallback"
    SINGLE_SOURCE_UNCONFIRMED = "single_source_unconfirmed"
    NO_CONTENT = "no_content"


@dataclass(frozen=True)
class SelectedOpinionText:
    opinion_id: int
    text: str | None
    source: str | None
    content_sha256: str | None
    status: ContentSelectionStatus
    source_selection_verified: bool


def select_opinion_text(opinion: OpinionRecord, content_rows: Sequence[OpinionContentRecord]) -> SelectedOpinionText:
    rows = tuple(row for row in content_rows if row.opinion_id == opinion.opinion_id)
    main_rows = tuple(row for row in rows if row.is_main_version is True)
    if len(main_rows) > 1:
        return SelectedOpinionText(opinion.opinion_id, None, None, None, ContentSelectionStatus.AMBIGUOUS_MAIN_CONTENT, False)
    if len(main_rows) == 1:
        row = main_rows[0]
        return SelectedOpinionText(opinion.opinion_id, row.content, row.source, row.content_sha256, ContentSelectionStatus.EXPLICIT_MAIN_CONTENT, True)
    if opinion.html_with_citations:
        text = opinion.html_with_citations
        return SelectedOpinionText(opinion.opinion_id, text, "opinion.html_with_citations", hashlib.sha256(text.encode()).hexdigest(), ContentSelectionStatus.OPINION_HTML_WITH_CITATIONS, True)
    if len(rows) == 1:
        row = rows[0]
        return SelectedOpinionText(opinion.opinion_id, row.content, row.source, row.content_sha256, ContentSelectionStatus.SINGLE_SOURCE_UNCONFIRMED, False)
    if opinion.plain_text:
        text = opinion.plain_text
        return SelectedOpinionText(opinion.opinion_id, text, "opinion.plain_text", hashlib.sha256(text.encode()).hexdigest(), ContentSelectionStatus.OPINION_PLAIN_TEXT_FALLBACK, False)
    return SelectedOpinionText(opinion.opinion_id, None, None, None, ContentSelectionStatus.NO_CONTENT, False)


class CitationExistence(str, Enum):
    MATCHED = "matched"
    NOT_FOUND = "not_found"
    INVALID = "invalid"
    AMBIGUOUS = "ambiguous"
    UNAVAILABLE = "unavailable"


class PinpointFidelity(str, Enum):
    VERIFIED = "verified"
    MISMATCH = "mismatch"
    UNAVAILABLE = "unavailable"
    NOT_APPLICABLE = "not_applicable"


class PropositionSupport(str, Enum):
    SUPPORTED = "supported"
    CONTRADICTED = "contradicted"
    UNCLEAR = "unclear"
    NOT_ASSESSED = "not_assessed"


@dataclass(frozen=True)
class CitationEvidence:
    """Structured evidence; semantic support is assessed by a reviewer, never inferred from lookup."""
    citation_existence: CitationExistence
    pinpoint_fidelity: PinpointFidelity
    proposition_support: PropositionSupport
    canonical_opinion_id: int | None
    source_identity_verified: bool
    support_excerpt: str | None
    support_rationale: str | None
    jurisdictional_fit: bool | None
    valid_on_relevant_date: bool | None
    authority_status_current: bool | None
    adverse_authority_search_complete: bool
    adverse_authority_found: bool | None
    adverse_authority_reviewed: bool = False
    adverse_authority_disposition: str | None = None
    requested_pinpoint: str | None = None
    verified_pinpoint: str | None = None
    source_text_sha256: str | None = None
    source_url: str | None = None


@dataclass(frozen=True)
class CitationIntegrityDecision:
    citeable: bool
    reasons: tuple[str, ...]


def evaluate_citation_evidence(evidence: CitationEvidence) -> CitationIntegrityDecision:
    reasons: list[str] = []
    if evidence.citation_existence is not CitationExistence.MATCHED:
        reasons.append(f"citation existence is {evidence.citation_existence.value}")
    if evidence.canonical_opinion_id is None:
        reasons.append("canonical opinion identity is missing")
    if not evidence.source_identity_verified:
        reasons.append("source identity or opinion version is unresolved")
    if evidence.pinpoint_fidelity is not PinpointFidelity.VERIFIED:
        reasons.append(f"pinpoint fidelity is {evidence.pinpoint_fidelity.value}")
    elif not evidence.requested_pinpoint or not evidence.verified_pinpoint or evidence.requested_pinpoint != evidence.verified_pinpoint:
        reasons.append("requested and verified pinpoints are missing or do not match")
    if not evidence.source_url:
        reasons.append("source URL is missing")
    if not evidence.source_text_sha256 or not re.fullmatch(r"[0-9a-fA-F]{64}", evidence.source_text_sha256):
        reasons.append("source text SHA-256 is missing or invalid")
    if evidence.proposition_support is not PropositionSupport.SUPPORTED:
        reasons.append(f"proposition support is {evidence.proposition_support.value}")
    if not evidence.support_excerpt or not evidence.support_rationale:
        reasons.append("support excerpt and reviewer rationale are required")
    if evidence.jurisdictional_fit is not True:
        reasons.append("jurisdictional fit is not established")
    if evidence.valid_on_relevant_date is not True:
        reasons.append("temporal validity on the relevant date is not established")
    if evidence.authority_status_current is not True:
        reasons.append("current authority status is not established")
    if not evidence.adverse_authority_search_complete:
        reasons.append("adverse-authority search is incomplete")
    elif evidence.adverse_authority_found is None:
        reasons.append("adverse-authority result is unknown")
    elif evidence.adverse_authority_found is True:
        allowed_dispositions = {"distinguished", "limited", "not_adverse", "not_applicable", "reconciled"}
        if not evidence.adverse_authority_reviewed:
            reasons.append("identified adverse authority has not been reviewed")
        elif evidence.adverse_authority_disposition not in allowed_dispositions:
            reasons.append("adverse-authority disposition is unresolved or controlling")
    return CitationIntegrityDecision(not reasons, tuple(reasons))
