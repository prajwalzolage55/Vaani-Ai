"""
VaaniAI - Sanskrit Pronunciation & Phonetic Correction System
FastAPI Backend API Server.
"""

import os
import re
import time
import uuid
import hashlib
import logging
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from config import Config
from routers.admin import router as admin_router
from services.auth_service import get_current_user
from services.db_service import db_service
from services.free_mode_service import analyze_free_mode
from services.gemini_service import gemini_service
from services.rate_limiter import auth_rate_limit, daily_rate_limit, rate_limit
from services.translator_service import TranslatorError, translator_service

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("vaaniai.api")

os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)

_UPLOAD_CHUNK_SIZE = 1024 * 1024  # 1 MB streaming chunks
_MULTIPART_OVERHEAD = 64 * 1024   # multipart boundaries + form fields


class UploadTooLargeError(Exception):
    """An uploaded file exceeded Config.MAX_CONTENT_LENGTH during streaming."""


_AUDIO_SIGNATURES = (
    b"RIFF", b"OggS", b"\x1aE\xdf\xa3", b"ID3", b"ftyp",
)


def _has_valid_mp3_frame(data: bytes) -> bool:
    if len(data) < 2 or data[0] != 0xFF:
        return False
    # MPEG audio sync word: bit 12..11 set, 0xF3/0xF2/0xFA valid layer/bitrate combos
    return (data[1] & 0xE0) == 0xE0 and data[1] != 0xFF


def _has_valid_audio_signature(data: bytes) -> bool:
    if not data:
        return False
    for sig in _AUDIO_SIGNATURES:
        if data.startswith(sig):
            return True
    # ftyp may be at offset 4
    if len(data) >= 8 and data[4:8] == b"ftyp":
        return True
    return _has_valid_mp3_frame(data)


async def _save_audio_upload(audio: UploadFile, unique_name: str) -> Path:
    """Stream an upload directly to disk, aborting as soon as the size cap is exceeded.

    Never buffers the full upload in RAM; partial files are removed on failure.
    Validates audio magic bytes on the first chunk.
    """
    temp_path = Path(Config.UPLOAD_FOLDER) / unique_name
    total = 0
    first = True
    try:
        with open(temp_path, "wb") as out:
            while True:
                chunk = await audio.read(_UPLOAD_CHUNK_SIZE)
                if not chunk:
                    break
                if first:
                    if not _has_valid_audio_signature(chunk):
                        raise HTTPException(
                            status_code=400,
                            detail={"success": False, "error": "Invalid audio file content."},
                        )
                    first = False
                total += len(chunk)
                if total > Config.MAX_CONTENT_LENGTH:
                    raise UploadTooLargeError()
                await run_in_threadpool(out.write, chunk)
        return temp_path
    except Exception:
        _cleanup_audio_files(temp_path)
        raise
    finally:
        await audio.close()


def _reject_oversized_content_length(request: Request):
    """Fast-reject oversized requests before multipart parsing buffers the body."""
    raw_len = request.headers.get("content-length")
    if raw_len and raw_len.isdigit():
        if int(raw_len) > Config.MAX_CONTENT_LENGTH + _MULTIPART_OVERHEAD:
            raise HTTPException(
                status_code=413,
                detail={"success": False, "error": "Audio file exceeds maximum size limit (16 MB)."},
            )


def _safe_filename(filename: str) -> str:
    """Sanitize uploaded filenames without external dependencies."""
    base = Path(filename or "").name.strip()
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", base).lstrip(".")
    return cleaned


def _uid_tag(uid: str) -> str:
    """Short non-reversible tag binding temp upload tokens to a specific user."""
    return hashlib.sha256(uid.encode("utf-8")).hexdigest()[:12]


def _is_allowed_audio(filename: str) -> bool:
    """Validate uploaded filename has an allowed audio extension."""
    if not filename or "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in Config.ALLOWED_AUDIO_EXTENSIONS


def _resolve_upload_token(audio_token: str, uid: str | None = None) -> Path | None:
    """Resolve an audio_token strictly inside Config.UPLOAD_FOLDER and scoped to uid."""
    if not audio_token or not isinstance(audio_token, str):
        return None
    safe_name = _safe_filename(audio_token)
    if not safe_name or safe_name != audio_token or not safe_name.startswith("free_"):
        return None
    if uid and not safe_name.startswith(f"free_{_uid_tag(uid)}_"):
        return None
    upload_root = Path(Config.UPLOAD_FOLDER).resolve()
    candidate = (upload_root / safe_name).resolve()
    if candidate.parent != upload_root or not candidate.exists():
        return None
    return candidate


