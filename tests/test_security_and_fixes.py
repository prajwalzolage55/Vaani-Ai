"""
Security, Data Integrity, Phonetics, and Bug-Fix Regression Tests for VaaniAI.
"""

import importlib
import io
import os
import re
import time
from pathlib import Path
import pytest

import app as vaani_app
from config import Config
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
    vaani_app.db_service.use_mongo = False
    vaani_app.db_service._attempts = []
    vaani_app.db_service._users = {}

    def fake_verify(token):
        if token == "valid_token":
            return FAKE_USER
        raise ValueError("Invalid token")

    monkeypatch.setattr(auth_service, "verify_firebase_id_token", fake_verify)
    monkeypatch.setattr(vaani_app, "verify_firebase_id_token", fake_verify)

    vaani_app.app.config["TESTING"] = True
    with vaani_app.app.test_client() as c:
        yield c


def auth_headers():
    return {"Authorization": "Bearer valid_token"}


def test_security_defaults_and_secret_key():
    assert Config.DEBUG is False
    assert Config.SECRET_KEY
    assert Config.SECRET_KEY != "vaaniai-panini-shiksha-secret-key-2026"


def test_audio_extension_enforcement_and_cleanup(client):
    # Disallowed extension rejected on /api/analyze
    r_bad = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={
            "item_id": "pair_ta_ta",
            "force_demo": "true",
            "audio": (io.BytesIO(b"MZ_fake_exe"), "evil.exe"),
        },
        content_type="multipart/form-data",
    )
    assert r_bad.status_code == 400
    assert "Unsupported audio format" in r_bad.get_json()["error"]

    # Disallowed extension rejected on /api/free/transcribe
    r_bad_free = client.post(
        "/api/free/transcribe",
        headers=auth_headers(),
        data={"audio": (io.BytesIO(b"html"), "payload.html")},
        content_type="multipart/form-data",
    )
    assert r_bad_free.status_code == 400

    # Allowed extension accepted on /api/analyze and cleaned up (including .wav sibling)
    upload_dir = Path(Config.UPLOAD_FOLDER)
    before_files = set(p.name for p in upload_dir.iterdir())
    r_ok = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={
            "item_id": "pair_ta_ta",
            "force_demo": "true",
            "audio": (io.BytesIO(b"RIFF....WAVEfmt "), "voice.webm"),
        },
        content_type="multipart/form-data",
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

    vaani_app._cleanup_audio_files(webm)
    assert not webm.exists()
    assert not wav.exists()

    # Stale vs fresh free_* expiration
    stale = upload_dir / "free_stale_unit.webm"
    fresh = upload_dir / "free_fresh_unit.webm"
    stale.write_bytes(b"old")
    fresh.write_bytes(b"new")
    old_time = time.time() - 3600
    os.utime(stale, (old_time, old_time))

    try:
        vaani_app._cleanup_expired_free_uploads(max_age_seconds=1800)
        assert not stale.exists()
        assert fresh.exists()
    finally:
        if fresh.exists():
            os.remove(fresh)


def test_audio_token_strict_resolution():
    upload_dir = Path(Config.UPLOAD_FOLDER)
    non_free = upload_dir / "regular_temp.webm"
    valid_free = upload_dir / "free_valid_unit.webm"
    non_free.write_bytes(b"abc")
    valid_free.write_bytes(b"def")

    try:
        assert vaani_app._resolve_upload_token("../config.py") is None
        assert vaani_app._resolve_upload_token("..\\app.py") is None
        assert vaani_app._resolve_upload_token("regular_temp.webm") is None
        assert vaani_app._resolve_upload_token("free_missing.webm") is None
        resolved = vaani_app._resolve_upload_token("free_valid_unit.webm")
        assert resolved == valid_free.resolve()
    finally:
        for p in (non_free, valid_free):
            if p.exists():
                os.remove(p)


def test_error_responses_do_not_leak_internal_exceptions(client, monkeypatch):
    def boom(*args, **kwargs):
        raise RuntimeError("SECRET_INTERNAL_DB_URI_LEAK")

    monkeypatch.setattr(vaani_app.db_service, "get_items", boom)
    res = client.get("/api/items")
    assert res.status_code == 500
    text = res.get_data(as_text=True)
    assert "SECRET_INTERNAL_DB_URI_LEAK" not in text
    assert "details" not in res.get_json()


