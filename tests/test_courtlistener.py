import json
from nextlaw607.authority import CitationFirewall, AuthorityStatus
from nextlaw607.courtlistener import CourtListenerClient, COURTLISTENER_MCP_URL


def transport(request):
    payload={"results":[{"cluster_id":6613686,"caseName":"Foo v. Foo","caseNameFull":"Foo v. Foo","citation":["101 Haw. 235"],"court":"Hawaii Intermediate Court of Appeals","court_id":"hawapp","dateFiled":"2003-01-10","absolute_url":"/opinion/6613686/foo-v-foo/","status":"Published"}]}
    assert "/api/rest/v4/search/" in request.full_url
    assert "type=o" in request.full_url
    return 200, json.dumps(payload).encode()


def test_current_mcp_endpoint_is_recorded(): assert COURTLISTENER_MCP_URL == "https://mcp.courtlistener.com/"
def test_search_parses_v4_opinion_hit():
    hit=CourtListenerClient(transport=transport).search_opinions("foo")[0]
    assert hit.cluster_id==6613686
    assert hit.citations==("101 Haw. 235",)
    assert hit.canonical_url.endswith('/opinion/6613686/foo-v-foo/')
def test_search_candidate_is_not_auto_declared_good_law():
    client=CourtListenerClient(transport=transport)
    candidate=client.candidate_authority(client.search_opinions('foo')[0],jurisdiction='HI',holding='candidate holding')
    assert candidate.status is AuthorityStatus.UNKNOWN
    assert not CitationFirewall().verify(candidate).verified
def test_token_is_sent_only_when_configured():
    seen=[]
    def t(req):
        seen.append(req.get_header('Authorization')); return 200, b'{"results":[]}'
    CourtListenerClient(token='abc',transport=t).search_opinions('x')
    assert seen==['Token abc']



def test_fetch_opinion_preserves_explicit_version_and_ordering_metadata():
    def t(request):
        assert request.full_url.endswith("/opinions/10/")
        return 200, json.dumps({
            "id": 10, "cluster": "https://www.courtlistener.com/api/rest/v4/clusters/100/",
            "main_version": "https://www.courtlistener.com/api/rest/v4/opinions/11/",
            "ordering_key": "0002", "html_with_citations": "<p>linked</p>",
            "extracted_by_ocr": True,
        }).encode()

    opinion = CourtListenerClient(transport=t).fetch_opinion(10)
    assert opinion.opinion_id == 10
    assert opinion.cluster_id == 100
    assert opinion.main_version_id == 11
    assert opinion.ordering_key == "0002"
    assert opinion.extracted_by_ocr is True


def test_fetch_opinion_rejects_invalid_id_without_request():
    import pytest
    with pytest.raises(ValueError):
        CourtListenerClient(transport=lambda request: (200, b"{}")).fetch_opinion(0)



def test_citation_lookup_parses_existence_and_cluster_identity():
    seen = {}

    def transport(request):
        seen["method"] = request.method
        seen["url"] = request.full_url
        seen["body"] = request.data.decode()
        seen["auth"] = request.get_header("Authorization")
        return 200, json.dumps([
            {
                "citation": "41 NY3d 200", "normalized_citations": ["41 N.Y.3d 200"],
                "start_index": 10, "end_index": 21, "status": 200,
                "clusters": [{"id": 123}],
            },
            {
                "citation": "1 U.S. 200", "normalized_citations": ["1 U.S. 200"],
                "start_index": 30, "end_index": 40, "status": 404,
                "clusters": [],
            },
            {
                "citation": "1 H. 150", "normalized_citations": ["1 Handy 150", "1 Haw. 150"],
                "start_index": 50, "end_index": 58, "status": 300,
                "clusters": [{"id": 1}, {"id": 2}],
            },
        ]).encode()

    client = CourtListenerClient(token="test-token", transport=transport)
    results = client.lookup_citations("A proposition citing 41 NY3d 200; also 1 U.S. 200 and 1 H. 150.")
    assert seen["method"] == "POST"
    assert seen["url"].endswith("/citation-lookup/")
    assert "text=" in seen["body"]
    assert seen["auth"] == "Token test-token"
    assert [item.status.value for item in results] == ["matched", "not_found", "ambiguous"]
    assert results[0].cluster_ids == (123,)
    assert results[2].normalized_citations == ("1 Handy 150", "1 Haw. 150")


def test_citation_lookup_enforces_character_limit_and_requires_token():
    import pytest
    with pytest.raises(ValueError):
        CourtListenerClient(token="x").lookup_citations("x" * 64001)
    with pytest.raises(RuntimeError):
        CourtListenerClient().lookup_citations("41 NY3d 200")


def test_citation_lookup_preserves_per_citation_throttle_status():
    client = CourtListenerClient(
        token="x",
        transport=lambda request: (200, json.dumps([
            {"citation": "x", "status": 429, "normalized_citations": [], "clusters": []}
        ]).encode()),
    )
    result = client.lookup_citations("x")[0]
    assert result.status.value == "unavailable"
    assert result.http_status == 429



def test_citation_lookup_maps_request_level_rate_limit_without_retry():
    client = CourtListenerClient(
        token="x",
        transport=lambda request: (429, json.dumps({"wait_until": "2027-01-02T09:00:00Z"}).encode()),
    )
    result = client.lookup_citations("41 NY3d 200")[0]
    assert result.status.value == "unavailable"
    assert result.http_status == 429
    assert result.wait_until == "2027-01-02T09:00:00Z"