def _cleanup_audio_files(*paths):
    """Remove temporary audio files and any converted .wav sibling files."""
    for p in paths:
        if not p:
            continue
        path_obj = Path(p)
        for target in (path_obj, path_obj.with_suffix(".wav")):
            try:
                if target.exists() and target.is_file():
                    os.remove(target)
            except Exception:
                pass


def _cleanup_expired_free_uploads(max_age_seconds: int = 1800):
    """Delete uncompleted Free Mode temporary uploads older than max_age_seconds."""
    upload_root = Path(Config.UPLOAD_FOLDER)
    if not upload_root.exists():
        return
    cutoff = time.time() - max_age_seconds
    for entry in upload_root.iterdir():
        if not entry.is_file():
            continue
        if entry.name.startswith("free_") or entry.suffix.lower() == ".wav":
            try:
                if entry.stat().st_mtime < cutoff:
                    os.remove(entry)
            except Exception:
                pass


@asynccontextmanager
async def lifespan(_app: FastAPI):
    _cleanup_expired_free_uploads()
    yield
    _cleanup_expired_free_uploads()


app = FastAPI(
    title="VaaniAI Phonetics API",
    version="2.0.0",
    docs_url="/docs" if Config.DEBUG else None,
    redoc_url="/redoc" if Config.DEBUG else None,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=Config.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Apply HTTP security headers and prevent caching of private API responses."""
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), geolocation=(), microphone=(self)")
    forwarded_proto = request.headers.get("x-forwarded-proto", "").split(",")[0].strip().lower()
    if request.url.scheme == "https" or forwarded_proto == "https":
        response.headers.setdefault(
            "Strict-Transport-Security",
            "max-age=31536000; includeSubDomains",
        )
    if request.url.path.startswith(("/api/admin", "/api/profile", "/api/progress", "/api/attempts", "/api/analyze", "/api/free/", "/api/translate")):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException):
    content = exc.detail if isinstance(exc.detail, dict) else {"success": False, "error": str(exc.detail)}
    return JSONResponse(status_code=exc.status_code, content=content, headers=exc.headers)


@app.exception_handler(UploadTooLargeError)
async def upload_too_large_handler(_request: Request, _exc: UploadTooLargeError):
    return JSONResponse(
        status_code=413,
        content={"success": False, "error": "Audio file exceeds maximum size limit (16 MB)."},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception):
    logger.error(f"Unhandled backend exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"success": False, "error": "An internal server error occurred."},
    )


# -------------------------------------------------------------
# Request Schemas
# -------------------------------------------------------------

class ProfileUpdateRequest(BaseModel):
    display_name: str | None = None
    preferred_language: str | None = None
    level: str | None = None
    daily_goal: Any = None
    bio: str | None = None
    timezone: str | None = Field(default=None, max_length=64)


class FreeIdentifyRequest(BaseModel):
    heard_text: str = ""
    audio_token: str = ""
    force_demo: bool = False


class FreeAnalyzeRequest(BaseModel):
    heard_text: str = ""
    intended_text: str = ""
    audio_token: str = ""


class TranslateRequest(BaseModel):
    text: str = ""
    source_language: str = "auto"
    target_language: str = "sanskrit"
    provider: str = "groq"
    model: str | None = None
    include_grammar: bool = False
    auto_correct: bool = True
    save_history: bool = True
    force_demo: bool = False


class TranslateTTSRequest(BaseModel):
    text: str = ""
    language: str = "sanskrit"


# -------------------------------------------------------------
# Public Catalog & Health Endpoints
# -------------------------------------------------------------

app.include_router(admin_router)


@app.get("/api/health")
async def health():
    """Health check / warm-up endpoint for Render + Vercel proxy."""
    return {
        "status": "healthy",
        "app": "VaaniAI",
        "version": "2.0.0",
        "iks_foundation": "Pāṇinīya Śikṣā (पाणिनीय शिक्षा)",
        "supabase_connected": db_service.is_supabase_connected(),
        "gemini_model": Config.GEMINI_MODEL,
        "gemini_configured": bool(Config.GEMINI_API_KEY),
        "demo_mode": Config.DEMO_MODE,
    }


@app.get("/api/items")
async def get_items(level: str | None = None, language: str | None = None):
    """Fetch Sanskrit/Hindi practice exercises filtered by level and language."""
    try:
        items = await run_in_threadpool(db_service.get_items, level=level, language=language)
        return {"success": True, "count": len(items), "items": items}
    except Exception as e:
        logger.error(f"Error in GET /api/items: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to fetch practice items"})


@app.get("/api/sounds")
async def get_all_sounds():
    """Fetch complete 56-phoneme catalog."""
    try:
        sounds = await run_in_threadpool(db_service.get_all_sounds)
        return {"success": True, "count": len(sounds), "sounds": sounds}
    except Exception as e:
        logger.error(f"Error in GET /api/sounds: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to fetch sound catalog"})


@app.get("/api/sounds/{symbol}")
async def get_sound(symbol: str):
    """Fetch phonetic metadata for a specific Devanagari sound."""
    try:
        sound = await run_in_threadpool(db_service.get_sound, symbol)
        if not sound:
            return JSONResponse(
                status_code=404,
                content={"success": False, "error": f"Phonetic sound '{symbol}' not found in catalog"},
            )
        return {"success": True, "sound": sound}
    except Exception as e:
        logger.error(f"Error in GET /api/sounds/{symbol}: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to fetch sound metadata"})


# -------------------------------------------------------------
# Authenticated User Profile Endpoints
# -------------------------------------------------------------

def _get_or_create_profile(user: dict) -> dict:
    uid = user["uid"]
    profile = db_service.get_user_profile(uid)
    if not profile:
        profile = db_service.upsert_user_profile(
            uid=uid,
            email=user.get("email", ""),
            display_name=user.get("name", ""),
            photo_url=user.get("picture", ""),
            auth_provider=user.get("provider", "password"),
        )
    return profile


@app.get("/api/profile", dependencies=[Depends(rate_limit(60, 60, "profile"))])
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Return authenticated user's profile and personal growth summary."""
    uid = current_user["uid"]
    profile = await run_in_threadpool(_get_or_create_profile, current_user)
    growth = await run_in_threadpool(db_service.get_user_growth_summary, uid, profile.get("timezone"))
    return {"success": True, "profile": profile, "growth": growth}


@app.put("/api/profile")
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: dict = Depends(get_current_user),
):
    """Update allowed learning preferences for the authenticated user."""
    uid = current_user["uid"]
    await run_in_threadpool(_get_or_create_profile, current_user)
    updates = payload.model_dump(exclude_none=True)
    profile = await run_in_threadpool(db_service.update_user_profile, uid, updates)
    growth = await run_in_threadpool(db_service.get_user_growth_summary, uid, profile.get("timezone"))
    return {"success": True, "profile": profile, "growth": growth}


