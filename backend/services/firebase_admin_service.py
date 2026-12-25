"""
Firebase Admin SDK helper for admin-initiated Firebase Auth account deletion.
Credentials are strictly backend-only (never exposed to frontend or API responses).
"""

import base64
import json
import logging
import threading

from config import Config

logger = logging.getLogger("vaaniai.firebase_admin")

_initialized = False
_init_lock = threading.Lock()


def is_firebase_admin_configured() -> bool:
    """Whether server-side Firebase Admin credentials are present (no secrets returned)."""
    return bool(Config.FIREBASE_SERVICE_ACCOUNT_JSON or Config.FIREBASE_SERVICE_ACCOUNT_PATH)


def _ensure_initialized() -> bool:
    global _initialized
    if _initialized:
        return True
    if not is_firebase_admin_configured():
        return False

    with _init_lock:
        if _initialized:
            return True
        try:
            import firebase_admin
            from firebase_admin import credentials

            if Config.FIREBASE_SERVICE_ACCOUNT_JSON:
                raw = Config.FIREBASE_SERVICE_ACCOUNT_JSON
                if raw.lstrip().startswith("{"):
                    service_account = json.loads(raw)
                else:
                    # Also accept base64-encoded service account JSON in environment variables.
                    service_account = json.loads(base64.b64decode(raw).decode("utf-8"))
                cred = credentials.Certificate(service_account)
            else:
                cred = credentials.Certificate(Config.FIREBASE_SERVICE_ACCOUNT_PATH)

            if not firebase_admin._apps:
                firebase_admin.initialize_app(cred)
            _initialized = True
            return True
        except Exception as e:
            logger.error(f"Failed to initialize Firebase Admin SDK: {e}")
            return False


def delete_firebase_user(uid: str) -> bool:
    """
    Permanently delete a Firebase Auth account by uid.
    Returns True if deleted, False if the account did not exist.
    Raises RuntimeError when Firebase Admin credentials are not configured.
    """
    if not uid:
        return False
    if not _ensure_initialized():
        raise RuntimeError(
            "Firebase Admin SDK is not configured. Set FIREBASE_SERVICE_ACCOUNT_JSON "
            "or FIREBASE_SERVICE_ACCOUNT_PATH on the backend."
        )

    from firebase_admin import auth as fb_auth

    try:
        fb_auth.delete_user(uid)
        return True
    except fb_auth.UserNotFoundError:
        return False
