"""
VaaniAI - Sanskrit Pronunciation & Phonetic Correction System
Grounded in Indian Knowledge Systems (Shiksha, Vedanga of Phonetics).

Main Flask Application.
"""

import os
import time
import uuid
import hashlib
import logging
from pathlib import Path
from flask import Flask, request, jsonify, render_template, g, session, redirect, url_for
from flask_cors import CORS
from werkzeug.utils import secure_filename

from config import Config
from services.db_service import db_service
from services.free_mode_service import analyze_free_mode
from services.gemini_service import gemini_service
from services.plan_service import list_plans
from services.rate_limiter import rate_limit
from services.auth_service import (
    require_auth,
    require_page_auth,
    verify_firebase_id_token,
    extract_bearer_token,
)

# Logging configuration
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("vaaniai.app")

app = Flask(
    __name__,
    template_folder="templates",
    static_folder="static"
)
app.config.from_object(Config)
CORS(
    app,
    resources={r"/api/*": {"origins": Config.ALLOWED_ORIGINS}},
    supports_credentials=True,
)


@app.after_request
def add_security_headers(response):
    """Apply HTTP security headers and appropriate caching policy."""
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), geolocation=(), microphone=(self)")

    if request.path.startswith("/static/") and response.status_code == 200 and not Config.DEBUG:
        response.headers["Cache-Control"] = "public, max-age=604800"
    elif request.path.startswith(("/api/profile", "/api/progress", "/api/attempts", "/api/analyze", "/api/free/", "/api/auth/")):
        response.headers["Cache-Control"] = "no-store"

    return response

# Ensure upload directory exists
os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)


@app.context_processor
def inject_auth_context():
    """Expose Firebase web config and current session summary to all templates."""
    return {
        "firebase_config": Config.FIREBASE_WEB_CONFIG,
        "session_uid": session.get("uid"),
        "session_name": session.get("name"),
        "session_email": session.get("email"),
        "session_photo": session.get("photo_url"),
    }


def _is_safe_next_url(target: str) -> bool:
    """Allow only relative internal redirect targets (prevents open redirects)."""
    return bool(target) and target.startswith("/") and not target.startswith("//")


def _uid_tag(uid: str) -> str:
    """Short non-reversible tag binding temp upload tokens to a specific user."""
    return hashlib.sha256(uid.encode("utf-8")).hexdigest()[:12]


def _resolve_upload_token(audio_token: str, uid: str | None = None):
    """Resolve an audio_token strictly inside Config.UPLOAD_FOLDER and scoped to uid."""
    if not audio_token or not isinstance(audio_token, str):
        return None
    safe_name = secure_filename(Path(audio_token).name)
    if not safe_name or safe_name != audio_token or not safe_name.startswith("free_"):
        return None
    if uid and not safe_name.startswith(f"free_{_uid_tag(uid)}_"):
        return None
    upload_root = Path(Config.UPLOAD_FOLDER).resolve()
    candidate = (upload_root / safe_name).resolve()
    if candidate.parent != upload_root or not candidate.exists():
        return None
    return candidate


def _is_allowed_audio(filename: str) -> bool:
    """Validate uploaded filename has an allowed audio extension."""
    if not filename or "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in Config.ALLOWED_AUDIO_EXTENSIONS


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


# Purge any stale leftover temp audio files at startup
_cleanup_expired_free_uploads()

# -------------------------------------------------------------
# Frontend Page Routes
# -------------------------------------------------------------

@app.route("/")
def index():
    """Home page: Choose language, level, and start practicing."""
    return render_template(
        "index.html",
        demo_mode=Config.DEMO_MODE,
        gemini_model=Config.GEMINI_MODEL
    )


@app.route("/learn")
def learn():
    """Study Hub: Vedic heritage gallery and classical Sanskrit phonetics notes."""
    return render_template(
        "learn.html",
        demo_mode=Config.DEMO_MODE,
        gemini_model=Config.GEMINI_MODEL
    )


@app.route("/pricing")
def pricing():
    """SaaS Plans & Daily AI Quota overview."""
    uid = session.get("uid")
    current_quota = db_service.get_user_quota(uid) if uid else None
    return render_template(
        "pricing.html",
        demo_mode=Config.DEMO_MODE,
        gemini_model=Config.GEMINI_MODEL,
        plans=list_plans(),
        current_quota=current_quota,
    )