# -------------------------------------------------------------
# Practice Mode Pronunciation Analysis
# -------------------------------------------------------------

@app.post("/api/analyze", dependencies=[Depends(_reject_oversized_content_length)])
async def analyze_pronunciation(
    item_id: str | None = Form(default=None),
    force_demo: str = Form(default="false"),
    audio: UploadFile | None = File(default=None),
    current_user: dict = Depends(auth_rate_limit(20, 60, "analyze")),
    _daily: dict = Depends(daily_rate_limit(50, "analyze")),
):
    """Evaluate recorded or sample pronunciation for a target practice item."""
    if not item_id:
        return JSONResponse(status_code=400, content={"success": False, "error": "Missing required field: item_id"})

    target_item = await run_in_threadpool(db_service.get_item_by_id, item_id)
    if not target_item:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Target item '{item_id}' not found"})

    is_demo_req = force_demo.lower() in ("true", "1")
    user_id = current_user["uid"]
    temp_path: Path | None = None

    if audio and audio.filename:
        safe_name = _safe_filename(audio.filename)
        if not _is_allowed_audio(safe_name):
            return JSONResponse(
                status_code=400,
                content={
                    "success": False,
                    "error": f"Unsupported audio format. Allowed formats: {', '.join(sorted(Config.ALLOWED_AUDIO_EXTENSIONS))}",
                },
            )
        unique_name = f"{uuid.uuid4().hex}_{safe_name}"
        temp_path = await _save_audio_upload(audio, unique_name)
        logger.info(f"Saved uploaded audio to: {temp_path}")

    try:
        analysis_result = await run_in_threadpool(
            gemini_service.analyze_audio,
            audio_path=temp_path,
            target_item=target_item,
            is_demo_requested=is_demo_req,
        )

        saved_attempt = await run_in_threadpool(
            db_service.save_attempt,
            user_id=user_id,
            item_id=item_id,
            score=analysis_result["score"],
            errors=analysis_result["errors"],
            recognized_text=analysis_result.get("recognized_text", ""),
            target_text=target_item.get("text", "") or target_item.get("title", ""),
            char_results=analysis_result.get("char_results", []),
            tip=analysis_result.get("tip", ""),
        )

        return {
            "success": True,
            "attempt_id": saved_attempt.get("_id"),
            "target_item": target_item,
            "score": analysis_result["score"],
            "overall_clarity": analysis_result.get("overall_clarity", 95),
            "recognized_text": analysis_result.get("recognized_text", ""),
            "recognized_transliteration": analysis_result.get("recognized_transliteration", ""),
            "tip": analysis_result["tip"],
            "errors": analysis_result["errors"],
            "char_results": analysis_result["char_results"],
            "demo_mode": analysis_result.get("demo_mode", Config.DEMO_MODE),
        }
    except Exception as e:
        logger.error(f"Error during pronunciation analysis: {e}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": "Failed to analyze pronunciation. Please try again."},
        )
    finally:
        _cleanup_audio_files(temp_path)


