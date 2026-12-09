"""
Automated tests for Firebase Authentication, Authorization, User Isolation,
and Personal Growth Profiles in VaaniAI.
"""

import pytest
import app as vaani_app
from services import auth_service
from services.rate_limiter import limiter


FAKE_TOKENS = {
    "token_alice": {
        "uid": "uid_alice_123",
        "email": "alice@example.com",
        "email_verified": True,
        "name": "Alice Devi",
        "picture": "https://example.com/alice.jpg",
        "provider": "google.com",
    },
    "token_bob": {
        "uid": "uid_bob_456",
        "email": "bob@example.com",
        "email_verified": True,
        "name": "Bob Sharma",
        "picture": "",
        "provider": "password",
    },
}


@pytest.fixture
def client(monkeypatch):
    """Provide an isolated Flask test client with mocked Firebase token verification."""
    # Reset in-memory store for deterministic tests
    limiter.reset()
    vaani_app.db_service.use_mongo = False
    vaani_app.db_service._attempts = []
    vaani_app.db_service._users = {}

    def fake_verify(token):
        if token in FAKE_TOKENS:
            return FAKE_TOKENS[token]
        raise ValueError("Invalid token")

    monkeypatch.setattr(auth_service, "verify_firebase_id_token", fake_verify)
    monkeypatch.setattr(vaani_app, "verify_firebase_id_token", fake_verify)

    vaani_app.app.config["TESTING"] = True
    with vaani_app.app.test_client() as c:
        yield c


def auth_headers(token_name):
    return {"Authorization": f"Bearer {token_name}"}


def test_public_routes_remain_accessible(client):
    assert client.get("/").status_code == 200
    assert client.get("/login").status_code == 200
    assert client.get("/api/health").status_code == 200
    assert client.get("/api/items").status_code == 200
    assert client.get("/api/sounds").status_code == 200


def test_protected_pages_redirect_when_unauthenticated(client):
    for path in ["/practice", "/free", "/dashboard", "/profile"]:
        resp = client.get(path)
        assert resp.status_code == 302
        assert "/login" in resp.headers["Location"]


def test_protected_apis_reject_unauthenticated_requests(client):
    assert client.get("/api/profile").status_code == 401
    assert client.put("/api/profile", json={"display_name": "Hacker"}).status_code == 401
    assert client.post("/api/analyze", data={"item_id": "pair_ta_ta"}).status_code == 401
    assert client.get("/api/progress").status_code == 401
    assert client.delete("/api/progress").status_code == 401
    assert client.get("/api/attempts/att_1").status_code == 401
    assert client.delete("/api/attempts/att_1").status_code == 401
    assert client.post("/api/free/transcribe").status_code == 401
    assert client.post("/api/free/identify", json={"heard_text": "त"}).status_code == 401
    assert client.post("/api/free/analyze", json={"heard_text": "त", "intended_text": "त"}).status_code == 401

    # Invalid bearer token is also rejected
    assert client.get("/api/profile", headers=auth_headers("bad_token")).status_code == 401


def test_session_login_creates_profile_and_allows_pages(client):
    # Invalid session token fails
    bad = client.post("/api/auth/session", json={"id_token": "invalid"})
    assert bad.status_code == 401

    # Valid Google OAuth token succeeds and sets session
    res = client.post(
        "/api/auth/session",
        headers=auth_headers("token_alice"),
        json={"id_token": "token_alice"},
    )
    assert res.status_code == 200
    body = res.get_json()
    assert body["success"] is True
    assert body["profile"]["uid"] == "uid_alice_123"
    assert body["profile"]["display_name"] == "Alice Devi"
    assert body["profile"]["auth_provider"] == "google.com"

    # Protected pages now render 200 OK
    for path in ["/practice", "/free", "/dashboard", "/profile"]:
        page_resp = client.get(path)
        assert page_resp.status_code == 200

    # Logout clears session and restores redirect guard
    logout_resp = client.post("/api/auth/logout")
    assert logout_resp.status_code == 200
    assert client.get("/profile").status_code == 302


