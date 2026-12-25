"""
Security, Data Integrity, Phonetics, and FastAPI Regression Tests for VaaniAI Backend.
"""

import importlib
import io
import os
import time
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import main as vaani_main
from config import BASE_DIR, Config
from services import auth_service
from services.phonetics_service import PhoneticsService
from services.free_mode_service import analyze_free_mode
from services.rate_limiter import limiter

gemini_mod = importlib.import_module("services.gemini_service")


FAKE_USER = {
    "uid": "uid_tester_1",
    "email": "tester@example.com",
    "email_verified": True,
    "name": "Tester",
    "picture": "",
    "provider": "password",
}


@pytest.fixture
def client(monkeypatch):
    limiter.reset()
    vaani_main.db_service.use_supabase = False
    vaani_main.db_service._attempts = []
    vaani_main.db_service._users = {}

    def fake_verify(token):
        if token == "valid_token":
            return FAKE_USER
        raise ValueError("Invalid token")

    monkeypatch.setattr(auth_service, "verify_firebase_id_token", fake_verify)

    with TestClient(vaani_main.app) as c:
        yield c


def auth_headers():
    return {"Authorization": "Bearer valid_token"}


def test_security_defaults_and_secret_key():
    assert Config.DEBUG is False
    assert Config.SECRET_KEY
    assert Config.SECRET_KEY != "vaaniai-panini-shiksha-secret-key-2026"
    assert (BASE_DIR / "Dockerfile").exists()


def test_audio_extension_enforcement_and_cleanup(client):
    r_bad = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={"item_id": "pair_ta_ta", "force_demo": "true"},
        files={"audio": ("evil.exe", io.BytesIO(b"MZ_fake_exe"), "application/octet-stream")},
    )
    assert r_bad.status_code == 400
    assert "Unsupported audio format" in r_bad.json()["error"]

    r_bad_free = client.post(
        "/api/free/transcribe",
        headers=auth_headers(),
        files={"audio": ("payload.html", io.BytesIO(b"html"), "text/html")},
    )
    assert r_bad_free.status_code == 400

    upload_dir = Path(Config.UPLOAD_FOLDER)
    before_files = set(p.name for p in upload_dir.iterdir())
    r_ok = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={"item_id": "pair_ta_ta", "force_demo": "true"},
        files={"audio": ("voice.webm", io.BytesIO(b"RIFF....WAVEfmt "), "audio/webm")},
    )
    assert r_ok.status_code == 200
    after_files = set(p.name for p in upload_dir.iterdir())
    assert after_files == before_files


def test_cleanup_helper_removes_wav_and_expired_free_files():
    upload_dir = Path(Config.UPLOAD_FOLDER)
    webm = upload_dir / "free_test_cleanup_dummy.webm"
    wav = upload_dir / "free_test_cleanup_dummy.wav"
    webm.write_bytes(b"123")
    wav.write_bytes(b"456")

    vaani_main._cleanup_audio_files(webm)
    assert not webm.exists()
    assert not wav.exists()

    stale = upload_dir / "free_stale_unit.webm"
    fresh = upload_dir / "free_fresh_unit.webm"
    stale.write_bytes(b"old")
    fresh.write_bytes(b"new")
    old_time = time.time() - 3600
    os.utime(stale, (old_time, old_time))

    try:
        vaani_main._cleanup_expired_free_uploads(max_age_seconds=1800)
        assert not stale.exists()
        assert fresh.exists()
    finally:
        if fresh.exists():
            os.remove(fresh)


def test_audio_token_strict_resolution_and_ownership():
    upload_dir = Path(Config.UPLOAD_FOLDER)
    non_free = upload_dir / "regular_temp.webm"
    valid_free = upload_dir / "free_valid_unit.webm"
    alice_tag = vaani_main._uid_tag("uid_alice")
    alice_file = upload_dir / f"free_{alice_tag}_abc_speech.webm"
    non_free.write_bytes(b"abc")
    valid_free.write_bytes(b"def")
    alice_file.write_bytes(b"audio")

    try:
        assert vaani_main._resolve_upload_token("../config.py") is None
        assert vaani_main._resolve_upload_token("..\\main.py") is None
        assert vaani_main._resolve_upload_token("regular_temp.webm") is None
        assert vaani_main._resolve_upload_token("free_missing.webm") is None
        assert vaani_main._resolve_upload_token("free_valid_unit.webm") == valid_free.resolve()
        assert vaani_main._resolve_upload_token(alice_file.name, uid="uid_alice") == alice_file.resolve()
        assert vaani_main._resolve_upload_token(alice_file.name, uid="uid_bob") is None
    finally:
        for p in (non_free, valid_free, alice_file):
            if p.exists():
                os.remove(p)


