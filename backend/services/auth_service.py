"""
Authentication & Authorization Service for VaaniAI (FastAPI).
Verifies Firebase ID tokens (from Email/Password and Google OAuth sign-in)
using Google's public x509 certificates via google-auth, and enforces
server-side admin RBAC against Supabase.
"""

import logging
from fastapi import Depends, HTTPException, Request, status
from fastapi.concurrency import run_in_threadpool
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests

from config import Config
from services.db_service import db_service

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

    if not Config.FIREBASE_PROJECT_ID:
        raise ValueError("Server Firebase authentication is not configured (missing FIREBASE_PROJECT_ID)")

    claims = google_id_token.verify_firebase_token(
        token,
        _auth_request,
        audience=Config.FIREBASE_PROJECT_ID,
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


def extract_bearer_token(request: Request) -> str | None:
    """Extract Bearer token from Authorization header if present."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header:
        return None
    parts = auth_header.split(None, 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    return parts[1].strip() or None


async def get_current_user(request: Request) -> dict:
    """
    FastAPI dependency for protected API routes.
    Requires a valid Firebase ID token in `Authorization: Bearer <token>`.
    Also blocks suspended accounts immediately and stores
    `request.state.current_user` and `request.state.current_uid`.
    """
    token = extract_bearer_token(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "success": False,
                "error": "Authentication required. Please sign in to continue.",
                "code": "AUTH_REQUIRED",
            },
        )

    try:
        user_claims = verify_firebase_id_token(token)
    except Exception as e:
        logger.warning(f"Token verification failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "success": False,
                "error": "Invalid or expired session. Please sign in again.",
                "code": "INVALID_TOKEN",
            },
        )

    uid = user_claims["uid"]
    if await run_in_threadpool(db_service.is_user_suspended, uid):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "success": False,
                "error": "This account has been suspended. Please contact support.",
                "code": "ACCOUNT_SUSPENDED",
            },
        )

    request.state.current_user = user_claims
    request.state.current_uid = uid
    return user_claims


async def require_admin(request: Request, current_user: dict = Depends(get_current_user)) -> dict:
    """
    Fail-closed admin dependency. Every /api/admin/* request re-checks:
    1. Valid Firebase ID token + non-suspended account (via get_current_user).
    2. Verified email claim.
    3. Live Supabase connection (503 if offline - never grant admin in fallback mode).
    4. Server-side users.role == 'admin' and is_suspended == false.
    """
    if current_user.get("email_verified") is not True:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "success": False,
                "error": "A verified email is required for admin access.",
                "code": "EMAIL_NOT_VERIFIED",
            },
        )

    if not db_service.use_supabase or not db_service.client:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "success": False,
                "error": "Admin controls require a live Supabase connection.",
                "code": "ADMIN_DB_UNAVAILABLE",
            },
        )

    admin_row = await run_in_threadpool(db_service.get_user_admin_record, current_user["uid"])
    if not admin_row or admin_row.get("role") != "admin" or admin_row.get("is_suspended"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "success": False,
                "error": "Administrator privileges are required for this action.",
                "code": "ADMIN_REQUIRED",
            },
        )

    request.state.admin_email = admin_row.get("email") or current_user.get("email", "")
    return current_user
