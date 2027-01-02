from datetime import date
from nextlaw607.authority import AuthorityStatus, CitationFirewall, LegalAuthority, SourceTier
from nextlaw607.opinion_provenance import (
    CitationEvidence, CitationExistence, PinpointFidelity, PropositionSupport,
)


def _authority():
    return LegalAuthority(
        citation="1 N.Y.3d 1", title="People v Example", court="NY Court of Appeals",
        jurisdiction="NY", decision_date=date(2024, 1, 1),
        source_url="https://www.nycourts.gov/reporter/3dseries/2024/example.htm",
        source_tier=SourceTier.OFFICIAL, holding="The verified proposition.",
        status=AuthorityStatus.GOOD_LAW, last_verified_on=date.today(),
        verification_sources=("https://www.nycourts.gov/reporter/3dseries/2024/example.htm",),
        citation_history_checked_on=date.today(), negative_treatment_found=False,
        history_sources=("https://www.courtlistener.com/opinion/123/example/",),
    )


def _evidence(**overrides):
    values = dict(
        citation_existence=CitationExistence.MATCHED,
        pinpoint_fidelity=PinpointFidelity.VERIFIED,
        proposition_support=PropositionSupport.SUPPORTED,
        canonical_opinion_id=10, source_identity_verified=True,
        support_excerpt="The court held ...", support_rationale="The passage states the rule.",
        jurisdictional_fit=True, valid_on_relevant_date=True,
        authority_status_current=True, adverse_authority_search_complete=True,
        adverse_authority_found=False, requested_pinpoint="12",
        verified_pinpoint="12", source_text_sha256="a" * 64,
        source_url="https://www.nycourts.gov/reporter/3dseries/2024/example.htm",
    )
    values.update(overrides)
    return CitationEvidence(**values)


def test_proposition_gate_rejects_matched_citation_without_support():
    result = CitationFirewall().verify_for_proposition(
        _authority(), _evidence(proposition_support=PropositionSupport.NOT_ASSESSED)
    )
    assert not result.verified
    assert any("proposition support" in reason for reason in result.reasons)


def test_proposition_gate_requires_matching_pinpoint_and_source_hash():
    result = CitationFirewall().verify_for_proposition(
        _authority(), _evidence(verified_pinpoint="13", source_text_sha256="bad")
    )
    assert not result.verified
    assert any("pinpoints" in reason for reason in result.reasons)
    assert any("SHA-256" in reason for reason in result.reasons)


def test_proposition_gate_passes_only_when_both_firewalls_pass():
    assert CitationFirewall().verify_for_proposition(_authority(), _evidence()).verified



def test_proposition_gate_rejects_unregistered_or_nonprimary_pinpoint_source():
    result = CitationFirewall().verify_for_proposition(
        _authority(), _evidence(source_url="https://example.com/opinion")
    )
    assert not result.verified
    assert any("not registered" in reason for reason in result.reasons)



def test_research_workflow_proposition_lane_excludes_lookup_only_candidates():
    from nextlaw607.research import LegalResearchRequest, ResearchWorkflow

    result = ResearchWorkflow().evaluate_propositions(
        LegalResearchRequest("Does the rule apply?", "NY"),
        [(_authority(), _evidence(proposition_support=PropositionSupport.NOT_ASSESSED))],
    )
    assert not result.citable_authorities
    assert result.authorities[0].proposition_evidence is not None


def test_research_workflow_proposition_lane_exposes_only_fully_supported_authorities():
    from nextlaw607.research import LegalResearchRequest, ResearchWorkflow

    result = ResearchWorkflow().evaluate_propositions(
        LegalResearchRequest("Does the rule apply?", "NY"),
        [(_authority(), _evidence())],
    )
    assert len(result.citable_authorities) == 1