# -------------------------------------------------------------
# User Progress & Attempt History Endpoints
# -------------------------------------------------------------

@app.get("/api/progress", dependencies=[Depends(rate_limit(60, 60, "progress"))])
@app.get("/api/progress/{user_id}", dependencies=[Depends(rate_limit(60, 60, "progress"))])
async def get_progress(
    user_id: str | None = None,
    current_user: dict = Depends(get_current_user),
):
    """Fetch attempt history and weak sounds grouped by varga for the authenticated user."""
    uid = current_user["uid"]
    target_uid = uid if (not user_id or user_id == "me") else user_id
    if target_uid != uid:
        return JSONResponse(
            status_code=403,
            content={"success": False, "error": "Forbidden: cannot access another user's progress"},
        )

    try:
        progress = await run_in_threadpool(db_service.get_user_progress, uid)
        growth = await run_in_threadpool(db_service.get_user_growth_summary, uid)
        return {"success": True, "progress": progress, "growth": growth}
    except Exception as e:
        logger.error(f"Error in GET /api/progress: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to fetch progress"})


@app.delete("/api/progress")
@app.delete("/api/progress/{user_id}")
async def clear_user_history(
    user_id: str | None = None,
    current_user: dict = Depends(get_current_user),
):
    """Clear all session attempt history for the authenticated user."""
    uid = current_user["uid"]
    target_uid = uid if (not user_id or user_id == "me") else user_id
    if target_uid != uid:
        return JSONResponse(
            status_code=403,
            content={"success": False, "error": "Forbidden: cannot delete another user's history"},
        )

    try:
        deleted_count = await run_in_threadpool(db_service.delete_all_attempts, uid)
        return {
            "success": True,
            "deleted_count": deleted_count,
            "message": f"Successfully deleted {deleted_count} session history records.",
        }
    except Exception as e:
        logger.error(f"Error in DELETE /api/progress: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to clear history"})


@app.get("/api/attempts/{attempt_id}")
async def get_attempt_details(
    attempt_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Fetch full diagnostic details for a single attempt owned by the authenticated user."""
    try:
        attempt = await run_in_threadpool(db_service.get_attempt_by_id, attempt_id)
        if not attempt:
            return JSONResponse(status_code=404, content={"success": False, "error": f"Attempt '{attempt_id}' not found"})
        if attempt.get("user_id") != current_user["uid"]:
            return JSONResponse(status_code=403, content={"success": False, "error": "Forbidden: attempt belongs to another user"})
        return {"success": True, "attempt": attempt}
    except Exception as e:
        logger.error(f"Error in GET /api/attempts/{attempt_id}: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to fetch attempt"})


@app.delete("/api/attempts/{attempt_id}")
async def delete_attempt_record(
    attempt_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Delete an individual attempt owned by the authenticated user."""
    uid = current_user["uid"]
    try:
        existing = await run_in_threadpool(db_service.get_attempt_by_id, attempt_id)
        if not existing:
            return JSONResponse(
                status_code=404,
                content={"success": False, "error": f"Attempt '{attempt_id}' not found or already deleted"},
            )
        if existing.get("user_id") != uid:
            return JSONResponse(
                status_code=403,
                content={"success": False, "error": "Forbidden: cannot delete another user's attempt"},
            )
        deleted = await run_in_threadpool(db_service.delete_attempt, attempt_id, user_id=uid)
        if not deleted:
            return JSONResponse(
                status_code=404,
                content={"success": False, "error": f"Attempt '{attempt_id}' not found or already deleted"},
            )
        return {"success": True, "message": "Attempt deleted successfully"}
    except Exception as e:
        logger.error(f"Error in DELETE /api/attempts/{attempt_id}: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to delete attempt"})