@app.route("/login")
def login():
    """Authentication page: Email/Password and Google OAuth sign-in."""
    next_url = request.args.get("next", "/dashboard")
    if not _is_safe_next_url(next_url):
        next_url = "/dashboard"
    return render_template(
        "login.html",
        demo_mode=Config.DEMO_MODE,
        gemini_model=Config.GEMINI_MODEL,
        next_url=next_url,
    )


@app.route("/practice")
@require_page_auth
def practice():
    """Practice page: Audio recording, Sthāna mouth cross-section, real-time feedback."""
    return render_template(
        "practice.html",
        demo_mode=Config.DEMO_MODE,
        gemini_model=Config.GEMINI_MODEL
    )


@app.route("/dashboard")
@require_page_auth
def dashboard():
    """Dashboard page: Attempt history, Chart.js progress graph, weak sounds by varga."""
    return render_template(
        "dashboard.html",
        demo_mode=Config.DEMO_MODE,
        gemini_model=Config.GEMINI_MODEL
    )


@app.route("/profile")
@require_page_auth
def profile_page():
    """Profile page: Personal growth summary and learner settings."""
    return render_template(
        "profile.html",
        demo_mode=Config.DEMO_MODE,
        gemini_model=Config.GEMINI_MODEL
    )

# -------------------------------------------------------------
# REST API Endpoints
# -------------------------------------------------------------

@app.route("/api/health", methods=["GET"])
def health():
    """Health check: reports system status, MongoDB state, and Gemini configuration."""
    mongo_ok = db_service.is_mongo_connected()
    gemini_configured = bool(Config.GEMINI_API_KEY)
    
    return jsonify({
        "status": "healthy",
        "app": "VaaniAI",
        "version": "1.0.0",
        "iks_foundation": "Pāṇinīya Śikṣā (पाणिनीय शिक्षा)",
        "mongo_connected": mongo_ok,
        "gemini_model": Config.GEMINI_MODEL,
        "gemini_configured": gemini_configured,
        "demo_mode": Config.DEMO_MODE
    }), 200

@app.route("/api/plans", methods=["GET"])
def get_plans():
    """Returns available SaaS subscription tiers and optionally the caller's quota."""
    uid = session.get("uid")
    return jsonify({
        "success": True,
        "plans": list_plans(),
        "current_quota": db_service.get_user_quota(uid) if uid else None,
    }), 200


@app.route("/api/items", methods=["GET"])
def get_items():
    """
    GET /api/items?level=&language=
    Fetches practice items matching criteria.
    """
    level = request.args.get("level", None)
    language = request.args.get("language", None)
    
    try:
        items = db_service.get_items(level=level, language=language)
        return jsonify({
            "success": True,
            "count": len(items),
            "items": items
        }), 200
    except Exception as e:
        logger.error(f"Error in GET /api/items: {e}")
        return jsonify({"success": False, "error": "Failed to fetch practice items"}), 500

@app.route("/api/sounds/<symbol>", methods=["GET"])
def get_sound(symbol):
    """
    GET /api/sounds/<symbol>
    Fetches phonetic metadata for a specific character.
    """
    try:
        sound = db_service.get_sound(symbol)
        if not sound:
            return jsonify({
                "success": False,
                "error": f"Phonetic sound '{symbol}' not found in catalog"
            }), 404
            
        return jsonify({
            "success": True,
            "sound": sound
        }), 200
    except Exception as e:
        logger.error(f"Error in GET /api/sounds/{symbol}: {e}")
        return jsonify({"success": False, "error": "Failed to fetch sound metadata"}), 500

@app.route("/api/sounds", methods=["GET"])
def get_all_sounds():
    """
    GET /api/sounds
    Fetches complete catalog of sounds.
    """
    try:
        sounds = db_service.get_all_sounds()
        return jsonify({
            "success": True,
            "count": len(sounds),
            "sounds": sounds
        }), 200
    except Exception as e:
        logger.error(f"Error in GET /api/sounds: {e}")
        return jsonify({"success": False, "error": "Failed to fetch sound catalog"}), 500

# -------------------------------------------------------------
# Authentication & User Profile API Endpoints
# -------------------------------------------------------------

