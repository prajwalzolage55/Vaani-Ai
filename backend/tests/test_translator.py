"""
Tests for the VaaniAI Multilingual Sanskrit Translator:
- Zero Gemini API consumption / strict isolation from gemini_service
- Firebase Bearer auth enforcement (401) & cross-user history isolation (403)
- OpenRouter model switching, fallback, caching, and optional NVIDIA/xAI checks
- Groq Whisper STT extension checks, temp audio cleanup, and language auto-detection
- Option-A Sanskrit TTS (Bhashini neural audio + browser fallback)
"""

import base64
import io
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import main as vaani_main
from config import Config
from services import auth_service, translator_service as tr_mod
from services.rate_limiter import limiter


FAKE_USERS = {
    "tok_alice": {
        "uid": "uid_alice_tr",
        "email": "alice@example.com",
        "email_verified": True,
        "name": "Alice",
        "picture": "",
        "provider": "google.com",
    },
    "tok_bob": {
        "uid": "uid_bob_tr",
        "email": "bob@example.com",
        "email_verified": True,
        "name": "Bob",
        "picture": "",
        "provider": "password",
    },
}


@pytest.fixture
def client(monkeypatch):
    limiter.reset()
    vaani_main.db_service.use_supabase = False
    vaani_main.db_service._translations = []
    vaani_main.db_service._translation_cache = {}
    vaani_main.translator_service._translation_cache.clear()
    vaani_main.translator_service._tts_cache.clear()

    def fake_verify(token):
        if token in FAKE_USERS:
            return FAKE_USERS[token]
        raise ValueError("Invalid token")

    monkeypatch.setattr(auth_service, "verify_firebase_id_token", fake_verify)

    with TestClient(vaani_main.app) as c:
        yield c


def auth_headers(tok="tok_alice"):
    return {"Authorization": f"Bearer {tok}"}


def test_translator_endpoints_require_auth(client):
    assert client.get("/api/translate/options").status_code == 401
    assert client.post("/api/translate", json={"text": "Hello"}).status_code == 401
    assert client.post("/api/translate/stt").status_code == 401
    assert client.post("/api/translate/tts", json={"text": "नमस्ते"}).status_code == 401
    assert client.get("/api/translate/history").status_code == 401
    assert client.delete("/api/translate/history").status_code == 401
    assert client.delete("/api/translate/history/tr_1").status_code == 401


def test_translator_isolated_from_gemini_and_hides_keys(client, monkeypatch):
    def fail_if_called(*args, **kwargs):
        raise AssertionError("Gemini must NEVER be called by translator endpoints")

    monkeypatch.setattr(vaani_main.gemini_service, "analyze_audio", fail_if_called)
    monkeypatch.setattr(vaani_main.gemini_service, "transcribe_audio_free", fail_if_called)
    monkeypatch.setattr(vaani_main.gemini_service, "identify_shloka", fail_if_called)
    monkeypatch.setattr(Config, "OPENROUTER_API_KEY", "sk-or-secret-test-key", raising=False)

    opt_res = client.get("/api/translate/options", headers=auth_headers())
    assert opt_res.status_code == 200
    assert "sk-or-secret-test-key" not in opt_res.text
    opt_body = opt_res.json()
    assert opt_body["tts"]["supports_browser_fallback"] is True
    assert any(p["id"] == "openrouter" and p["configured"] is True for p in opt_body["providers"])

    tr_res = client.post(
        "/api/translate",
        headers=auth_headers(),
        json={"text": "Knowledge gives humility.", "include_grammar": True, "force_demo": True},
    )
    assert tr_res.status_code == 200
    data = tr_res.json()
    assert "विद्या" in data["sanskrit_text"]
    assert len(data["word_meanings"]) >= 3
    assert data["grammar_note"]