# -------------------------------------------------------------
# Free Mode API Endpoints (3-Pass Pipeline)
# -------------------------------------------------------------

@app.post("/api/free/transcribe", dependencies=[Depends(_reject_oversized_content_length)])
async def free_transcribe(
    force_demo: str = Form(default="false"),
    audio: UploadFile | None = File(default=None),
    current_user: dict = Depends(auth_rate_limit(15, 60, "free_transcribe")),
    _daily: dict = Depends(daily_rate_limit(50, "free_transcribe")),
):
    """FREE MODE Pass 1: Upload audio -> transcribe to Devanagari."""
    _cleanup_expired_free_uploads()

    if force_demo.lower() in ("true", "1"):
        result = await run_in_threadpool(gemini_service.transcribe_audio_free, None, is_demo_requested=True)
        return {
            "success": True,
            "heard_text": result.get("heard_text", ""),
            "heard_transliteration": result.get("heard_transliteration", ""),
            "clarity": result.get("clarity", 93),
            "audio_token": "",
            "demo_mode": True,
        }

    if not audio or not audio.filename:
        return JSONResponse(status_code=400, content={"success": False, "error": "No audio file provided"})

    safe_name = _safe_filename(audio.filename)
    if not _is_allowed_audio(safe_name):
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": f"Unsupported audio format. Allowed formats: {', '.join(sorted(Config.ALLOWED_AUDIO_EXTENSIONS))}",
            },
        )

    unique_name = f"free_{_uid_tag(current_user['uid'])}_{uuid.uuid4().hex}_{safe_name}"
    temp_path = await _save_audio_upload(audio, unique_name)
    logger.info(f"Free Mode: saved audio to {temp_path}")

    try:
        result = await run_in_threadpool(gemini_service.transcribe_audio_free, temp_path)
        if result.get("error"):
            _cleanup_audio_files(temp_path)
            err_text = str(result.get("error") or "").lower()
            if "429" in err_text or "quota" in err_text or "rate" in err_text or "resource_exhausted" in err_text:
                return JSONResponse(
                    status_code=429,
                    content={"success": False, "error": "Gemini is temporarily rate-limited. Please wait a moment and try again."},
                )
            if "503" in err_text or "unavailable" in err_text or "overloaded" in err_text or "timeout" in err_text:
                return JSONResponse(
                    status_code=503,
                    content={"success": False, "error": "Gemini is temporarily busy. Please try again shortly."},
                )
            return JSONResponse(status_code=500, content={"success": False, "error": "Transcription failed. Please try again."})

        return {
            "success": True,
            "heard_text": result.get("heard_text", ""),
            "heard_transliteration": result.get("heard_transliteration", ""),
            "clarity": result.get("clarity", 0),
            "audio_token": unique_name,
        }
    except Exception as e:
        _cleanup_audio_files(temp_path)
        logger.error(f"Free Mode Pass 1 error: {e}", exc_info=True)
        return JSONResponse(status_code=500, content={"success": False, "error": "Transcription failed. Please try again."})


@app.post("/api/free/identify")
async def free_identify(
    payload: FreeIdentifyRequest,
    _current_user: dict = Depends(auth_rate_limit(15, 60, "free_identify")),
):
    """FREE MODE Pass 2: Identify the shloka from transcribed text."""
    if not payload.heard_text:
        return JSONResponse(status_code=400, content={"success": False, "error": "No heard_text provided"})

    try:
        result = await run_in_threadpool(
            gemini_service.identify_shloka,
            payload.heard_text,
            is_demo_requested=bool(payload.force_demo),
        )
        return {
            "success": True,
            "source": result.get("source", "Unknown"),
            "standard_text": result.get("standard_text", payload.heard_text),
            "standard_transliteration": result.get("standard_transliteration", ""),
            "meaning": result.get("meaning", ""),
            "iks_analysis": result.get("iks_analysis", {}),
        }
    except Exception as e:
        logger.error(f"Free Mode Pass 2 error: {e}", exc_info=True)
        return JSONResponse(status_code=500, content={"success": False, "error": "Shloka identification failed. Please try again."})


