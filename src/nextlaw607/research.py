from __future__ import annotations
from dataclasses import dataclass
from .authority import CitationFirewall, LegalAuthority, VerificationDecision
from .opinion_provenance import CitationEvidence

@dataclass(frozen=True)
class LegalResearchRequest:
    question: str
    jurisdiction: str
    as_of_date: str | None = None
    practice: str = "criminal"
    criminal_nexus: bool = False

    def __post_init__(self) -> None:
        if self.practice.strip().lower() != "criminal" and not self.criminal_nexus:
            raise ValueError(
                "NextLaw607 is criminal-centered; ancillary law requires a material criminal nexus"
            )

@dataclass(frozen=True)
class VerifiedAuthority:
    authority: LegalAuthority
    verification: VerificationDecision
    proposition_evidence: CitationEvidence | None = None

@dataclass(frozen=True)
class LegalResearchResult:
    request: LegalResearchRequest
    authorities: tuple[VerifiedAuthority, ...]

    @property
    def citable_authorities(self) -> tuple[VerifiedAuthority, ...]:
        return tuple(a for a in self.authorities if a.verification.verified)

    @property
    def proposition_citable_authorities(self) -> tuple[VerifiedAuthority, ...]:
        """Authorities cleared for a specific proposition, not merely source existence."""
        return tuple(
            item for item in self.authorities
            if item.verification.verified and item.proposition_evidence is not None
        )

class ResearchWorkflow:
    def __init__(self, firewall: CitationFirewall | None = None) -> None:
        self.firewall = firewall or CitationFirewall()

    def evaluate(self, request: LegalResearchRequest, authorities: list[LegalAuthority]) -> LegalResearchResult:
        """Verify source-level authority status; this does not prove proposition support."""
        verified = tuple(VerifiedAuthority(a, self.firewall.verify(a)) for a in authorities)
        return LegalResearchResult(request, verified)

    def evaluate_propositions(
        self,
        request: LegalResearchRequest,
        candidates: list[tuple[LegalAuthority, CitationEvidence]],
    ) -> LegalResearchResult:
        """Verify each case citation and its separate pinpoint/proposition evidence."""
        verified = tuple(
            VerifiedAuthority(
                authority,
                self.firewall.verify_for_proposition(authority, evidence),
                evidence,
            )
            for authority, evidence in candidates
        )
        return LegalResearchResult(request, verified)