def test_error_responses_do_not_leak_internal_exceptions(client, monkeypatch):
    def boom(*args, **kwargs):
        raise RuntimeError("SECRET_INTERNAL_DB_URI_LEAK")

    monkeypatch.setattr(vaani_main.db_service, "get_items", boom)
    res = client.get("/api/items")
    assert res.status_code == 500
    assert "SECRET_INTERNAL_DB_URI_LEAK" not in res.text
    assert "details" not in res.json()


def test_missing_sounds_added_and_va_sthana_fixed():
    all_symbols = {s["symbol"] for s in vaani_main.db_service.get_all_sounds()}
    required = ["ॠ", "ऌ", "अं", "अः", "ं", "ः", "ँ", "ॐ", "क्ष", "त्र", "ज्ञ", "श्र"]
    for sym in required:
        assert sym in all_symbols, f"{sym} missing from sounds.json"

    va_cmp = PhoneticsService.compare_sounds("व", "व")
    assert va_cmp["expected_sutra"]
    assert "Dantoṣṭhya" in va_cmp["expected_sthana_name"]

    om_cmp = PhoneticsService.compare_sounds("ॐ", "ॐ")
    assert om_cmp["expected_sthana_name"]
    assert "()" not in om_cmp["corrective_tip"]


def test_free_mode_high_score_with_error_does_not_claim_perfection():
    res = analyze_free_mode("ॐ भूर्बुवः स्वः", "ॐ भूर्भुवः स्वः")
    assert res["error_count"] == 1
    assert "excellently matches" not in res["tip"].lower()
    assert "Primary deviation" in res["tip"]


def test_valid_fallback_models_and_hindi_items_and_seed(client):
    for invalid_name in ("gemini-3.5-flash", "gemini-3.8-flash"):
        assert invalid_name not in gemini_mod.FALLBACK_MODELS

    hi_res = client.get("/api/items?language=hindi")
    assert hi_res.status_code == 200
    assert hi_res.json()["count"] >= 4

    hi_analyze = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={"item_id": "hi_word_bharat", "force_demo": "true"},
    )
    assert hi_analyze.status_code == 200
    assert len(hi_analyze.json()["errors"]) == 1
    assert (BASE_DIR / "seed" / "seed.py").exists()


def test_cors_restriction_and_security_headers(client):
    evil_resp = client.get("/api/items", headers={"Origin": "https://evil.example.com"})
    assert evil_resp.headers.get("Access-Control-Allow-Origin") is None

    ok_resp = client.get("/api/items", headers={"Origin": "http://localhost:3000"})
    assert ok_resp.headers.get("Access-Control-Allow-Origin") == "http://localhost:3000"

    assert ok_resp.headers.get("X-Content-Type-Options") == "nosniff"
    assert ok_resp.headers.get("X-Frame-Options") == "SAMEORIGIN"
    assert ok_resp.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    assert "microphone=(self)" in ok_resp.headers.get("Permissions-Policy", "")


def test_rate_limiting_blocks_abuse(client):
    for _ in range(20):
        resp = client.post(
            "/api/analyze",
            headers=auth_headers(),
            data={"item_id": "pair_ta_ta", "force_demo": "true"},
        )
        assert resp.status_code == 200

    blocked = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={"item_id": "pair_ta_ta", "force_demo": "true"},
    )
    assert blocked.status_code == 429
    assert blocked.headers.get("Retry-After") is not None
    assert blocked.json()["code"] == "RATE_LIMITED"


def test_free_mode_demo_fallback_and_pass2_no_audio_reupload(client, monkeypatch):
    p1 = client.post(
        "/api/free/transcribe",
        headers=auth_headers(),
        data={"force_demo": "true"},
    )
    assert p1.status_code == 200
    p1_json = p1.json()
    assert p1_json["success"] is True
    assert p1_json["heard_text"]

    captured = {}

    def fake_identify(heard_text, audio_path=None, is_demo_requested=False):
        captured["heard_text"] = heard_text
        captured["audio_path"] = audio_path
        return {"source": "Test", "standard_text": heard_text}

    monkeypatch.setattr(vaani_main.gemini_service, "identify_shloka", fake_identify)
    p2 = client.post(
        "/api/free/identify",
        headers=auth_headers(),
        json={"heard_text": p1_json["heard_text"], "audio_token": "free_dummy.webm"},
    )
    assert p2.status_code == 200
    assert captured["audio_path"] is None