@app.route("/api/auth/session", methods=["POST"])
@rate_limit(20, 60, "auth_session")
def create_auth_session():
    """
    Verifies a Firebase ID token, creates/updates the user's profile in DB,
    and establishes an HttpOnly Flask session cookie for page navigation.
    """
    data = request.get_json(silent=True) or {}
    token = extract_bearer_token() or data.get("id_token") or data.get("idToken")
    if not token:
        return jsonify({"success": False, "error": "Missing Firebase ID token"}), 401

    try:
        claims = verify_firebase_id_token(token)
    except Exception as e:
        logger.warning(f"Session login token verification failed: {e}")
        return jsonify({"success": False, "error": "Invalid or expired Firebase token"}), 401

    display_name = (data.get("display_name") or claims.get("name") or "").strip()
    profile = db_service.upsert_user_profile(
        uid=claims["uid"],
        email=claims.get("email", ""),
        display_name=display_name,
        photo_url=claims.get("picture", ""),
        auth_provider=claims.get("provider", "password"),
    )
    growth = db_service.get_user_growth_summary(claims["uid"])
    quota = db_service.get_user_quota(claims["uid"])

    session["uid"] = claims["uid"]
    session["email"] = profile.get("email", "")
    session["name"] = profile.get("display_name", "")
    session["photo_url"] = profile.get("photo_url", "")

    return jsonify({
        "success": True,
        "profile": profile,
        "growth": growth,
        "quota": quota,
    }), 200


@app.route("/api/auth/logout", methods=["POST"])
def clear_auth_session():
    """Clears the server-side Flask session cookie."""
    session.clear()
    return jsonify({"success": True, "message": "Signed out successfully"}), 200


@app.route("/api/profile", methods=["GET"])
@require_auth
def get_profile():
    """Returns the authenticated user's profile and personal growth summary."""
    uid = g.current_uid
    profile = db_service.get_user_profile(uid)
    if not profile:
        claims = g.current_user
        profile = db_service.upsert_user_profile(
            uid=uid,
            email=claims.get("email", ""),
            display_name=claims.get("name", ""),
            photo_url=claims.get("picture", ""),
            auth_provider=claims.get("provider", "password"),
        )
    growth = db_service.get_user_growth_summary(uid)
    quota = db_service.get_user_quota(uid)
    return jsonify({
        "success": True,
        "profile": profile,
        "growth": growth,
        "quota": quota,
    }), 200


@app.route("/api/profile", methods=["PUT"])
@require_auth
def update_profile():
    """Updates allowed profile fields for the authenticated user."""
    uid = g.current_uid
    data = request.get_json(silent=True) or {}
    profile = db_service.update_user_profile(uid, data)
    if session.get("uid") == uid:
        session["name"] = profile.get("display_name", session.get("name", ""))
    growth = db_service.get_user_growth_summary(uid)
    quota = db_service.get_user_quota(uid)
    return jsonify({
        "success": True,
        "profile": profile,
        "growth": growth,
        "quota": quota,
    }), 200