@app.post("/api/free/analyze")
async def free_analyze(
    payload: FreeAnalyzeRequest,
    current_user: dict = Depends(auth_rate_limit(15, 60, "free_analyze")),
):
    """FREE MODE Pass 3: Full phonetic analysis against the intended standard verse."""
    if not payload.heard_text or not payload.intended_text:
        return JSONResponse(
            status_code=400,
            content={"success": False, "error": "Both heard_text and intended_text are required"},
        )

    uid = current_user["uid"]
    audio_path = _resolve_upload_token(payload.audio_token, uid=uid)

    try:
        recheck_segments = []
        if audio_path:
            recheck_segments = await run_in_threadpool(
                gemini_service.recheck_audio_detailed,
                audio_path,
                payload.heard_text,
                payload.intended_text,
            )

        analysis = await run_in_threadpool(
            analyze_free_mode,
            payload.heard_text,
            payload.intended_text,
            recheck_segments,
        )

        saved_attempt = await run_in_threadpool(
            db_service.save_attempt,
            user_id=uid,
            item_id="free_mode",
            score=analysis["score"],
            errors=analysis["errors"],
            recognized_text=payload.heard_text,
            target_text=payload.intended_text,
            char_results=analysis.get("char_results", []),
            tip=analysis.get("tip", ""),
        )

        return {
            "success": True,
            "score": analysis["score"],
            "raw_accuracy": analysis["raw_accuracy"],
            "total_phonemes": analysis["total_phonemes"],
            "matched_phonemes": analysis["matched_phonemes"],
            "error_count": analysis["error_count"],
            "char_results": analysis["char_results"],
            "errors": analysis["errors"],
            "tip": analysis["tip"],
            "heard_text": payload.heard_text,
            "intended_text": payload.intended_text,
            "attempt_id": saved_attempt.get("_id"),
        }
    except Exception as e:
        logger.error(f"Free Mode Pass 3 error: {e}", exc_info=True)
        return JSONResponse(status_code=500, content={"success": False, "error": "Pronunciation analysis failed. Please try again."})
    finally:
        _cleanup_audio_files(audio_path)


# -------------------------------------------------------------
# Multilingual Sanskrit Translator Endpoints (Zero Gemini Usage)
# -------------------------------------------------------------

@app.get("/api/translate/options")
async def get_translator_options(_current_user: dict = Depends(get_current_user)):
    """Return available translator providers, free OpenRouter models, STT, and TTS status."""
    return {"success": True, **translator_service.get_available_options()}


@app.post("/api/translate")
async def translate_to_sanskrit(
    payload: TranslateRequest,
    current_user: dict = Depends(auth_rate_limit(20, 60, "translate")),
    _daily: dict = Depends(daily_rate_limit(100, "translate")),
):
    """Translate English, Hindi, or Marathi text into Devanagari Sanskrit."""
    uid = current_user["uid"]
    try:
        result = await run_in_threadpool(
            translator_service.translate_text,
            source_text=payload.text,
            source_lang=payload.source_language,
            target_lang=payload.target_language,
            provider=payload.provider,
            model=payload.model,
            include_grammar=payload.include_grammar,
            auto_correct=payload.auto_correct,
            force_demo=payload.force_demo,
            db_service=db_service,
        )
        saved_id = None
        if payload.save_history:
            saved = await run_in_threadpool(db_service.save_translation, uid, result)
            saved_id = saved.get("_id")

        return {"success": True, "translation_id": saved_id, **result}
    except TranslatorError as te:
        return JSONResponse(
            status_code=te.status_code,
            content={"success": False, "error": str(te), "code": te.code},
        )
    except Exception as e:
        logger.error(f"Translator error: {e}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": "Translation failed. Please try again."},
        )