def test_groq_cooldown_falls_back_to_openrouter(client, monkeypatch):
    # Simulate Groq configured but all its models in cooldown; should fall back to OpenRouter.
    monkeypatch.setattr(Config, "GROQ_API_KEY", "gsk-test", raising=False)
    monkeypatch.setattr(Config, "OPENROUTER_API_KEY", "sk-or-test", raising=False)
    monkeypatch.setattr(Config, "DEMO_MODE", False, raising=False)
    monkeypatch.setattr(Config, "GROQ_TRANSLATE_MODEL", "llama-3.1-8b-instant", raising=False)
    monkeypatch.setattr(Config, "GROQ_TRANSLATE_FALLBACK_MODELS", ["llama-3.3-70b-versatile"], raising=False)
    monkeypatch.setattr(Config, "OPENROUTER_MODEL", "openrouter/free", raising=False)
    monkeypatch.setattr(Config, "OPENROUTER_FALLBACK_MODELS", [], raising=False)

    # Fresh cooldown/cache state
    tr_mod.translator_service._model_cooldowns = {}
    tr_mod.translator_service._translation_cache.clear()

    calls = []

    class FakeResp:
        def __init__(self, status_code, body):
            self.status_code = status_code
            self._body = body
        def json(self):
            return self._body

    def fake_post(url, headers=None, json=None, timeout=25):
        calls.append((url, json["model"]))
        if "groq.com" in url:
            return FakeResp(429, {})  # Groq fails -> gets cooled down
        return FakeResp(200, {"choices": [{"message": {"content": '{"detected_language":"english","translated_text":"नमस्ते","transliteration":"Namaste","word_meanings":[],"grammar_note":""}'}}]})

    monkeypatch.setattr(tr_mod.requests, "post", fake_post)
    monkeypatch.setattr(tr_mod.requests.Session, "post", lambda self, url, **kwargs: fake_post(url, **kwargs))

    # First call: Groq fails, should fall back to OpenRouter.
    r1 = client.post("/api/translate", headers=auth_headers(), json={
        "text": "Hello", "source_language": "english", "target_language": "sanskrit",
        "provider": "groq", "model": "llama-3.1-8b-instant", "include_grammar": False,
    })
    assert r1.status_code == 200
    j1 = r1.json()
    assert j1["provider"] == "openrouter"
    assert j1["translated_text"] == "नमस्ते"
    assert any("groq.com" in u for u, _ in calls)
    assert any("openrouter.ai" in u for u, _ in calls)

    # Second call: Groq models are now cooled down (skipped, no Groq HTTP call), should still fall back to OpenRouter.
    calls.clear()
    tr_mod.translator_service._translation_cache.clear()  # avoid cache hit
    r2 = client.post("/api/translate", headers=auth_headers(), json={
        "text": "Hello again", "source_language": "english", "target_language": "sanskrit",
        "provider": "groq", "model": "llama-3.1-8b-instant", "include_grammar": False,
    })
    assert r2.status_code == 200
    j2 = r2.json()
    assert j2["provider"] == "openrouter"
    assert not any("groq.com" in u for u, _ in calls), "Groq should be skipped due to cooldown"
    assert any("openrouter.ai" in u for u, _ in calls)


def test_openrouter_fallback_and_caching(client, monkeypatch):
    monkeypatch.setattr(Config, "OPENROUTER_API_KEY", "sk-or-test", raising=False)
    monkeypatch.setattr(Config, "DEMO_MODE", False, raising=False)
    monkeypatch.setattr(
        Config,
        "OPENROUTER_FALLBACK_MODELS",
        ["meta-llama/llama-3.3-70b-instruct:free"],
        raising=False,
    )

    calls = []

    class FakeResp:
        def __init__(self, status_code, body):
            self.status_code = status_code
            self._body = body

        def json(self):
            return self._body

    def fake_post(url, headers=None, json=None, timeout=25):
        calls.append((url, json["model"]))
        if json["model"] == "meta/muse-ember-1.1:free":
            return FakeResp(429, {})
        return FakeResp(
            200,
            {
                "choices": [
                    {
                        "message": {
                            "content": '{"detected_language":"hindi","sanskrit_text":"सत्यमेव जयते।","transliteration":"Satyameva jayate.","word_meanings":[],"grammar_note":""}'
                        }
                    }
                ]
            },
        )

    monkeypatch.setattr(tr_mod.requests, "post", fake_post)
    monkeypatch.setattr(tr_mod.requests.Session, "post", lambda self, url, **kwargs: fake_post(url, **kwargs))

    r1 = client.post(
        "/api/translate",
        headers=auth_headers(),
        json={
            "text": "सत्य की हमेशा जीत होती है।",
            "source_language": "auto",
            "provider": "openrouter",
            "model": "meta/muse-ember-1.1:free",
            "include_grammar": False,
        },
    )
    assert r1.status_code == 200
    j1 = r1.json()
    assert j1["sanskrit_text"] == "सत्यमेव जयते।"
    assert j1["model"] == "meta-llama/llama-3.3-70b-instruct:free"
    assert j1["cached"] is False
    assert len(calls) == 2

    # Second identical call must hit cache without calling OpenRouter again
    r2 = client.post(
        "/api/translate",
        headers=auth_headers(),
        json={
            "text": "सत्य की हमेशा जीत होती है।",
            "source_language": "auto",
            "provider": "openrouter",
            "model": "meta/muse-ember-1.1:free",
            "include_grammar": False,
        },
    )
    assert r2.status_code == 200
    assert r2.json()["cached"] is True
    assert len(calls) == 2