def test_requirements_dead_seed_and_supabase_rate_limiter(monkeypatch):
    reqs = (BASE_DIR / "requirements.txt").read_text(encoding="utf-8").lower()
    for pkg in ("fastapi", "uvicorn", "python-multipart", "google-auth", "requests"):
        assert pkg in reqs
    assert "pymongo" not in reqs
    dev_reqs = (BASE_DIR / "requirements-dev.txt").read_text(encoding="utf-8").lower()
    assert "pytest" in dev_reqs
    assert "httpx" in dev_reqs

    fresh_db = vaani_main.db_service
    fresh_db._users.clear()
    fresh_db._load_local_seeds()
    assert "student_demo" not in fresh_db._users

    class FakeSupabaseResponse:
        def __init__(self, status_code, body):
            self.status_code = status_code
            self.text = ""
            self._body = body

        def json(self):
            return self._body

    class FakeSupabaseClient:
        def __init__(self):
            self.counts = {}
            self.rpc_calls = []

        def rpc(self, fn_name, payload):
            assert fn_name == "increment_rate_limit"
            self.rpc_calls.append(payload)
            bid = payload["p_bucket_id"]
            self.counts[bid] = self.counts.get(bid, 0) + 1
            return FakeSupabaseResponse(200, self.counts[bid])

    fake_client = FakeSupabaseClient()
    monkeypatch.setattr(vaani_main.db_service, "use_supabase", True)
    monkeypatch.setattr(vaani_main.db_service, "client", fake_client)
    limiter.reset()

    allowed1, _ = limiter.is_allowed("analyze:uid_1", limit=2, window_seconds=60)
    allowed2, _ = limiter.is_allowed("analyze:uid_1", limit=2, window_seconds=60)
    allowed3, retry = limiter.is_allowed("analyze:uid_1", limit=2, window_seconds=60)
    assert allowed1 is True
    assert allowed2 is True
    assert allowed3 is False
    assert retry >= 1
    assert len(fake_client.rpc_calls) == 3


def test_supabase_row_mapping_and_crud(monkeypatch):
    """Verify PostgREST rows keep the legacy JSON shape expected by the frontend."""
    from services.db_service import DatabaseService

    class FakeResp:
        def __init__(self, status_code, body):
            self.status_code = status_code
            self.text = ""
            self._body = body

        @property
        def ok(self):
            return 200 <= self.status_code < 400

        def raise_for_status(self):
            if self.status_code >= 400:
                raise RuntimeError(f"HTTP {self.status_code}")

        def json(self):
            return self._body

    class FakeClient:
        def __init__(self):
            self.calls = []

        def request(self, method, table, *, params=None, json_body=None, extra_headers=None, timeout=4):
            self.calls.append((method, table, params, json_body))
            if method == "GET" and table == "attempts":
                return FakeResp(200, [{"id": "uuid-1", "user_id": "u1", "score": 90, "errors": [], "created_at": "2026-12-25T00:00:00Z"}])
            if method == "POST" and table == "attempts":
                return FakeResp(201, [{"id": "uuid-new", "user_id": "u1", "score": 90, "errors": [], "created_at": "2026-12-25T00:00:00Z"}])
            if method == "GET" and table == "translations":
                return FakeResp(200, [{"id": "tr-uuid", "user_id": "u1", "source_text": "Hi", "translated_text": "नमस्ते"}])
            return FakeResp(200, [])

    fake = FakeClient()
    svc = DatabaseService()
    monkeypatch.setattr(svc, "client", fake)
    monkeypatch.setattr(svc, "use_supabase", True)

    progress = svc.get_user_progress("u1")
    assert progress["total_attempts"] == 1
    assert progress["attempts"][0]["_id"] == "uuid-1"
    assert "id" not in progress["attempts"][0]

    saved = svc.save_attempt("u1", "item_1", 90, [])
    assert saved["_id"] == "uuid-new"

    history = svc.get_translation_history("u1")
    assert history[0]["_id"] == "tr-uuid"
    assert history[0]["translated_text"] == "नमस्ते"

    # Confirm limit(200) is requested on progress
    progress_calls = [c for c in fake.calls if c[0] == "GET" and c[1] == "attempts"]
    assert progress_calls[-1][2]["limit"] == 200


def test_supabase_client_key_headers():
    """New sb_secret_ keys use apikey only; legacy JWT keys also send Bearer."""
    from services.db_service import SupabaseClient

    secret_client = SupabaseClient("https://example.supabase.co", "sb_secret_test_value")
    assert secret_client.headers["apikey"] == "sb_secret_test_value"
    assert "Authorization" not in secret_client.headers
    assert secret_client.session.headers.get("Authorization") is None
    assert secret_client.session.headers.get("apikey") == "sb_secret_test_value"

    legacy_client = SupabaseClient("https://example.supabase.co", "eyJhbGciOiJIUzI1NiJ9.test")
    assert legacy_client.headers["apikey"] == "eyJhbGciOiJIUzI1NiJ9.test"
    assert legacy_client.headers["Authorization"] == "Bearer eyJhbGciOiJIUzI1NiJ9.test"
