"""
Authentication & Authorization Service for VaaniAI.
Verifies Firebase ID tokens (from Email/Password and Google OAuth sign-in)
using Google's public x509 certificates via google-auth, and enforces
route-level authorization for both API endpoints and HTML pages.
"""

import logging
from functools import wraps

from flask import request, jsonify, g, session, redirect, url_for
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests

from config import Config

logger = logging.getLogger("vaaniai.auth")

# Reusable transport request object so Google public certs are cached across requests
_auth_request = google_requests.Request()


def verify_firebase_id_token(token: str) -> dict:
    """
    Cryptographically verify a Firebase ID token against Config.FIREBASE_PROJECT_ID.
    Returns normalized user claims dict on success; raises ValueError on failure.
    """
    if not token or not isinstance(token, str):
        raise ValueError("Missing authentication token")

    token = token.strip()
    if not token:
        raise ValueError("Empty authentication token")

    claims = google_id_token.verify_firebase_token(
        token,
        _auth_request,
        audience=Config.FIREBASE_PROJECT_ID
    )

    uid = claims.get("user_id") or claims.get("sub")
    if not uid:
        raise ValueError("Token missing subject/user_id claim")

    firebase_meta = claims.get("firebase") or {}
    provider = firebase_meta.get("sign_in_provider", "password")

    return {
        "uid": uid,
        "email": claims.get("email", ""),
        "email_verified": bool(claims.get("email_verified", False)),
        "name": claims.get("name", ""),
        "picture": claims.get("picture", ""),
        "provider": provider,
    }


def extract_bearer_token() -> str | None:
    """Extract Bearer token from Authorization header if present."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header:
        return None
    parts = auth_header.split(None, 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    return parts[1].strip() or None


def require_auth(fn):
    """
    Decorator for protected API routes.
    Requires a valid Firebase ID token in `Authorization: Bearer <token>`.
    Sets `g.current_user` and `g.current_uid`.
    """
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = extract_bearer_token()
        if not token:
            return jsonify({
                "success": False,
                "error": "Authentication required. Please sign in to continue.",
                "code": "AUTH_REQUIRED"
            }), 401

        try:
            user_claims = verify_firebase_id_token(token)
        except Exception as e:
            logger.warning(f"Token verification failed: {e}")
            return jsonify({
                "success": False,
                "error": "Invalid or expired session. Please sign in again.",
                "code": "INVALID_TOKEN"
            }), 401

        g.current_user = user_claims
        g.current_uid = user_claims["uid"]
        return fn(*args, **kwargs)

    return wrapper


def require_page_auth(fn):
    """
    Decorator for protected HTML page routes (/practice, /free, /dashboard, /profile).
    Checks verified server session (`session['uid']`); redirects unauthenticated users
    to /login?next=<requested_path>.
    """
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get("uid"):
            next_path = request.full_path.rstrip("?")
            return redirect(url_for("login", next=next_path))
        return fn(*args, **kwargs)

    return wrapper