@app.route("/api/analyze", methods=["POST"])
@require_auth
@rate_limit(20, 60, "analyze")
def analyze_pronunciation():
    """
    POST /api/analyze
    Multipart form:
    - audio: WebM / WAV audio blob from MediaRecorder
    - item_id: practice item ID
    - force_demo: (optional 'true'/'false')
    """
    item_id = request.form.get("item_id")
    user_id = g.current_uid
    force_demo = request.form.get("force_demo", "false").lower() in ("true", "1")

    if not item_id:
        return jsonify({"success": False, "error": "Missing required field: item_id"}), 400

    target_item = db_service.get_item_by_id(item_id)
    if not target_item:
        return jsonify({"success": False, "error": f"Target item '{item_id}' not found"}), 404

    # Validate audio upload extension before consuming quota
    audio_file = request.files.get("audio")
    temp_path = None
    filename = ""

    if audio_file and audio_file.filename != "":
        filename = secure_filename(audio_file.filename)
        if not _is_allowed_audio(filename):
            return jsonify({
                "success": False,
                "error": f"Unsupported audio format. Allowed formats: {', '.join(sorted(Config.ALLOWED_AUDIO_EXTENSIONS))}"
            }), 400

    # Check daily AI quota (Sample Demo Mode is free and does not consume quota)
    is_demo_req = (
        force_demo
        or Config.DEMO_MODE
        or not gemini_service.client
        or not gemini_service.api_key
    )
    allowed, quota = db_service.consume_ai_quota(user_id, is_demo=is_demo_req)
    if not allowed:
        return jsonify({
            "success": False,
            "code": "QUOTA_EXCEEDED",
            "error": (
                f"Daily AI analysis limit reached ({quota['used_today']}/{quota['daily_limit']} "
                f"on {quota['plan_name']} plan). Upgrade your plan or use Sample Demo Mode."
            ),
            "quota": quota,
        }), 429

    if audio_file and filename:
        unique_name = f"{uuid.uuid4().hex}_{filename}"
        temp_path = Path(Config.UPLOAD_FOLDER) / unique_name
        audio_file.save(str(temp_path))
        logger.info(f"Saved uploaded audio to: {temp_path}")

    try:
        # Run phonetic evaluation
        analysis_result = gemini_service.analyze_audio(
            audio_path=temp_path,
            target_item=target_item,
            is_demo_requested=force_demo
        )

        # Persist attempt to MongoDB or memory store with full diagnostics
        saved_attempt = db_service.save_attempt(
            user_id=user_id,
            item_id=item_id,
            score=analysis_result["score"],
            errors=analysis_result["errors"],
            recognized_text=analysis_result.get("recognized_text", ""),
            target_text=target_item.get("text", "") or target_item.get("title", ""),
            char_results=analysis_result.get("char_results", []),
            tip=analysis_result.get("tip", "")
        )

        response_payload = {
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
            "quota": quota,
        }

        return jsonify(response_payload), 200

    except Exception as e:
        logger.error(f"Error during pronunciation analysis: {e}", exc_info=True)
        return jsonify({
            "success": False,
            "error": "Failed to analyze pronunciation. Please try again."
        }), 500

    finally:
        # Clean up temporary audio file and any converted .wav copy
        _cleanup_audio_files(temp_path)

@app.route("/api/progress", methods=["GET"])
@app.route("/api/progress/<user_id>", methods=["GET"])
@require_auth
def get_progress(user_id=None):
    """
    GET /api/progress (or /api/progress/<user_id>)
    Fetches attempt history and weak sounds grouped by varga for the authenticated user.
    """
    target_uid = g.current_uid if (not user_id or user_id == "me") else user_id
    if target_uid != g.current_uid:
        return jsonify({"success": False, "error": "Forbidden: cannot access another user's progress"}), 403

    try:
        progress = db_service.get_user_progress(g.current_uid)
        growth = db_service.get_user_growth_summary(g.current_uid)
        return jsonify({
            "success": True,
            "progress": progress,
            "growth": growth,
        }), 200
    except Exception as e:
        logger.error(f"Error in GET /api/progress: {e}")
        return jsonify({"success": False, "error": "Failed to fetch progress"}), 500


@app.route("/api/progress", methods=["DELETE"])
@app.route("/api/progress/<user_id>", methods=["DELETE"])
@require_auth
def clear_user_history(user_id=None):
    """
    DELETE /api/progress (or /api/progress/<user_id>)
    Clears all session attempt history for the authenticated user.
    """
    target_uid = g.current_uid if (not user_id or user_id == "me") else user_id
    if target_uid != g.current_uid:
        return jsonify({"success": False, "error": "Forbidden: cannot delete another user's history"}), 403

    try:
        deleted_count = db_service.delete_all_attempts(g.current_uid)
        return jsonify({
            "success": True,
            "deleted_count": deleted_count,
            "message": f"Successfully deleted {deleted_count} session history records."
        }), 200
    except Exception as e:
        logger.error(f"Error in DELETE /api/progress: {e}")
        return jsonify({"success": False, "error": "Failed to clear history"}), 500


@app.route("/api/attempts/<attempt_id>", methods=["GET"])
@require_auth
def get_attempt_details(attempt_id):
    """
    GET /api/attempts/<attempt_id>
    Fetches full diagnostic details for a single attempt owned by the authenticated user.
    """
    try:
        attempt = db_service.get_attempt_by_id(attempt_id)
        if not attempt:
            return jsonify({"success": False, "error": f"Attempt '{attempt_id}' not found"}), 404
        if attempt.get("user_id") != g.current_uid:
            return jsonify({"success": False, "error": "Forbidden: attempt belongs to another user"}), 403
        return jsonify({"success": True, "attempt": attempt}), 200
    except Exception as e:
        logger.error(f"Error in GET /api/attempts/{attempt_id}: {e}")
        return jsonify({"success": False, "error": "Failed to fetch attempt"}), 500


