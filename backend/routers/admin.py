"""
Admin Profile & Control Panel API for VaaniAI.
Every route in this router enforces `require_admin` (Firebase token + verified email
+ live Supabase server-side role lookup), rate limiting, and audit logging.
"""

import logging
import re
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, ConfigDict, Field, field_validator

from config import Config
from services.auth_service import require_admin
from services.db_service import db_service
from services.firebase_admin_service import delete_firebase_user, is_firebase_admin_configured
from services.rate_limiter import limiter
from services.translator_service import translator_service

logger = logging.getLogger("vaaniai.admin")

router = APIRouter(prefix="/api/admin", dependencies=[Depends(require_admin)])

_READ_LIMIT = (60, 60)
_WRITE_LIMIT = (20, 60)

# Settings always use an object shape so GET defaults and PUT payloads agree.
_DEFAULT_SETTINGS: dict[str, dict[str, Any]] = {
    "maintenance_mode": {"enabled": False},
    "registrations_open": {"enabled": True},
}


def _check_rate_limit(request: Request, kind: str):
    limit, window = _READ_LIMIT if kind == "read" else _WRITE_LIMIT
    actor = getattr(request.state, "current_uid", "unknown")
    allowed, retry_after = limiter.is_allowed(f"admin_{kind}:{actor}", limit, window)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={
                "success": False,
                "error": "Too many admin requests. Please wait a moment and try again.",
                "code": "ADMIN_RATE_LIMITED",
                "retry_after": retry_after,
            },
            headers={"Retry-After": str(retry_after)},
        )


def _audit_sync(request: Request, action: str, target_type: str, target_id: str = "", metadata=None):
    db_service.admin_log_action(
        actor_uid=getattr(request.state, "current_uid", ""),
        actor_email=getattr(request.state, "admin_email", "")
        or getattr(request.state, "current_user", {}).get("email", ""),
        action=action,
        target_type=target_type,
        target_id=str(target_id or ""),
        metadata=metadata or {},
    )


async def _audit(request: Request, action: str, target_type: str, target_id: str = "", metadata=None):
    await run_in_threadpool(_audit_sync, request, action, target_type, target_id, metadata)


def _error(code: str, message: str, http_status: int = 400):
    raise HTTPException(
        status_code=http_status,
        detail={"success": False, "error": message, "code": code},
    )


# ---------------------------------------------------------------------------
# Request Schemas (strict validation, capped sizes)
# ---------------------------------------------------------------------------

class AdminRoleUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    role: Literal["user", "admin"]


class AdminStatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    is_suspended: bool
    reason: str = Field(default="", max_length=280)


class ConfirmRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    confirm: bool = False


class SettingUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    # Accept a bare boolean for convenience, but always persist/return the object shape.
    value: bool | dict[str, Any] = Field(default_factory=dict)

    @field_validator("value")
    @classmethod
    def _limit_value_keys(cls, v: bool | dict[str, Any]) -> bool | dict[str, Any]:
        if isinstance(v, dict) and len(v) > 20:
            raise ValueError("Setting value must have at most 20 keys")
        return v

    def normalized_value(self) -> dict[str, Any]:
        if isinstance(self.value, bool):
            return {"enabled": self.value}
        return self.value


class PracticeItemRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)
    item_id: str | None = Field(default=None, alias="_id", max_length=80, pattern=r"^[A-Za-z0-9_.-]+$")
    text: str = Field(default="", max_length=400)
    transliteration: str = Field(default="", max_length=400)
    meaning: str = Field(default="", max_length=1000)
    title: str = Field(default="", max_length=200)
    type: str = Field(default="letter", max_length=40)
    language: Literal["sanskrit", "hindi"] = "sanskrit"
    level: Literal["beginner", "intermediate"] = "beginner"
    focus_sounds: list[str] = Field(default_factory=list, max_length=20)
    sthana_primary: str = Field(default="", max_length=60)
    audio_url: str = Field(default="", max_length=500)


class SoundUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    roman: str = Field(default="", max_length=40)
    type: str = Field(default="consonant", max_length=40)
    varga: str = Field(default="", max_length=60)
    sthana: str = Field(default="", max_length=60)
    sthana_name: str = Field(default="", max_length=200)
    sthana_desc: str = Field(default="", max_length=1000)
    sutra: str = Field(default="", max_length=400)
    ghosha: bool = False
    mahaprana: bool = False
    anatomical_tip: str = Field(default="", max_length=1000)


