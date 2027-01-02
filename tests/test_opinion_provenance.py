from io import StringIO

from nextlaw607.opinion_provenance import (
    CitationEvidence, CitationExistence, ContentSelectionStatus,
    OpinionContentRecord, OpinionRecord, OpinionVersionStatus,
    PinpointFidelity, PropositionSupport, evaluate_citation_evidence,
    read_opinion_csv, read_opinion_contents_csv, order_cluster_opinions, resolve_main_version, select_opinion_text,
)


def _opinion(**overrides):
    values = {"id": 10, "cluster_id": 100, "html_with_citations": "<p>Opinion</p>"}
    values.update(overrides)
    return OpinionRecord.from_mapping(values)


def _content(**overrides):
    values = {
        "id": 1, "opinion_id": 10, "source": "court_scan",
        "extraction_type": "ocr", "is_main_version": "true",
        "content": "Opinion page 1", "sha1": "abc", "page_count": "4",
    }
    values.update(overrides)
    return OpinionContentRecord.from_mapping(values)


def test_bulk_opinion_schema_absence_does_not_invent_version_relationship():
    result = resolve_main_version([_opinion()], 10)
    assert result.status is OpinionVersionStatus.NO_BULK_RELATIONSHIP_FIELD
    assert not result.resolved


def test_explicit_api_main_version_relationship_resolves():
    old = _opinion(id=10, main_version="https://www.courtlistener.com/api/rest/v4/opinions/11/")
    main = _opinion(id=11)
    result = resolve_main_version([old, main], 10)
    assert result.resolved and result.main_version_id == 11


def test_missing_main_version_target_is_unresolved():
    result = resolve_main_version([_opinion(main_version_id=99)], 10)
    assert result.status is OpinionVersionStatus.TARGET_MISSING


def test_self_referential_version_is_rejected():
    result = resolve_main_version([_opinion(main_version_id=10)], 10)
    assert result.status is OpinionVersionStatus.SELF_REFERENCE


def test_content_main_flag_selects_source_text_but_not_opinion_version():
    opinion = _opinion()
    selected = select_opinion_text(opinion, [_content()])
    assert selected.status is ContentSelectionStatus.EXPLICIT_MAIN_CONTENT
    assert selected.source_selection_verified
    assert resolve_main_version([opinion], 10).status is OpinionVersionStatus.NO_BULK_RELATIONSHIP_FIELD


def test_multiple_main_content_sources_are_ambiguous_not_arbitrarily_selected():
    selected = select_opinion_text(_opinion(), [_content(), _content(id=2, source="scraper")])
    assert selected.status is ContentSelectionStatus.AMBIGUOUS_MAIN_CONTENT
    assert selected.text is None


def test_html_with_citations_is_preferred_to_plain_text_fallback():
    opinion = _opinion(html_with_citations="<p>linked citations</p>", plain_text="plain")
    selected = select_opinion_text(opinion, [])
    assert selected.text == "<p>linked citations</p>"
    assert selected.source == "opinion.html_with_citations"


def test_single_non_main_content_source_is_not_claimed_as_verified_main_source():
    opinion = _opinion(html_with_citations=None)
    selected = select_opinion_text(opinion, [_content(is_main_version="false")])
    assert selected.status is ContentSelectionStatus.SINGLE_SOURCE_UNCONFIRMED
    assert not selected.source_selection_verified


def test_citation_lookup_match_does_not_establish_proposition_support():
    evidence = CitationEvidence(
        CitationExistence.MATCHED, PinpointFidelity.VERIFIED,
        PropositionSupport.NOT_ASSESSED, 10, True, None, None,
        True, True, True, True, False,
        "12", "12", "a" * 64, "https://www.nycourts.gov/reporter/3dseries/2024/example.htm",
    )
    decision = evaluate_citation_evidence(evidence)
    assert not decision.citeable
    assert any("proposition support" in reason for reason in decision.reasons)


