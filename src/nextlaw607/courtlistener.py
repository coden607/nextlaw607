from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import date
from typing import Callable
from urllib.parse import urlencode
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from .authority import AuthorityStatus, LegalAuthority, SourceTier
from .opinion_provenance import CitationExistence, OpinionRecord

COURTLISTENER_MCP_URL = "https://mcp.courtlistener.com/"
COURTLISTENER_API_BASE = "https://www.courtlistener.com/api/rest/v4"

Transport = Callable[[Request], tuple[int, bytes]]


def _default_transport(request: Request) -> tuple[int, bytes]:
    try:
        with urlopen(request, timeout=20) as response:  # nosec: fixed HTTPS endpoint by default
            return response.status, response.read()
    except HTTPError as response:
        return response.code, response.read()


@dataclass(frozen=True)
class CitationLookupResult:
    citation: str
    status: CitationExistence
    http_status: int
    normalized_citations: tuple[str, ...] = ()
    start_index: int | None = None
    end_index: int | None = None
    error_message: str = ""
    cluster_ids: tuple[int, ...] = ()
    wait_until: str | None = None


@dataclass(frozen=True)
class CourtListenerSearchHit:
    cluster_id: int
    case_name: str
    citations: tuple[str, ...]
    court: str
    court_id: str
    date_filed: date | None
    absolute_url: str
    status: str

    @property
    def canonical_url(self) -> str:
        return f"https://www.courtlistener.com{self.absolute_url}"


class CourtListenerClient:
    """Small v4 REST client. Search results are candidates, never automatic good-law determinations."""

    def __init__(self, token: str | None = None, *, transport: Transport | None = None, base_url: str = COURTLISTENER_API_BASE) -> None:
        self.token = token
        self.transport = transport or _default_transport
        self.base_url = base_url.rstrip("/")

    def search_opinions(self, query: str, *, limit: int = 10) -> list[CourtListenerSearchHit]:
        params = urlencode({"q": query, "type": "o"})
        request = self._request(f"{self.base_url}/search/?{params}")
        status, body = self.transport(request)
        if status != 200:
            raise RuntimeError(f"CourtListener search failed with HTTP {status}")
        payload = json.loads(body)
        hits: list[CourtListenerSearchHit] = []
        for raw in payload.get("results", [])[:limit]:
            filed = date.fromisoformat(raw["dateFiled"]) if raw.get("dateFiled") else None
            hits.append(CourtListenerSearchHit(
                cluster_id=int(raw["cluster_id"]),
                case_name=str(raw.get("caseNameFull") or raw.get("caseName") or ""),
                citations=tuple(raw.get("citation") or ()),
                court=str(raw.get("court") or ""),
                court_id=str(raw.get("court_id") or ""),
                date_filed=filed,
                absolute_url=str(raw.get("absolute_url") or ""),
                status=str(raw.get("status") or ""),
            ))
        return hits

    def fetch_opinion(self, opinion_id: int) -> OpinionRecord:
        """Fetch one opinion's explicit version metadata from the REST API."""
        if isinstance(opinion_id, bool) or not isinstance(opinion_id, int) or opinion_id <= 0:
            raise ValueError("opinion_id must be a positive integer")
        request = self._request(f"{self.base_url}/opinions/{opinion_id}/")
        status, body = self.transport(request)
        if status != 200:
            raise RuntimeError(f"CourtListener opinion lookup failed with HTTP {status}")
        payload = json.loads(body)
        if not isinstance(payload, dict):
            raise ValueError("CourtListener opinion response must be an object")
        return OpinionRecord.from_mapping(payload)

    def candidate_authority(self, hit: CourtListenerSearchHit, *, jurisdiction: str, holding: str = "") -> LegalAuthority:
        citation = hit.citations[0] if hit.citations else f"CourtListener cluster {hit.cluster_id}"
        return LegalAuthority(
            citation=citation,
            title=hit.case_name,
            court=hit.court,
            jurisdiction=jurisdiction,
            decision_date=hit.date_filed or date.min,
            source_url=hit.canonical_url,
            source_tier=SourceTier.REPOSITORY,
            holding=holding,
            status=AuthorityStatus.UNKNOWN,
            last_verified_on=None,
            verification_sources=(hit.canonical_url,),
        )

    def lookup_citations(self, text: str) -> list[CitationLookupResult]:
        """Look up citations in text; this establishes existence only, never proposition support."""
        if not isinstance(text, str) or not text.strip():
            raise ValueError("citation lookup text must be non-empty")
        if len(text) > 64_000:
            raise ValueError("CourtListener citation lookup accepts at most 64,000 characters per request")
        if not self.token:
            raise RuntimeError("CourtListener citation lookup requires COURTLISTENER_API_TOKEN")
        body = urlencode({"text": text}).encode("utf-8")
        request = self._request(
            f"{self.base_url}/citation-lookup/",
            data=body,
            method="POST",
        )
        status, raw = self.transport(request)
        if status == 429:
            payload = json.loads(raw) if raw else {}
            wait_until = payload.get("wait_until") if isinstance(payload, dict) else None
            return [CitationLookupResult(
                citation="", status=CitationExistence.UNAVAILABLE, http_status=429,
                error_message=str(payload.get("detail") or "CourtListener request rate limit reached"),
                wait_until=str(wait_until) if wait_until else None,
            )]
        if status != 200:
            raise RuntimeError(f"CourtListener citation lookup request failed with HTTP {status}")
        payload = json.loads(raw)
        if not isinstance(payload, list):
            raise ValueError("CourtListener citation lookup response must be a list")
        results: list[CitationLookupResult] = []
        status_map = {
            200: CitationExistence.MATCHED,
            404: CitationExistence.NOT_FOUND,
            400: CitationExistence.INVALID,
            300: CitationExistence.AMBIGUOUS,
            429: CitationExistence.UNAVAILABLE,
        }
        for item in payload:
            if not isinstance(item, dict):
                continue
            clusters = item.get("clusters") if isinstance(item.get("clusters"), list) else []
            cluster_ids = tuple(
                int(cluster["id"])
                for cluster in clusters
                if isinstance(cluster, dict)
                and str(cluster.get("id", "")).isdigit()
                and int(cluster["id"]) > 0
            )
            normalized = item.get("normalized_citations")
            normalized_values = normalized if isinstance(normalized, list) else []
            results.append(CitationLookupResult(
                citation=str(item.get("citation") or ""),
                status=status_map.get(int(item.get("status", 0)), CitationExistence.UNAVAILABLE),
                http_status=int(item.get("status", 0)),
                normalized_citations=tuple(str(value) for value in normalized_values if value),
                start_index=int(item["start_index"]) if item.get("start_index") is not None else None,
                end_index=int(item["end_index"]) if item.get("end_index") is not None else None,
                error_message=str(item.get("error_message") or ""),
                cluster_ids=cluster_ids,
            ))
        return results

    def _request(self, url: str, *, data: bytes | None = None, method: str = "GET") -> Request:
        headers = {"Accept": "application/json", "User-Agent": "NextLaw607/0.2"}
        if data is not None:
            headers["Content-Type"] = "application/x-www-form-urlencoded"
        if self.token:
            headers["Authorization"] = f"Token {self.token}"
        return Request(url, data=data, headers=headers, method=method)
