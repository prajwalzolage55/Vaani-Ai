"""
Automated tests for Firebase Bearer Authentication, Authorization, User Isolation,
and Personal Growth Profiles in the VaaniAI FastAPI backend.
"""

import importlib
from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

import main as vaani_main
from services import auth_service
from services.rate_limiter import limiter

db_service_mod = importlib.import_module("services.db_service")
db_service = vaani_main.db_service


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
    """Provide an isolated FastAPI TestClient with mocked Firebase token verification."""
    limiter.reset()
    vaani_main.db_service.use_supabase = False
    vaani_main.db_service._attempts = []
    vaani_main.db_service._users = {}

    def fake_verify(token):
        if token in FAKE_TOKENS:
            return FAKE_TOKENS[token]
        raise ValueError("Invalid token")

    monkeypatch.setattr(auth_service, "verify_firebase_id_token", fake_verify)

    with TestClient(vaani_main.app) as c:
        yield c


def auth_headers(token_name):
    return {"Authorization": f"Bearer {token_name}"}


def test_public_routes_remain_accessible(client):
    assert client.get("/api/health").status_code == 200
    assert client.get("/api/items").status_code == 200
    assert client.get("/api/sounds").status_code == 200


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

    assert client.get("/api/profile", headers=auth_headers("bad_token")).status_code == 401


def test_profile_auto_creation_with_google_token(client):
    res = client.get("/api/profile", headers=auth_headers("token_alice"))
    assert res.status_code == 200
    body = res.get_json() if hasattr(res, "get_json") else res.json()
    assert body["success"] is True
    assert body["profile"]["uid"] == "uid_alice_123"
    assert body["profile"]["display_name"] == "Alice Devi"
    assert body["profile"]["auth_provider"] == "google.com"


def test_cross_user_isolation_and_spoof_prevention(client):
    analyze_resp = client.post(
        "/api/analyze",
        headers=auth_headers("token_alice"),
        data={"item_id": "pair_ta_ta", "user_id": "uid_bob_456", "force_demo": "true"},
    )
    assert analyze_resp.status_code == 200
    alice_attempt_id = analyze_resp.json()["attempt_id"]
    assert alice_attempt_id

    alice_prog = client.get("/api/progress", headers=auth_headers("token_alice")).json()
    assert alice_prog["progress"]["total_attempts"] == 1

    bob_prog = client.get("/api/progress", headers=auth_headers("token_bob")).json()
    assert bob_prog["progress"]["total_attempts"] == 0

    assert client.get("/api/progress/uid_alice_123", headers=auth_headers("token_bob")).status_code == 403
    assert client.delete("/api/progress/uid_alice_123", headers=auth_headers("token_bob")).status_code == 403
    assert client.get(f"/api/attempts/{alice_attempt_id}", headers=auth_headers("token_bob")).status_code == 403
    assert client.delete(f"/api/attempts/{alice_attempt_id}", headers=auth_headers("token_bob")).status_code == 403

    assert client.get(f"/api/attempts/{alice_attempt_id}", headers=auth_headers("token_alice")).status_code == 200
    assert client.delete(f"/api/attempts/{alice_attempt_id}", headers=auth_headers("token_alice")).status_code == 200
    alice_prog_after = client.get("/api/progress", headers=auth_headers("token_alice")).json()
    assert alice_prog_after["progress"]["total_attempts"] == 0


def test_profile_update_and_growth_tracking(client):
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

    upd = client.put(
        "/api/profile",
        headers=auth_headers("token_alice"),
        json={
            "display_name": "Acharya Alice",
            "daily_goal": 12,
            "preferred_language": "sanskrit",
            "level": "intermediate",
            "bio": "Mastering Paninian phonetics",
            "uid": "hacked_uid",
        },
    )
    assert upd.status_code == 200
    upd_data = upd.json()
    assert upd_data["profile"]["uid"] == "uid_alice_123"
    assert upd_data["profile"]["display_name"] == "Acharya Alice"
    assert upd_data["profile"]["daily_goal"] == 12
    assert upd_data["profile"]["level"] == "intermediate"
    assert upd_data["growth"]["total_attempts"] == 2
    assert upd_data["growth"]["today_attempts"] == 2
    assert upd_data["growth"]["streak_days"] >= 1
    assert upd_data["growth"]["best_score"] >= upd_data["growth"]["average_score"]


def test_timezone_preference_controls_streak_and_today_goal(client, monkeypatch):
    # 20:30 UTC = 02:00 IST the next day: same UTC evening spans two IST dates.
    class FrozenDatetime(datetime):
        @classmethod
        def now(cls, tz=None):
            fixed = datetime(2026, 3, 5, 20, 30, tzinfo=timezone.utc)
            return fixed.astimezone(tz) if tz else fixed

    monkeypatch.setattr(db_service_mod, "datetime", FrozenDatetime)

    client.post("/api/profile", headers=auth_headers("token_alice"), json={"timezone": "Asia/Kolkata"})
    db_service._attempts = [
        {"user_id": "uid_alice_123", "score": 80, "created_at": "2026-03-05T18:00:00Z"},
        {"user_id": "uid_alice_123", "score": 85, "created_at": "2026-03-05T19:30:00Z"},
        {"user_id": "uid_alice_123", "score": 90, "created_at": "2026-03-05T20:00:00Z"},
    ]

    ist = client.get("/api/profile", headers=auth_headers("token_alice")).json()
    assert ist["profile"]["timezone"] == "Asia/Kolkata"
    assert ist["growth"]["today_attempts"] == 2
    assert ist["growth"]["streak_days"] == 2

    offset = client.put(
        "/api/profile",
        headers=auth_headers("token_alice"),
        json={"timezone": "+00:00"},
    ).json()
    assert offset["profile"]["timezone"] == "+00:00"
    assert offset["growth"]["today_attempts"] == 3
    assert offset["growth"]["streak_days"] == 1

    bad = client.put(
        "/api/profile",
        headers=auth_headers("token_alice"),
        json={"timezone": "Not/A_Real_Zone; DROP TABLE users"},
    ).json()
    assert bad["profile"]["timezone"] == "+00:00"


def test_real_auth_service_validation_without_mock(monkeypatch):
    with pytest.raises(ValueError, match="Missing"):
        auth_service.verify_firebase_id_token("")
    with pytest.raises(ValueError, match="Empty"):
        auth_service.verify_firebase_id_token("   ")
    monkeypatch.setattr(auth_service.Config, "FIREBASE_PROJECT_ID", "")
    with pytest.raises(ValueError, match="FIREBASE_PROJECT_ID"):
        auth_service.verify_firebase_id_token("fake.jwt.token")


def test_real_auth_service_validation_and_free_analyze_auth(client):
    assert vaani_main._resolve_upload_token("../config.py") is None
    assert vaani_main._resolve_upload_token("..\\main.py") is None

    resp = client.post(
        "/api/free/analyze",
        headers=auth_headers("token_bob"),
        json={"heard_text": "ॐ नमः शिवाय", "intended_text": "ॐ नमः शिवाय"},
    )
    assert resp.status_code == 200
    assert resp.json()["success"] is True
    bob_prog = client.get("/api/progress", headers=auth_headers("token_bob")).json()
    assert bob_prog["progress"]["total_attempts"] == 1
    assert bob_prog["progress"]["attempts"][0]["user_id"] == "uid_bob_456"