def test_cross_user_isolation_and_spoof_prevention(client):
    # Alice logs in and runs an analysis, even attempting to spoof user_id=uid_bob_456
    client.post("/api/auth/session", headers=auth_headers("token_alice"), json={})
    analyze_resp = client.post(
        "/api/analyze",
        headers=auth_headers("token_alice"),
        data={"item_id": "pair_ta_ta", "user_id": "uid_bob_456", "force_demo": "true"},
    )
    assert analyze_resp.status_code == 200
    alice_attempt_id = analyze_resp.get_json()["attempt_id"]
    assert alice_attempt_id

    # Alice sees her 1 attempt
    alice_prog = client.get("/api/progress", headers=auth_headers("token_alice")).get_json()
    assert alice_prog["progress"]["total_attempts"] == 1

    # Bob sees 0 attempts (spoofed user_id was ignored)
    bob_prog = client.get("/api/progress", headers=auth_headers("token_bob")).get_json()
    assert bob_prog["progress"]["total_attempts"] == 0

    # Bob is forbidden from reading or deleting Alice's progress or attempt
    assert client.get("/api/progress/uid_alice_123", headers=auth_headers("token_bob")).status_code == 403
    assert client.delete("/api/progress/uid_alice_123", headers=auth_headers("token_bob")).status_code == 403
    assert client.get(f"/api/attempts/{alice_attempt_id}", headers=auth_headers("token_bob")).status_code == 403
    assert client.delete(f"/api/attempts/{alice_attempt_id}", headers=auth_headers("token_bob")).status_code == 403

    # Alice can read and delete her own attempt
    assert client.get(f"/api/attempts/{alice_attempt_id}", headers=auth_headers("token_alice")).status_code == 200
    assert client.delete(f"/api/attempts/{alice_attempt_id}", headers=auth_headers("token_alice")).status_code == 200
    alice_prog_after = client.get("/api/progress", headers=auth_headers("token_alice")).get_json()
    assert alice_prog_after["progress"]["total_attempts"] == 0


def test_profile_update_and_growth_tracking(client):
    # Alice submits 2 attempts to build growth metrics
    r1 = client.post(
        "/api/analyze",
        headers=auth_headers("token_alice"),
        data={"item_id": "pair_ta_ta", "force_demo": "true"},
    )
    r2 = client.post(
        "/api/analyze",
        headers=auth_headers("token_alice"),
        data={"item_id": "word_vidya", "force_demo": "true"},
    )
    assert r1.status_code == 200
    assert r2.status_code == 200

    # Update Alice's profile preferences
    upd = client.put(
        "/api/profile",
        headers=auth_headers("token_alice"),
        json={
            "display_name": "Acharya Alice",
            "daily_goal": 12,
            "preferred_language": "sanskrit",
            "level": "intermediate",
            "bio": "Mastering Paninian phonetics",
            "uid": "hacked_uid",  # should be ignored
        },
    )
    assert upd.status_code == 200
    upd_data = upd.get_json()
    assert upd_data["profile"]["uid"] == "uid_alice_123"
    assert upd_data["profile"]["display_name"] == "Acharya Alice"
    assert upd_data["profile"]["daily_goal"] == 12
    assert upd_data["profile"]["level"] == "intermediate"
    assert upd_data["growth"]["total_attempts"] == 2
    assert upd_data["growth"]["today_attempts"] == 2
    assert upd_data["growth"]["streak_days"] >= 1
    assert upd_data["growth"]["best_score"] >= upd_data["growth"]["average_score"]


def test_open_redirect_and_audio_token_path_traversal_blocked(client):
    login_page = client.get("/login?next=//evil.example.com")
    assert b"evil.example.com" not in login_page.data

    assert vaani_app._resolve_upload_token("../config.py") is None
    assert vaani_app._resolve_upload_token("..\\app.py") is None


def test_real_auth_service_validation_and_free_analyze_auth(client):
    with pytest.raises(ValueError):
        auth_service.verify_firebase_id_token("")
    with pytest.raises(ValueError):
        auth_service.verify_firebase_id_token("   ")

    # Authenticated Free Mode Pass 3 saves under verified user's uid
    resp = client.post(
        "/api/free/analyze",
        headers=auth_headers("token_bob"),
        json={"heard_text": "ॐ नमः शिवाय", "intended_text": "ॐ नमः शिवाय"},
    )
    assert resp.status_code == 200
    assert resp.get_json()["success"] is True
    bob_prog = client.get("/api/progress", headers=auth_headers("token_bob")).get_json()
    assert bob_prog["progress"]["total_attempts"] == 1
    assert bob_prog["progress"]["attempts"][0]["user_id"] == "uid_bob_456"