def test_stt_extension_guard_cleanup_and_groq_autodetect(client, monkeypatch):
    bad = client.post(
        "/api/translate/stt",
        headers=auth_headers(),
        files={"audio": ("payload.exe", io.BytesIO(b"MZ"), "application/octet-stream")},
    )
    assert bad.status_code == 400
    assert "Unsupported audio format" in bad.json()["error"]

    demo_stt = client.post(
        "/api/translate/stt",
        headers=auth_headers(),
        data={"source_language": "auto", "force_demo": "true", "sample_index": "2"},
    )
    assert demo_stt.status_code == 200
    assert demo_stt.json()["detected_language"] == "marathi"

    monkeypatch.setattr(Config, "GROQ_API_KEY", "gsk-test-key", raising=False)
    monkeypatch.setattr(Config, "DEMO_MODE", False, raising=False)

    class FakeGroqResp:
        status_code = 200

        @staticmethod
        def json():
            return {"text": "नमस्कार मित्र", "language": "marathi"}

    monkeypatch.setattr(tr_mod.requests.Session, "post", lambda self, *a, **kw: FakeGroqResp())

    upload_dir = Path(Config.UPLOAD_FOLDER)
    before = set(p.name for p in upload_dir.iterdir())
    ok = client.post(
        "/api/translate/stt",
        headers=auth_headers(),
        data={"source_language": "auto"},
        files={"audio": ("voice.webm", io.BytesIO(b"RIFFWAVE"), "audio/webm")},
    )
    assert ok.status_code == 200
    assert ok.json()["text"] == "नमस्कार मित्र"
    assert ok.json()["detected_language"] == "marathi"
    after = set(p.name for p in upload_dir.iterdir())
    assert after == before


def test_tts_option_a_browser_fallback_and_bhashini(client, monkeypatch):
    monkeypatch.setattr(Config, "BHASHINI_API_KEY", "", raising=False)
    monkeypatch.setattr(Config, "BHASHINI_INFERENCE_KEY", "", raising=False)
    monkeypatch.setattr(Config, "BHASHINI_TTS_SERVICE_ID", "", raising=False)

    fb = client.post(
        "/api/translate/tts",
        headers=auth_headers(),
        json={"text": "सुप्रभातम्"},
    )
    assert fb.status_code == 200
    assert fb.json()["provider"] == "browser_fallback"
    assert fb.json()["audio_base64"] is None

    monkeypatch.setattr(Config, "BHASHINI_INFERENCE_KEY", "bhashini-key", raising=False)
    monkeypatch.setattr(Config, "BHASHINI_TTS_SERVICE_ID", "ai4bharat/indic-tts-sa", raising=False)
    sample_b64 = base64.b64encode(b"RIFFFAKEWAV").decode("ascii")

    class FakeBhashiniResp:
        status_code = 200

        @staticmethod
        def json():
            return {"pipelineResponse": [{"audio": [{"audioContent": sample_b64}]}]}

    monkeypatch.setattr(tr_mod.requests.Session, "post", lambda self, *a, **kw: FakeBhashiniResp())
    live = client.post(
        "/api/translate/tts",
        headers=auth_headers(),
        json={"text": "सुप्रभातम्"},
    )
    assert live.status_code == 200
    assert live.json()["provider"] == "bhashini"
    assert live.json()["audio_base64"] == sample_b64


def test_translation_history_cross_user_isolation(client):
    r_alice = client.post(
        "/api/translate",
        headers=auth_headers("tok_alice"),
        json={"text": "Good morning", "force_demo": True},
    )
    assert r_alice.status_code == 200
    tr_id = r_alice.json()["translation_id"]
    assert tr_id

    bob_hist = client.get("/api/translate/history", headers=auth_headers("tok_bob")).json()
    assert bob_hist["count"] == 0

    assert (
        client.delete(f"/api/translate/history/{tr_id}", headers=auth_headers("tok_bob")).status_code
        == 403
    )

    alice_hist = client.get("/api/translate/history", headers=auth_headers("tok_alice")).json()
    assert alice_hist["count"] == 1

    assert (
        client.delete(f"/api/translate/history/{tr_id}", headers=auth_headers("tok_alice")).status_code
        == 200
    )
    assert client.get("/api/translate/history", headers=auth_headers("tok_alice")).json()["count"] == 0


