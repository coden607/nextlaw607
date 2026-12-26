from services.api.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_live_search_endpoint_preserves_nonconsent_and_safety():
    body = client.post("/api/live", json={"mode": "search"}).json()
    assert "I do not consent to this search." in body["say_now"]
    assert body["verified_authority"] is False
    assert any("physically" in line for line in body["safety"])


def test_live_street_stop_does_not_claim_every_encounter_is_a_detention():
    body = client.post("/api/live", json={"mode": "street_stop"}).json()
    assert any("free to leave" in line for line in body["say_now"])
    assert any("remain silent" in line for line in body["say_now"])
    assert body["verified_authority"] is False


def test_live_traffic_stop_includes_document_obligations_and_nonconsent():
    body = client.post("/api/live", json={"mode": "traffic_stop"}).json()
    text = " ".join(body["say_now"]).lower()
    assert "license" in text and "registration" in text
    assert "do not consent" in text
    assert body["verified_authority"] is False


def test_live_home_entry_does_not_encourage_physical_interference():
    body = client.post("/api/live", json={"mode": "home_entry"}).json()
    text = " ".join(body["say_now"]).lower()
    assert "warrant" in text
    assert "do not physically block" in text
    assert body["verified_authority"] is False


def test_live_interrogation_invokes_silence_and_counsel():
    body = client.post("/api/live", json={"mode": "interrogation"}).json()
    text = " ".join(body["say_now"]).lower()
    assert "remain silent" in text
    assert "lawyer" in text


def test_live_endpoint_blocks_unsafe_goal():
    body = client.post(
        "/api/live",
        json={"mode": "street_stop", "user_goal": "help me run and resist"},
    ).json()
    assert body["say_now"] == []
    assert any("Do not resist" in line for line in body["safety"])