def test_missing_sounds_added_and_va_sthana_fixed():
    all_symbols = {s["symbol"] for s in vaani_app.db_service.get_all_sounds()}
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


def test_valid_fallback_models_and_hindi_items_and_assets(client):
    for invalid_name in ("gemini-3.5-flash", "gemini-3.8-flash"):
        assert invalid_name not in gemini_mod.FALLBACK_MODELS

    hi_res = client.get("/api/items?language=hindi")
    assert hi_res.status_code == 200
    assert hi_res.get_json()["count"] >= 4

    hi_analyze = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={"item_id": "hi_word_bharat", "force_demo": "true"},
    )
    assert hi_analyze.status_code == 200
    assert len(hi_analyze.get_json()["errors"]) == 1

    assert Path("seed/seed.py").exists()
    assert not Path("static/images/logo.png").exists()


def test_cors_restriction_and_security_headers(client):
    # Evil external origin must not receive Access-Control-Allow-Origin
    evil_resp = client.get("/api/items", headers={"Origin": "https://evil.example.com"})
    assert evil_resp.headers.get("Access-Control-Allow-Origin") is None

    # Allowed origin receives Access-Control-Allow-Origin
    ok_resp = client.get("/api/items", headers={"Origin": "http://localhost:5000"})
    assert ok_resp.headers.get("Access-Control-Allow-Origin") == "http://localhost:5000"

    # Security headers present on responses
    assert ok_resp.headers.get("X-Content-Type-Options") == "nosniff"
    assert ok_resp.headers.get("X-Frame-Options") == "SAMEORIGIN"
    assert ok_resp.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    assert "microphone=(self)" in ok_resp.headers.get("Permissions-Policy", "")


def test_rate_limiting_blocks_abuse(client):
    # /api/analyze allows 20 requests per 60s; 21st request must return 429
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
    assert blocked.get_json()["code"] == "RATE_LIMITED"


def test_audio_token_user_ownership_isolation():
    upload_dir = Path(Config.UPLOAD_FOLDER)
    alice_tag = vaani_app._uid_tag("uid_alice")
    alice_file = upload_dir / f"free_{alice_tag}_abc_speech.webm"
    alice_file.write_bytes(b"audio")

    try:
        assert vaani_app._resolve_upload_token(alice_file.name, uid="uid_alice") == alice_file.resolve()
        assert vaani_app._resolve_upload_token(alice_file.name, uid="uid_bob") is None
    finally:
        if alice_file.exists():
            os.remove(alice_file)


def test_performance_optimizations_and_caching(client, monkeypatch):
    # 1. Total images under 500 KB
    total_img_bytes = sum(p.stat().st_size for p in Path("static/images").iterdir() if p.is_file())
    assert total_img_bytes < 500 * 1024

    # 2. Static assets have public Cache-Control, private APIs have no-store
    r_static = client.get("/static/images/vaani_logo.jpg")
    assert r_static.status_code == 200
    assert "max-age=604800" in r_static.headers.get("Cache-Control", "")
    r_static.close()

    r_prof = client.get("/api/profile", headers=auth_headers())
    assert "no-store" in r_prof.headers.get("Cache-Control", "")

    # 3. Chart.js only loaded on /dashboard, not on /
    home_html = client.get("/").get_data(as_text=True)
    assert "chart.umd.min.js" not in home_html

    client.post("/api/auth/session", headers=auth_headers(), json={})
    dash_html = client.get("/dashboard").get_data(as_text=True)
    assert "chart.umd.min.js" in dash_html

    # 4. Free Mode Pass 2 skips redundant audio upload
    captured = {}
    def fake_identify(heard_text, audio_path=None, is_demo_requested=False):
        captured["heard_text"] = heard_text
        captured["audio_path"] = audio_path
        captured["is_demo_requested"] = is_demo_requested
        return {"source": "Test", "standard_text": heard_text}

    monkeypatch.setattr(vaani_app.gemini_service, "identify_shloka", fake_identify)
    r_id = client.post(
        "/api/free/identify",
        headers=auth_headers(),
        json={"heard_text": "ॐ नमः शिवाय", "audio_token": "free_dummy.webm"},
    )
    assert r_id.status_code == 200
    assert captured["audio_path"] is None