def test_sanskrit_to_english_hindi_marathi_and_stt(client, monkeypatch):
    # Sanskrit -> English / Hindi / Marathi demo translations (words, sentences, shlokas)
    for tgt, expected_word in (
        ("english", "Knowledge"),
        ("hindi", "विद्या"),
        ("marathi", "विद्या"),
    ):
        res = client.post(
            "/api/translate",
            headers=auth_headers(),
            json={
                "text": "विद्या ददाति विनयम्।",
                "source_language": "sanskrit",
                "target_language": tgt,
                "include_grammar": True,
                "force_demo": True,
            },
        )
        assert res.status_code == 200
        body = res.json()
        assert body["target_language"] == tgt
        assert expected_word in body["translated_text"]
        assert body["word_meanings"]

    # Reject identical source & target language cleanly
    same_lang = client.post(
        "/api/translate",
        headers=auth_headers(),
        json={"text": "Hello", "source_language": "english", "target_language": "english"},
    )
    assert same_lang.status_code == 400
    assert same_lang.json()["code"] == "SAME_LANGUAGE"

    # Spoken Sanskrit STT passes language='sa' + Devanagari Sanskrit prompt to Groq Whisper
    monkeypatch.setattr(Config, "GROQ_API_KEY", "gsk-test-sa", raising=False)
    monkeypatch.setattr(Config, "DEMO_MODE", False, raising=False)
    captured_stt = {}

    class FakeSaResp:
        status_code = 200

        @staticmethod
        def json():
            return {"text": "सत्यमेव जयते।", "language": "sa"}

    def fake_groq_post(url, headers=None, data=None, files=None, timeout=30):
        captured_stt["data"] = data
        return FakeSaResp()

    monkeypatch.setattr(tr_mod.requests.Session, "post", lambda self, *a, **kw: fake_groq_post(*a, **kw))
    stt_res = client.post(
        "/api/translate/stt",
        headers=auth_headers(),
        data={"source_language": "sanskrit"},
        files={"audio": ("shloka.webm", io.BytesIO(b"RIFFWAVE"), "audio/webm")},
    )
    assert stt_res.status_code == 200
    assert stt_res.json()["detected_language"] == "sanskrit"
    assert stt_res.json()["text"] == "सत्यमेव जयते।"
    assert captured_stt["data"]["language"] == "sa"
    assert "संस्कृतम्" in captured_stt["data"]["prompt"]


def test_smart_autocorrect_and_opt_out(client):
    r_fix = client.post(
        "/api/translate",
        headers=auth_headers(),
        json={
            "text": "Knowlege gives humilty.",
            "source_language": "english",
            "target_language": "sanskrit",
            "auto_correct": True,
            "force_demo": True,
        },
    )
    assert r_fix.status_code == 200
    j_fix = r_fix.json()
    assert j_fix["was_corrected"] is True
    assert j_fix["corrected_source"] == "Knowledge gives humility."
    assert "विद्या" in j_fix["translated_text"]
    assert j_fix["correction_note"]

    r_sa = client.post(
        "/api/translate",
        headers=auth_headers(),
        json={
            "text": "विद्या ददाति विनयम",
            "source_language": "sanskrit",
            "target_language": "english",
            "auto_correct": True,
            "force_demo": True,
        },
    )
    assert r_sa.status_code == 200
    j_sa = r_sa.json()
    assert j_sa["was_corrected"] is True
    assert j_sa["corrected_source"] == "विद्या ददाति विनयम्।"
    assert "Knowledge gives humility" in j_sa["translated_text"]

    r_off = client.post(
        "/api/translate",
        headers=auth_headers(),
        json={
            "text": "Knowlege gives humilty.",
            "source_language": "english",
            "target_language": "sanskrit",
            "auto_correct": False,
            "force_demo": True,
        },
    )
    assert r_off.status_code == 200
    j_off = r_off.json()
    assert j_off["was_corrected"] is False
    assert j_off["corrected_source"] == "Knowlege gives humilty."
    assert j_off["correction_note"] == ""


def test_thread_local_http_sessions_and_locked_model_cooldowns():
    svc = tr_mod.translator_service
    sessions = []
    barrier = threading.Barrier(4)

    def grab_session():
        barrier.wait()
        return svc._http

    with ThreadPoolExecutor(max_workers=4) as pool:
        sessions = list(pool.map(lambda _: grab_session(), range(4)))

    assert len({id(s) for s in sessions}) == 4, "Each worker thread must get its own Session"
    assert svc._http is svc._http, "Session should be reused within the same thread"
    assert isinstance(svc._cooldown_lock, type(threading.Lock()))

    # Concurrent cooldown reads/writes must not raise or corrupt state.
    before_keys = set(svc._model_cooldowns)

    def touch_cooldown(i):
        model = f"model_{i % 3}"
        if i % 2:
            svc._mark_model_failure("groq", model)
        else:
            svc._is_model_cooled_down("groq", model)
            svc._mark_model_success("groq", model)

    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(touch_cooldown, range(60)))
    assert {k for k in svc._model_cooldowns if k not in before_keys} <= {
        "groq|model_0", "groq|model_1", "groq|model_2"
    }