@app.route("/api/attempts/<attempt_id>", methods=["DELETE"])
@require_auth
def delete_attempt_record(attempt_id):
    """
    DELETE /api/attempts/<attempt_id>
    Deletes an individual attempt owned by the authenticated user.
    """
    try:
        existing = db_service.get_attempt_by_id(attempt_id)
        if not existing:
            return jsonify({"success": False, "error": f"Attempt '{attempt_id}' not found or already deleted"}), 404
        if existing.get("user_id") != g.current_uid:
            return jsonify({"success": False, "error": "Forbidden: cannot delete another user's attempt"}), 403

        deleted = db_service.delete_attempt(attempt_id, user_id=g.current_uid)
        if not deleted:
            return jsonify({"success": False, "error": f"Attempt '{attempt_id}' not found or already deleted"}), 404
        return jsonify({"success": True, "message": "Attempt deleted successfully"}), 200
    except Exception as e:
        logger.error(f"Error in DELETE /api/attempts/{attempt_id}: {e}")
        return jsonify({"success": False, "error": "Failed to delete attempt"}), 500

# -------------------------------------------------------------
# Free Mode Page Route
# -------------------------------------------------------------

@app.route("/free")
@require_page_auth
def free_mode():
    """Free Mode page: Record any shloka, 3-pass AI analysis."""
    return render_template(
        "free.html",
        demo_mode=Config.DEMO_MODE,
        gemini_model=Config.GEMINI_MODEL
    )

# -------------------------------------------------------------
# Free Mode API Endpoints (3-Pass Pipeline)
# -------------------------------------------------------------

@app.route("/api/free/transcribe", methods=["POST"])
@require_auth
@rate_limit(15, 60, "free_transcribe")
def free_transcribe():
    """
    FREE MODE Pass 1: Upload audio → Gemini transcribes to Devanagari.
    Supports force_demo=true for sample testing without a microphone.
    Returns: { heard_text, heard_transliteration, clarity }
    """
    _cleanup_expired_free_uploads()

    force_demo = request.form.get("force_demo", "false").lower() in ("true", "1")
    if force_demo:
        result = gemini_service.transcribe_audio_free(None, is_demo_requested=True)
        return jsonify({
            "success": True,
            "heard_text": result.get("heard_text", ""),
            "heard_transliteration": result.get("heard_transliteration", ""),
            "clarity": result.get("clarity", 93),
            "audio_token": "",
            "demo_mode": True,
            "quota": db_service.get_user_quota(g.current_uid),
        }), 200

    audio_file = request.files.get("audio")
    if not audio_file or audio_file.filename == "":
        return jsonify({"success": False, "error": "No audio file provided"}), 400

    filename = secure_filename(audio_file.filename)
    if not _is_allowed_audio(filename):
        return jsonify({
            "success": False,
            "error": f"Unsupported audio format. Allowed formats: {', '.join(sorted(Config.ALLOWED_AUDIO_EXTENSIONS))}"
        }), 400

    is_demo_req = Config.DEMO_MODE or not gemini_service.client or not gemini_service.api_key
    allowed, quota = db_service.consume_ai_quota(g.current_uid, is_demo=is_demo_req)
    if not allowed:
        return jsonify({
            "success": False,
            "code": "QUOTA_EXCEEDED",
            "error": (
                f"Daily AI analysis limit reached ({quota['used_today']}/{quota['daily_limit']} "
                f"on {quota['plan_name']} plan). Upgrade your plan or use Sample Demo Mode."
            ),
            "quota": quota,
        }), 429

    unique_name = f"free_{_uid_tag(g.current_uid)}_{uuid.uuid4().hex}_{filename}"
    temp_path = Path(Config.UPLOAD_FOLDER) / unique_name
    audio_file.save(str(temp_path))
    logger.info(f"Free Mode: saved audio to {temp_path}")

    try:
        result = gemini_service.transcribe_audio_free(temp_path)

        if result.get("error"):
            _cleanup_audio_files(temp_path)
            return jsonify({
                "success": False,
                "error": "Transcription failed. Please try again."
            }), 500

        return jsonify({
            "success": True,
            "heard_text": result.get("heard_text", ""),
            "heard_transliteration": result.get("heard_transliteration", ""),
            "clarity": result.get("clarity", 0),
            "audio_token": unique_name,  # client sends this back for pass 2 & 3
            "quota": quota,
        }), 200

    except Exception as e:
        _cleanup_audio_files(temp_path)
        logger.error(f"Free Mode Pass 1 error: {e}", exc_info=True)
        return jsonify({"success": False, "error": "Transcription failed. Please try again."}), 500