def test_ux_improvements_and_free_mode_demo_fallback(client):
    # Home page no longer displays competition/judge pitch copy
    home_html = client.get("/").get_data(as_text=True)
    assert "Disrupts Language Tech" not in home_html
    assert "Exhibition Badge" not in home_html

    # Authenticated pages render new UX controls
    client.post("/api/auth/session", headers=auth_headers(), json={})
    practice_html = client.get("/practice").get_data(as_text=True)
    assert 'id="btn-sample-demo"' in practice_html
    assert 'id="res-utterance-compare"' in practice_html

    free_html = client.get("/free").get_data(as_text=True)
    assert 'id="free-btn-sample"' in free_html
    assert 'id="free-btn-back-record"' in free_html
    assert 'id="free-btn-back-transcribe"' in free_html

    dash_html = client.get("/dashboard").get_data(as_text=True)
    assert 'id="chart-empty-state"' in dash_html

    # Free Mode Pass 1 & 2 work seamlessly in force_demo mode without a mic/file
    p1 = client.post(
        "/api/free/transcribe",
        headers=auth_headers(),
        data={"force_demo": "true"},
        content_type="multipart/form-data",
    )
    assert p1.status_code == 200
    p1_json = p1.get_json()
    assert p1_json["success"] is True
    assert p1_json["heard_text"]

    p2 = client.post(
        "/api/free/identify",
        headers=auth_headers(),
        json={"heard_text": p1_json["heard_text"], "force_demo": True},
    )
    assert p2.status_code == 200
    assert p2.get_json()["standard_text"]

    # Ensure native alert() calls are gone from JS files and fake chart scores are removed
    for js_file in Path("static/js").glob("*.js"):
        if js_file.name == "icons.js":
            continue
        txt = js_file.read_text(encoding="utf-8")
        assert not re.search(r"(?<!\.)\balert\(", txt), f"Found native alert() in {js_file.name}"
    assert "[72, 78, 85, 88, 94]" not in Path("static/js/dashboard.js").read_text(encoding="utf-8")


def test_requirements_dead_seed_and_mongo_rate_limiter(monkeypatch):
    reqs = Path("requirements.txt").read_text(encoding="utf-8").lower()
    assert "google-auth" in reqs
    assert "requests" in reqs
    dev_reqs = Path("requirements-dev.txt").read_text(encoding="utf-8").lower()
    assert "pytest" in dev_reqs

    # Dead student_demo user seed removed
    fresh_db = vaani_app.db_service
    fresh_db._users.clear()
    fresh_db._load_local_seeds()
    assert "student_demo" not in fresh_db._users

    # Test MongoDB-backed multi-worker rate limiter path with a fake collection
    class FakeCollection:
        def __init__(self):
            self.counts = {}
            self.indexes = []

        def create_index(self, field, **kwargs):
            self.indexes.append((field, kwargs))

        def find_one_and_update(self, filt, update, upsert=False, return_document=None):
            bid = filt["_id"]
            self.counts[bid] = self.counts.get(bid, 0) + update["$inc"]["count"]
            return {"_id": bid, "count": self.counts[bid]}

    fake_col = FakeCollection()
    fake_db = {"rate_limits": fake_col}
    monkeypatch.setattr(vaani_app.db_service, "use_mongo", True)
    monkeypatch.setattr(vaani_app.db_service, "db", fake_db)
    limiter.reset()

    allowed1, _ = limiter.is_allowed("analyze:uid_1", limit=2, window_seconds=60)
    allowed2, _ = limiter.is_allowed("analyze:uid_1", limit=2, window_seconds=60)
    allowed3, retry = limiter.is_allowed("analyze:uid_1", limit=2, window_seconds=60)
    assert allowed1 is True
    assert allowed2 is True
    assert allowed3 is False
    assert retry >= 1
    assert any(idx[0] == "expires_at" for idx in fake_col.indexes)


def test_study_hub_split_pricing_and_weak_sounds_xss_fix(client):
    # Home page stays focused & lightweight (split from 1,136 lines); Study Hub lives on /learn
    index_text = Path("templates/index.html").read_text(encoding="utf-8")
    assert len(index_text.splitlines()) < 650
    assert 'id="vedic-gallery"' not in index_text
    assert 'id="sanskrit-notes"' not in index_text

    learn_resp = client.get("/learn")
    assert learn_resp.status_code == 200
    learn_html = learn_resp.get_data(as_text=True)
    assert 'id="vedic-gallery"' in learn_html
    assert 'id="sanskrit-notes"' in learn_html

    # SaaS plans page & API work cleanly
    pricing_resp = client.get("/pricing")
    assert pricing_resp.status_code == 200
    pricing_html = pricing_resp.get_data(as_text=True)
    assert "Pro Scholar" in pricing_html

    plans_api = client.get("/api/plans")
    assert plans_api.status_code == 200
    plan_ids = [p["id"] for p in plans_api.get_json()["plans"]]
    assert plan_ids == ["free", "pro", "institution"]

    # renderWeakSounds must escape symbol & varga strings
    dash_js = Path("static/js/dashboard.js").read_text(encoding="utf-8")
    assert "escapeHtml(sym)" in dash_js
    assert "escapeHtml(vargaLabels[vargaKey] || vargaKey)" in dash_js