def test_adverse_authority_and_temporal_gaps_fail_closed():
    evidence = CitationEvidence(
        CitationExistence.MATCHED, PinpointFidelity.VERIFIED,
        PropositionSupport.SUPPORTED, 10, True, "The court held ...",
        "The passage directly supports the proposition.", True, False,
        True, False, None,
    )
    decision = evaluate_citation_evidence(evidence)
    assert not decision.citeable
    assert any("temporal validity" in reason for reason in decision.reasons)
    assert any("adverse-authority" in reason for reason in decision.reasons)


def test_complete_independently_assessed_evidence_passes_integrity_gate():
    evidence = CitationEvidence(
        CitationExistence.MATCHED, PinpointFidelity.VERIFIED,
        PropositionSupport.SUPPORTED, 10, True, "The court held ...",
        "The passage directly supports the proposition.", True, True,
        True, True, False,
        "12", "12", "a" * 64, "https://www.nycourts.gov/reporter/3dseries/2024/example.htm",
    )
    assert evaluate_citation_evidence(evidence).citeable



def test_current_bulk_fields_resolve_opinion_version_and_preserve_order():
    old = _opinion(main_version_id="11", ordering_key="0001")
    main = _opinion(id=11, ordering_key="0002")
    assert old.main_version_id == 11
    assert old.ordering_key == "0001"
    result = resolve_main_version([old, main], 10)
    assert result.resolved
    assert result.main_version_id == 11



def test_streaming_bulk_readers_parse_current_and_older_opinion_schemas():
    old_dump = StringIO("id,cluster_id,plain_text\n10,100,Old snapshot\n")
    old = list(read_opinion_csv(old_dump))
    assert old[0].main_version_id is None
    assert old[0].ordering_key is None

    current_dump = StringIO("id,cluster_id,main_version_id,ordering_key\n10,100,11,0001\n")
    current = list(read_opinion_csv(current_dump))
    assert current[0].main_version_id == 11
    assert current[0].ordering_key == "0001"


def test_streaming_opinion_contents_reader_preserves_source_rows():
    dump = StringIO("id,opinion_id,source,extraction_type,is_main_version,content\n1,10,scan,ocr,true,Text A\n2,10,scraper,html,false,Text B\n")
    rows = list(read_opinion_contents_csv(dump))
    assert len(rows) == 2
    assert [row.is_main_version for row in rows] == [True, False]



def test_ordering_uses_only_complete_unique_source_keys():
    first = _opinion(id=10, ordering_key="0002")
    second = _opinion(id=11, ordering_key="0001")
    result = order_cluster_opinions([first, second])
    assert result.ordered
    assert [row.opinion_id for row in result.opinions] == [11, 10]


def test_missing_or_duplicate_ordering_keys_abstain_without_reordering():
    first = _opinion(id=10, ordering_key="0001")
    second = _opinion(id=11)
    incomplete = order_cluster_opinions([first, second])
    assert not incomplete.ordered
    assert [row.opinion_id for row in incomplete.opinions] == [10, 11]

    duplicate = order_cluster_opinions([first, _opinion(id=12, ordering_key="0001")])
    assert duplicate.status.value == "duplicate_keys"



def test_identified_adverse_authority_requires_review_and_documented_resolution():
    unresolved = CitationEvidence(
        CitationExistence.MATCHED, PinpointFidelity.VERIFIED,
        PropositionSupport.SUPPORTED, 10, True, "The court held ...",
        "The passage supports the proposition.", True, True, True, True, True,
        "12", "12", "a" * 64, "https://www.nycourts.gov/reporter/3dseries/2024/example.htm",
    )
    assert not evaluate_citation_evidence(unresolved).citeable

    reviewed = CitationEvidence(
        CitationExistence.MATCHED, PinpointFidelity.VERIFIED,
        PropositionSupport.SUPPORTED, 10, True, "The court held ...",
        "The passage supports the proposition after considering later treatment.",
        True, True, True, True, True,
        "12", "12", "a" * 64, "https://www.nycourts.gov/reporter/3dseries/2024/example.htm",
        True, "distinguished",
    )
    assert evaluate_citation_evidence(reviewed).citeable