def _validate_symbol(symbol: str) -> str:
    clean = str(symbol or "").strip()
    if not clean or len(clean) > 4 or not re.fullmatch(r"[\w]+", clean, re.UNICODE):
        _error("INVALID_SYMBOL", "Invalid phonetic symbol.")
    return clean


def _validate_setting_key(key: str) -> str:
    clean = str(key or "").strip().lower()
    if not re.fullmatch(r"[a-z][a-z0-9_]{0,49}", clean):
        _error("INVALID_SETTING_KEY", "Setting key must be lowercase letters, digits or underscores.")
    return clean


# ---------------------------------------------------------------------------
# Overview & Health
# ---------------------------------------------------------------------------

@router.get("/overview")
async def admin_overview(request: Request):
    _check_rate_limit(request, "read")
    stats = await run_in_threadpool(db_service.get_overview_stats)
    return {
        "success": True,
        "stats": stats,
        "health": {
            "supabase_connected": True,
            "gemini_configured": bool(Config.GEMINI_API_KEY),
            "groq_configured": bool(Config.GROQ_API_KEY),
            "openrouter_configured": bool(Config.OPENROUTER_API_KEY),
            "firebase_admin_configured": is_firebase_admin_configured(),
        },
    }


# ---------------------------------------------------------------------------
# User Management
# ---------------------------------------------------------------------------