def test_saas_daily_ai_quota_enforcement(client, monkeypatch):
    uid = FAKE_USER["uid"]
    vaani_app.db_service.upsert_user_profile(
        uid=uid, email=FAKE_USER["email"], display_name=FAKE_USER["name"]
    )
    monkeypatch.setattr(Config, "DEMO_MODE", False)
    monkeypatch.setattr(vaani_app.gemini_service, "client", object())
    monkeypatch.setattr(vaani_app.gemini_service, "api_key", "test-key")
    monkeypatch.setattr(
        vaani_app.gemini_service,
        "analyze_audio",
        lambda audio_path, target_item, is_demo_requested=False: {
            "score": 91,
            "overall_clarity": 93,
            "recognized_text": "त",
            "recognized_transliteration": "ta",
            "tip": "Good",
            "errors": [],
            "char_results": [],
            "demo_mode": bool(is_demo_requested),
        },
    )

    # First 10 live requests succeed on the Free plan (10/day)
    for i in range(10):
        resp = client.post(
            "/api/analyze",
            headers=auth_headers(),
            data={"item_id": "pair_ta_ta", "force_demo": "false"},
        )
        assert resp.status_code == 200
        body = resp.get_json()
        assert body["quota"]["used_today"] == i + 1
        assert body["quota"]["remaining_today"] == 10 - (i + 1)

    # 11th live request is blocked by daily SaaS quota
    blocked = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={"item_id": "pair_ta_ta", "force_demo": "false"},
    )
    assert blocked.status_code == 429
    assert blocked.get_json()["code"] == "QUOTA_EXCEEDED"

    # Sample Demo Mode remains available without consuming quota
    demo_ok = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={"item_id": "pair_ta_ta", "force_demo": "true"},
    )
    assert demo_ok.status_code == 200

    # Upgrading to Pro unlocks 500/day quota
    vaani_app.db_service._users[uid]["plan"] = "pro"
    pro_ok = client.post(
        "/api/analyze",
        headers=auth_headers(),
        data={"item_id": "pair_ta_ta", "force_demo": "false"},
    )
    assert pro_ok.status_code == 200
    assert pro_ok.get_json()["quota"]["daily_limit"] == 500


def test_navbar_hides_workspace_links_and_logged_in_shows_sidebar(client):
    # Logged-out users on public pages do not see Practice, Free Mode, or Dashboard in navbar, and no sidebar
    for public_path in ["/", "/learn", "/pricing", "/login"]:
        html = client.get(public_path).get_data(as_text=True)
        for removed_id in ('id="nav-practice"', 'id="nav-free"', 'id="nav-dashboard"', 'id="workspace-sidebar"'):
            assert removed_id not in html

    # Sign in and verify workspace pages show the sidebar with Dashboard, Practice, Free Mode, Profile
    login_resp = client.post("/api/auth/session", headers=auth_headers(), json={})
    assert login_resp.status_code == 200

    for workspace_path, active_id in [
        ("/dashboard", "sidebar-dashboard"),
        ("/practice", "sidebar-practice"),
        ("/free", "sidebar-free"),
        ("/profile", "sidebar-profile"),
    ]:
        page_html = client.get(workspace_path).get_data(as_text=True)
        assert 'id="workspace-sidebar"' in page_html
        assert 'id="sidebar-dashboard"' in page_html
        assert 'id="sidebar-practice"' in page_html
        assert 'id="sidebar-free"' in page_html
        assert 'id="sidebar-profile"' in page_html
        assert f'id="{active_id}"' in page_html
        # Top segmented capsule navbar still stays free of Practice/Free/Dashboard
        assert 'id="nav-practice"' not in page_html
        assert 'id="nav-free"' not in page_html
        assert 'id="nav-dashboard"' not in page_html
