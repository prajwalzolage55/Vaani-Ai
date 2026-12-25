import os
import secrets
import logging
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent

# Prefer backend/.env when present, and also fall back to repo-root ../.env locally
load_dotenv(BASE_DIR / ".env")
load_dotenv(BASE_DIR.parent / ".env", override=False)

_logger = logging.getLogger("vaaniai.config")


def _load_secret_key() -> str:
    env_key = os.getenv("SECRET_KEY", "").strip()
    if env_key:
        return env_key
    _logger.warning(
        "SECRET_KEY is not set in .env; using an ephemeral random key for this process."
    )
    return secrets.token_hex(32)


class Config:
    """Application configuration for the VaaniAI FastAPI backend."""

    PORT = int(os.getenv("PORT", 8000))
    DEBUG = os.getenv("FASTAPI_DEBUG", "False").lower() in ("true", "1", "yes")
    SECRET_KEY = _load_secret_key()

    # Supabase (PostgreSQL) connection - server-side secret key on backend only
    SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    SUPABASE_SECRET_KEY = (
        os.getenv("SUPABASE_SECRET_KEY", "").strip()
        or os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    )

    # Google Gemini API Settings
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    # Demo mode fallback
    DEMO_MODE = os.getenv("DEMO_MODE", "true").lower() in ("true", "1", "yes")

    # Audio uploads
    UPLOAD_FOLDER = BASE_DIR / "temp_audio"
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max audio size
    ALLOWED_AUDIO_EXTENSIONS = {"webm", "wav", "mp3", "ogg", "m4a"}

    # CORS & Rate Limiting
    ALLOWED_ORIGINS = [
        o.strip().rstrip("/")
        for o in os.getenv(
            "ALLOWED_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if o.strip()
    ]
    RATE_LIMIT_ENABLED = os.getenv("RATE_LIMIT_ENABLED", "true").lower() in ("true", "1", "yes")

    # Firebase Project ID used to verify ID token audiences
    FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "").strip()

    # Firebase Admin SDK credentials (backend only) for admin-initiated Auth account deletion.
    # Provide either the raw service account JSON or a path to the JSON file.
    FIREBASE_SERVICE_ACCOUNT_JSON = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    FIREBASE_SERVICE_ACCOUNT_PATH = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", "").strip()

    # Multilingual Sanskrit Translator (Independent from Gemini)
    OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "").strip()
    OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "nvidia/nemotron-3.5-lightning:free").strip()
    OPENROUTER_FALLBACK_MODELS = [
        m.strip()
        for m in os.getenv(
            "OPENROUTER_FALLBACK_MODELS",
            "google/gemma-4-31b-it:free,google/gemma-4-26b-a4b-it:free,openrouter/free",
        ).split(",")
        if m.strip()
    ]
    OPENROUTER_SITE_URL = os.getenv("OPENROUTER_SITE_URL", "http://localhost:3000").strip()

    # Optional Alternative Translation Providers
    NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY", "").strip()
    NVIDIA_MODEL = os.getenv("NVIDIA_MODEL", "nvidia/nemotron-3-ultra-550b-a55b").strip()
    XAI_API_KEY = os.getenv("XAI_API_KEY", "").strip()
    XAI_MODEL = os.getenv("XAI_MODEL", "grok-3-mini").strip()

    # Groq (fast, free-tier friendly) - used for STT and also text translation
    GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
    GROQ_STT_MODEL = os.getenv("GROQ_STT_MODEL", "whisper-large-v3").strip()
    GROQ_TRANSLATE_MODEL = os.getenv("GROQ_TRANSLATE_MODEL", "qwen/qwen3.8-27b").strip()
    GROQ_TRANSLATE_FALLBACK_MODELS = [
        m.strip()
        for m in os.getenv(
            "GROQ_TRANSLATE_FALLBACK_MODELS",
            "openai/gpt-oss-120b,openai/gpt-oss-20b",
        ).split(",")
        if m.strip()
    ]

    # Sanskrit Text-to-Speech (Option A: Bhashini when configured + browser fallback)
    BHASHINI_USER_ID = os.getenv("BHASHINI_USER_ID", "").strip()
    BHASHINI_API_KEY = os.getenv("BHASHINI_API_KEY", "").strip()
    BHASHINI_INFERENCE_KEY = os.getenv("BHASHINI_INFERENCE_KEY", "").strip()
    BHASHINI_PIPELINE_ID = os.getenv("BHASHINI_PIPELINE_ID", "64392f96daac500b55c543cd").strip()
    BHASHINI_TTS_SERVICE_ID = os.getenv("BHASHINI_TTS_SERVICE_ID", "").strip()


os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