@app.post("/api/translate/stt", dependencies=[Depends(_reject_oversized_content_length)])
async def translate_speech_to_text(
    source_language: str = Form(default="auto"),
    force_demo: str = Form(default="false"),
    sample_index: int = Form(default=0),
    audio: UploadFile | None = File(default=None),
    current_user: dict = Depends(auth_rate_limit(15, 60, "translate_stt")),
    _daily: dict = Depends(daily_rate_limit(100, "translate_stt")),
):
    """Convert English, Hindi, or Marathi voice input to text via Groq Whisper (never uses Gemini)."""
    is_demo_req = force_demo.lower() in ("true", "1")
    temp_path: Path | None = None

    if not is_demo_req and audio and audio.filename:
        safe_name = _safe_filename(audio.filename)
        if not _is_allowed_audio(safe_name):
            return JSONResponse(
                status_code=400,
                content={
                    "success": False,
                    "error": f"Unsupported audio format. Allowed formats: {', '.join(sorted(Config.ALLOWED_AUDIO_EXTENSIONS))}",
                },
            )
        unique_name = f"stt_{_uid_tag(current_user['uid'])}_{uuid.uuid4().hex}_{safe_name}"
        temp_path = await _save_audio_upload(audio, unique_name)

    try:
        result = await run_in_threadpool(
            translator_service.transcribe_speech,
            audio_path=temp_path,
            source_lang=source_language,
            force_demo=is_demo_req,
            sample_index=sample_index,
        )
        return {"success": True, **result}
    except TranslatorError as te:
        return JSONResponse(
            status_code=te.status_code,
            content={"success": False, "error": str(te), "code": te.code},
        )
    except Exception as e:
        logger.error(f"Translator STT error: {e}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": "Speech recognition failed. Please try again."},
        )
    finally:
        _cleanup_audio_files(temp_path)


@app.post("/api/translate/tts")
async def translate_text_to_speech(
    payload: TranslateTTSRequest,
    _current_user: dict = Depends(auth_rate_limit(25, 60, "translate_tts")),
):
    """Synthesize spoken Sanskrit audio via Bhashini (Option A) or return browser fallback signal."""
    try:
        result = await run_in_threadpool(
            translator_service.synthesize_sanskrit_speech,
            payload.text,
            language=payload.language,
        )
        return {"success": True, **result}
    except TranslatorError as te:
        return JSONResponse(
            status_code=te.status_code,
            content={"success": False, "error": str(te), "code": te.code},
        )
    except Exception as e:
        logger.error(f"Translator TTS error: {e}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": "Speech generation failed. Please try again."},
        )


@app.get("/api/translate/history", dependencies=[Depends(rate_limit(60, 60, "translate_history"))])
async def get_translator_history(current_user: dict = Depends(get_current_user)):
    """Fetch saved Sanskrit translations owned by the authenticated user."""
    uid = current_user["uid"]
    try:
        history = await run_in_threadpool(db_service.get_translation_history, uid)
        return {"success": True, "count": len(history), "history": history}
    except Exception as e:
        logger.error(f"Error in GET /api/translate/history: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to fetch translation history"})


@app.delete("/api/translate/history", dependencies=[Depends(rate_limit(60, 60, "translate_history"))])
async def clear_translator_history(current_user: dict = Depends(get_current_user)):
    """Clear all saved translations for the authenticated user."""
    uid = current_user["uid"]
    try:
        deleted_count = await run_in_threadpool(db_service.clear_translation_history, uid)
        return {"success": True, "deleted_count": deleted_count}
    except Exception as e:
        logger.error(f"Error in DELETE /api/translate/history: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to clear translation history"})


@app.delete("/api/translate/history/{translation_id}")
async def delete_translator_history_item(
    translation_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Delete a single translation record owned by the authenticated user."""
    uid = current_user["uid"]
    try:
        existing = await run_in_threadpool(db_service.get_translation_by_id, translation_id)
        if not existing:
            return JSONResponse(status_code=404, content={"success": False, "error": "Translation record not found"})
        if existing.get("user_id") != uid:
            return JSONResponse(status_code=403, content={"success": False, "error": "Forbidden: cannot delete another user's translation"})
        deleted = await run_in_threadpool(db_service.delete_translation, translation_id, user_id=uid)
        if not deleted:
            return JSONResponse(status_code=404, content={"success": False, "error": "Translation record not found"})
        return {"success": True, "message": "Translation removed from history"}
    except Exception as e:
        logger.error(f"Error in DELETE /api/translate/history/{translation_id}: {e}")
        return JSONResponse(status_code=500, content={"success": False, "error": "Failed to delete translation record"})


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=Config.PORT, reload=Config.DEBUG)