@router.get("/users")
async def admin_list_users(
    request: Request,
    search: str = "",
    role: Literal["user", "admin", ""] = "",
    status: Literal["active", "suspended", ""] = "",
    limit: int = Query(25, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    _check_rate_limit(request, "read")
    users, total = await run_in_threadpool(
        db_service.admin_list_users, search, role, status, limit, offset
    )
    return {"success": True, "users": users, "total": total, "limit": limit, "offset": offset}


@router.get("/users/{uid}")
async def admin_get_user(uid: str, request: Request):
    _check_rate_limit(request, "read")
    detail = await run_in_threadpool(db_service.admin_get_user_detail, uid)
    if not detail:
        _error("USER_NOT_FOUND", "User not found.", 404)
    return {"success": True, **detail}


@router.patch("/users/{uid}/role")
async def admin_update_user_role(uid: str, payload: AdminRoleUpdate, request: Request):
    _check_rate_limit(request, "write")
    actor_uid = getattr(request.state, "current_uid", "")
    if uid == actor_uid:
        _error("SELF_MODIFICATION_BLOCKED", "You cannot change your own role.")

    target = await run_in_threadpool(db_service.get_user_admin_record, uid)
    if not target:
        _error("USER_NOT_FOUND", "User not found.", 404)

    if target.get("role") == "admin" and payload.role == "user":
        admin_count = await run_in_threadpool(db_service.admin_count_admins)
        if admin_count <= 1:
            _error("LAST_ADMIN_PROTECTED", "Cannot demote the last remaining administrator.")

    updated = await run_in_threadpool(db_service.admin_set_user_role, uid, payload.role)
    if not updated:
        _error("UPDATE_FAILED", "Could not update user role.", 500)

    await _audit(
        request,
        "user.role.update",
        "user",
        uid,
        {"before": target.get("role"), "after": payload.role},
    )
    return {"success": True, "profile": updated}


@router.patch("/users/{uid}/status")
async def admin_update_user_status(uid: str, payload: AdminStatusUpdate, request: Request):
    _check_rate_limit(request, "write")
    actor_uid = getattr(request.state, "current_uid", "")
    if uid == actor_uid and payload.is_suspended:
        _error("SELF_MODIFICATION_BLOCKED", "You cannot suspend your own account.")

    target = await run_in_threadpool(db_service.get_user_admin_record, uid)
    if not target:
        _error("USER_NOT_FOUND", "User not found.", 404)

    if target.get("role") == "admin" and payload.is_suspended:
        admin_count = await run_in_threadpool(db_service.admin_count_admins)
        if admin_count <= 1:
            _error("LAST_ADMIN_PROTECTED", "Cannot suspend the last remaining administrator.")

    updated = await run_in_threadpool(db_service.admin_set_user_suspended, uid, payload.is_suspended)
    if not updated:
        _error("UPDATE_FAILED", "Could not update account status.", 500)

    await _audit(
        request,
        "user.status.update",
        "user",
        uid,
        {
            "before": bool(target.get("is_suspended")),
            "after": bool(payload.is_suspended),
            "reason": payload.reason.strip(),
        },
    )
    return {"success": True, "profile": updated}


@router.delete("/users/{uid}")
async def admin_delete_user(uid: str, payload: ConfirmRequest, request: Request):
    _check_rate_limit(request, "write")
    if not payload.confirm:
        _error("CONFIRMATION_REQUIRED", "Set confirm=true to permanently delete a user.")

    actor_uid = getattr(request.state, "current_uid", "")
    if uid == actor_uid:
        _error("SELF_DELETION_BLOCKED", "You cannot delete your own account.")

    target = await run_in_threadpool(db_service.get_user_admin_record, uid)
    if not target:
        _error("USER_NOT_FOUND", "User not found.", 404)

    if target.get("role") == "admin":
        admin_count = await run_in_threadpool(db_service.admin_count_admins)
        if admin_count <= 1:
            _error("LAST_ADMIN_PROTECTED", "Cannot delete the last remaining administrator.")

    if not is_firebase_admin_configured():
        _error(
            "FIREBASE_ADMIN_NOT_CONFIGURED",
            "Firebase Admin credentials are required to delete the Firebase Auth account.",
            503,
        )

    deleted = await run_in_threadpool(db_service.admin_delete_user_data, uid)
    try:
        await run_in_threadpool(delete_firebase_user, uid)
    except Exception as e:
        logger.error(f"Firebase Auth deletion failed for {uid}: {e}")
        await _audit(
            request, "user.delete.partial", "user", uid,
            {"deleted": deleted, "firebase_auth_error": str(e)[:200]},
        )
        _error(
            "FIREBASE_AUTH_DELETE_FAILED",
            "Supabase data was removed but Firebase Auth deletion failed; check server logs.",
            500,
        )

    await _audit(request, "user.delete", "user", uid, {"deleted": deleted})
    return {"success": True, "deleted": deleted, "firebase_auth_deleted": True}


# ---------------------------------------------------------------------------
# Content Management
# ---------------------------------------------------------------------------

@router.get("/items")
async def admin_list_items(
    request: Request,
    level: Literal["beginner", "intermediate", ""] = "",
    language: Literal["sanskrit", "hindi", ""] = "",
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    _check_rate_limit(request, "read")
    items, total = await run_in_threadpool(db_service.admin_list_items, level, language, limit, offset)
    return {"success": True, "items": items, "total": total, "limit": limit, "offset": offset}


@router.post("/items", status_code=status.HTTP_201_CREATED)
async def admin_create_item(payload: PracticeItemRequest, request: Request):
    _check_rate_limit(request, "write")
    doc = payload.model_dump(by_alias=True, exclude_none=True)
    item_id = doc.get("_id")
    if not item_id:
        _error("INVALID_ITEM_ID", "A unique _id is required.")
    if await run_in_threadpool(db_service.admin_get_item, item_id):
        _error("ITEM_EXISTS", "A practice item with this ID already exists.", 409)

    created = await run_in_threadpool(db_service.admin_create_item, doc)
    if not created:
        _error("CREATE_FAILED", "Could not create practice item.", 500)
    await _audit(request, "item.create", "practice_item", item_id, {"item": doc})
    return {"success": True, "item": created}


@router.put("/items/{item_id}")
async def admin_update_item(item_id: str, payload: PracticeItemRequest, request: Request):
    _check_rate_limit(request, "write")
    existing = await run_in_threadpool(db_service.admin_get_item, item_id)
    if not existing:
        _error("ITEM_NOT_FOUND", "Practice item not found.", 404)

    merged = dict(existing)
    merged.update(payload.model_dump(by_alias=True, exclude_unset=True))
    merged["_id"] = item_id
    updated = await run_in_threadpool(db_service.admin_update_item, item_id, merged)
    if not updated:
        _error("UPDATE_FAILED", "Could not update practice item.", 500)
    await _audit(request, "item.update", "practice_item", item_id, {"item": merged})
    return {"success": True, "item": updated}


@router.delete("/items/{item_id}")
async def admin_delete_item(item_id: str, payload: ConfirmRequest, request: Request):
    _check_rate_limit(request, "write")
    if not payload.confirm:
        _error("CONFIRMATION_REQUIRED", "Set confirm=true to delete a practice item.")
    existing = await run_in_threadpool(db_service.admin_get_item, item_id)
    if not existing:
        _error("ITEM_NOT_FOUND", "Practice item not found.", 404)
    deleted = await run_in_threadpool(db_service.admin_delete_item, item_id)
    if not deleted:
        _error("DELETE_FAILED", "Could not delete practice item.", 500)
    await _audit(request, "item.delete", "practice_item", item_id)
    return {"success": True, "deleted": True}


@router.get("/sounds")
async def admin_list_sounds(request: Request):
    _check_rate_limit(request, "read")
    sounds = await run_in_threadpool(db_service.admin_list_sounds)
    return {"success": True, "count": len(sounds), "sounds": sounds}


@router.put("/sounds/{symbol}")
async def admin_update_sound(symbol: str, payload: SoundUpdateRequest, request: Request):
    _check_rate_limit(request, "write")
    clean_symbol = _validate_symbol(symbol)
    existing = await run_in_threadpool(db_service.get_sound, clean_symbol)
    if not existing:
        _error("SOUND_NOT_FOUND", "Phonetic sound not found in catalog.", 404)

    merged = dict(existing)
    merged.update(payload.model_dump(exclude_unset=True))
    merged["symbol"] = clean_symbol
    updated = await run_in_threadpool(db_service.admin_update_sound, clean_symbol, merged)
    await _audit(request, "sound.update", "sound", clean_symbol, {"sound": merged})
    return {"success": True, "sound": updated}


# ---------------------------------------------------------------------------
# Activity, Cache & Runtime Controls
# ---------------------------------------------------------------------------

@router.get("/attempts")
async def admin_list_attempts(
    request: Request,
    user_id: str = "",
    limit: int = Query(25, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    _check_rate_limit(request, "read")
    attempts, total = await run_in_threadpool(db_service.admin_list_attempts, user_id, limit, offset)
    return {"success": True, "attempts": attempts, "total": total, "limit": limit, "offset": offset}


@router.get("/translations")
async def admin_list_translations(
    request: Request,
    user_id: str = "",
    provider: str = "",
    limit: int = Query(25, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    _check_rate_limit(request, "read")
    translations, total = await run_in_threadpool(
        db_service.admin_list_translations, user_id, provider, limit, offset
    )
    return {"success": True, "translations": translations, "total": total, "limit": limit, "offset": offset}


@router.post("/cache/clear")
async def admin_clear_cache(payload: ConfirmRequest, request: Request):
    _check_rate_limit(request, "write")
    if not payload.confirm:
        _error("CONFIRMATION_REQUIRED", "Set confirm=true to clear the translation cache.")
    rows_deleted = await run_in_threadpool(db_service.admin_clear_cache)
    translator_service._translation_cache.clear()
    translator_service._tts_cache.clear()
    await _audit(request, "cache.clear", "translation_cache", "", {"rows_deleted": rows_deleted})
    return {"success": True, "rows_deleted": rows_deleted}


@router.post("/rate-limits/clear-expired")
async def admin_clear_expired_rate_limits(request: Request):
    _check_rate_limit(request, "write")
    deleted = await run_in_threadpool(db_service.admin_clear_expired_rate_limits)
    await _audit(request, "rate_limits.clear_expired", "rate_limits", "", {"rows_deleted": deleted})
    return {"success": True, "rows_deleted": deleted}


@router.get("/settings")
async def admin_get_settings(request: Request):
    _check_rate_limit(request, "read")
    settings = dict(_DEFAULT_SETTINGS)
    settings.update(await run_in_threadpool(db_service.admin_get_settings))
    return {"success": True, "settings": settings}


@router.put("/settings/{key}")
async def admin_set_setting(key: str, payload: SettingUpdateRequest, request: Request):
    _check_rate_limit(request, "write")
    clean_key = _validate_setting_key(key)
    before = dict(_DEFAULT_SETTINGS)
    before.update(await run_in_threadpool(db_service.admin_get_settings))
    previous = before.get(clean_key)
    value = payload.normalized_value()
    saved = await run_in_threadpool(
        db_service.admin_set_setting,
        clean_key,
        value,
        getattr(request.state, "current_uid", ""),
    )
    await _audit(
        request, "settings.update", "app_settings", clean_key,
        {"before": previous, "after": value},
    )
    return {"success": True, "setting": saved}


# ---------------------------------------------------------------------------
# Audit Logs (read-only, append-only storage)
# ---------------------------------------------------------------------------

@router.get("/audit-logs")
async def admin_get_audit_logs(
    request: Request,
    actor_uid: str = "",
    action: str = "",
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    _check_rate_limit(request, "read")
    logs, total = await run_in_threadpool(
        db_service.admin_get_audit_logs, actor_uid, action, limit, offset
    )
    return {"success": True, "logs": logs, "total": total, "limit": limit, "offset": offset}
