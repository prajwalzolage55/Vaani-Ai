"""
Multi-worker-ready rate limiter for VaaniAI FastAPI endpoints.
Uses atomic Supabase/Postgres RPC counters when Supabase is connected, and falls back
automatically to a thread-safe in-memory sliding-window limiter offline.
"""

import logging
import time
import threading
from collections import defaultdict, deque
from datetime import datetime, timezone
from fastapi import Depends, HTTPException, Request, status

from config import Config
from services.auth_service import get_current_user
from services.db_service import db_service

logger = logging.getLogger("vaaniai.ratelimit")


class SlidingWindowLimiter:
    def __init__(self):
        self._hits = defaultdict(deque)
        self._lock = threading.Lock()

    def _is_allowed_supabase(self, key: str, limit: int, window_seconds: int) -> tuple[bool, int] | None:
        if not db_service.use_supabase or not db_service.client:
            return None

        try:
            now_epoch = time.time()
            bucket = int(now_epoch // window_seconds)
            bucket_id = f"{key}:{bucket}"
            window_end_epoch = (bucket + 1) * window_seconds
            expires_at = datetime.fromtimestamp(window_end_epoch + 5, tz=timezone.utc).isoformat().replace("+00:00", "Z")

            resp = db_service.client.rpc(
                "increment_rate_limit",
                {"p_bucket_id": bucket_id, "p_expires_at": expires_at},
            )
            if resp.status_code >= 400:
                raise RuntimeError(f"HTTP {resp.status_code}: {resp.text[:120]}")
            count = int(resp.json())
            if count > limit:
                retry_after = max(1, int(window_end_epoch - now_epoch) + 1)
                return False, retry_after
            return True, 0
        except Exception as e:
            logger.warning(f"Supabase rate limit check failed ({e}); falling back to memory.")
            return None

    def is_allowed(self, key: str, limit: int, window_seconds: int) -> tuple[bool, int]:
        """Check and record a request for `key`. Returns (allowed, retry_after_seconds)."""
        sb_res = self._is_allowed_supabase(key, limit, window_seconds)
        if sb_res is not None:
            return sb_res

        now = time.monotonic()
        cutoff = now - window_seconds

        with self._lock:
            dq = self._hits[key]
            while dq and dq[0] <= cutoff:
                dq.popleft()

            if len(dq) >= limit:
                retry_after = max(1, int(dq[0] + window_seconds - now) + 1)
                return False, retry_after

            dq.append(now)
            return True, 0

    def reset(self):
        """Clear recorded rate-limit counters (useful in tests)."""
        with self._lock:
            self._hits.clear()


limiter = SlidingWindowLimiter()


def _enforce_rate_limit(key: str, limit: int, window_seconds: int):
    if not Config.RATE_LIMIT_ENABLED:
        return
    allowed, retry_after = limiter.is_allowed(key, limit, window_seconds)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={
                "success": False,
                "error": "Too many requests. Please wait a moment and try again.",
                "code": "RATE_LIMITED",
                "retry_after": retry_after,
            },
            headers={"Retry-After": str(retry_after)},
        )


def rate_limit(limit: int, window_seconds: int, scope: str):
    """FastAPI dependency enforcing per-IP (or state uid) sliding-window rate limits."""
    async def dependency(request: Request):
        identity = (
            getattr(request.state, "current_uid", None)
            or (request.client.host if request.client else None)
            or "unknown"
        )
        _enforce_rate_limit(f"{scope}:{identity}", limit, window_seconds)

    return dependency


def auth_rate_limit(limit: int, window_seconds: int, scope: str):
    """
    FastAPI dependency that authenticates the Firebase user first, then enforces
    a per-user sliding-window rate limit keyed strictly by verified `uid`.
    """
    async def dependency(current_user: dict = Depends(get_current_user)) -> dict:
        _enforce_rate_limit(f"{scope}:{current_user['uid']}", limit, window_seconds)
        return current_user

    return dependency


def daily_rate_limit(limit: int, scope: str):
    """Per-verified-uid daily cap (86400s window)."""
    async def dependency(current_user: dict = Depends(get_current_user)) -> dict:
        _enforce_rate_limit(f"daily:{scope}:{current_user['uid']}", limit, 86400)
        return current_user

    return dependency
