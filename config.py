import os
import secrets
import logging
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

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
    """Application configuration for VaaniAI."""
    
    # Server settings
    PORT = int(os.getenv("PORT", 5000))
    DEBUG = os.getenv("FLASK_DEBUG", "False").lower() in ("true", "1", "yes")
    SECRET_KEY = _load_secret_key()
    SEND_FILE_MAX_AGE_DEFAULT = 0 if DEBUG else 604800  # 7-day static cache in non-debug mode
    
    # MongoDB connection
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    DB_NAME = os.getenv("DB_NAME", "vaaniai")
    
    # Google Gemini API Settings (via google-genai SDK)
    # The model name is a single constant so it is easy to swap anytime
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    
    # DEMO MODE:
    # When True, or when Gemini API fails / no key is provided,
    # realistic deterministic Shiksha results are returned for seeded demo phrases.
    # This guarantees the live exhibition presentation never breaks on stage!
    DEMO_MODE = os.getenv("DEMO_MODE", "true").lower() in ("true", "1", "yes")
    
    # Audio uploads
    UPLOAD_FOLDER = BASE_DIR / "temp_audio"
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max audio size
    ALLOWED_AUDIO_EXTENSIONS = {"webm", "wav", "mp3", "ogg", "m4a"}

    # Session Cookie & Transport Security
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"
    SESSION_COOKIE_SECURE = os.getenv("SESSION_COOKIE_SECURE", "false").lower() in ("true", "1", "yes")
    ALLOWED_ORIGINS = [
        o.strip()
        for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5000,http://127.0.0.1:5000").split(",")
        if o.strip()
    ]
    RATE_LIMIT_ENABLED = os.getenv("RATE_LIMIT_ENABLED", "true").lower() in ("true", "1", "yes")

    # Firebase Authentication & Analytics Configuration (provided via .env)
    FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "").strip()
    FIREBASE_WEB_CONFIG = {
        "apiKey": os.getenv("FIREBASE_API_KEY", "").strip(),
        "authDomain": os.getenv("FIREBASE_AUTH_DOMAIN", "").strip(),
        "projectId": FIREBASE_PROJECT_ID,
        "storageBucket": os.getenv("FIREBASE_STORAGE_BUCKET", "").strip(),
        "messagingSenderId": os.getenv("FIREBASE_MESSAGING_SENDER_ID", "").strip(),
        "appId": os.getenv("FIREBASE_APP_ID", "").strip(),
        "measurementId": os.getenv("FIREBASE_MEASUREMENT_ID", "").strip(),
    }

# Ensure upload directory exists
os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