@app.route("/api/free/identify", methods=["POST"])
@require_auth
@rate_limit(15, 60, "free_identify")
def free_identify():
    """
    FREE MODE Pass 2: Identify the shloka from transcribed text.
    Body JSON: { heard_text, audio_token }
    Returns: { source, standard_text, standard_transliteration, meaning, iks_analysis }
    """
    data = request.get_json(force=True, silent=True) or {}
    heard_text = data.get("heard_text", "")
    force_demo = bool(data.get("force_demo", False))

    if not heard_text:
        return jsonify({"success": False, "error": "No heard_text provided"}), 400

    try:
        # Pass 1 already produced phonetic transcription; text-only identification avoids duplicate audio upload
        result = gemini_service.identify_shloka(heard_text, is_demo_requested=force_demo)

        return jsonify({
            "success": True,
            "source": result.get("source", "Unknown"),
            "standard_text": result.get("standard_text", heard_text),
            "standard_transliteration": result.get("standard_transliteration", ""),
            "meaning": result.get("meaning", ""),
            "iks_analysis": result.get("iks_analysis", {})
        }), 200

    except Exception as e:
        logger.error(f"Free Mode Pass 2 error: {e}", exc_info=True)
        return jsonify({"success": False, "error": "Shloka identification failed. Please try again."}), 500


@app.route("/api/free/analyze", methods=["POST"])
@require_auth
@rate_limit(15, 60, "free_analyze")
def free_analyze():
    """
    FREE MODE Pass 3: Full phonetic analysis.
    Body JSON: { heard_text, intended_text, audio_token }
    Returns: full Shiksha analysis report
    """
    data = request.get_json(force=True, silent=True) or {}
    heard_text = data.get("heard_text", "")
    intended_text = data.get("intended_text", "")
    audio_token = data.get("audio_token", "")
    user_id = g.current_uid

    if not heard_text or not intended_text:
        return jsonify({"success": False, "error": "Both heard_text and intended_text are required"}), 400

    audio_path = _resolve_upload_token(audio_token, uid=g.current_uid)

    try:
        # Gemini re-check for subtle errors (Pass 3 AI component)
        recheck_segments = []
        if audio_path:
            recheck_segments = gemini_service.recheck_audio_detailed(
                audio_path, heard_text, intended_text
            )

        # Deterministic character-level diff + Shiksha analysis
        analysis = analyze_free_mode(heard_text, intended_text, recheck_segments)

        # Save attempt to DB with full diagnostics
        saved_attempt = db_service.save_attempt(
            user_id=user_id,
            item_id="free_mode",
            score=analysis["score"],
            errors=analysis["errors"],
            recognized_text=heard_text,
            target_text=intended_text,
            char_results=analysis.get("char_results", []),
            tip=analysis.get("tip", "")
        )

        return jsonify({
            "success": True,
            "score": analysis["score"],
            "raw_accuracy": analysis["raw_accuracy"],
            "total_phonemes": analysis["total_phonemes"],
            "matched_phonemes": analysis["matched_phonemes"],
            "error_count": analysis["error_count"],
            "char_results": analysis["char_results"],
            "errors": analysis["errors"],
            "tip": analysis["tip"],
            "heard_text": heard_text,
            "intended_text": intended_text,
            "attempt_id": saved_attempt.get("_id")
        }), 200

    except Exception as e:
        logger.error(f"Free Mode Pass 3 error: {e}", exc_info=True)
        return jsonify({"success": False, "error": "Pronunciation analysis failed. Please try again."}), 500

    finally:
        _cleanup_audio_files(audio_path)


# -------------------------------------------------------------
# Main Runner
# -------------------------------------------------------------

if __name__ == "__main__":
    print("=" * 65)
    print("  VaaniAI - Sanskrit Pronunciation & Phonetic Correction System")
    print(f"  Running on: http://127.0.0.1:{Config.PORT}")
    print(f"  Demo Mode: {'ENABLED' if Config.DEMO_MODE else 'DISABLED'}")
    print(f"  Gemini Model: {Config.GEMINI_MODEL}")
    print("=" * 65)
    app.run(
        host="0.0.0.0",
        port=Config.PORT,
        debug=Config.DEBUG,
        use_reloader=False
    )

