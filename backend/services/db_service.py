"""
Database Service for VaaniAI.
Provides unified access to Supabase (PostgreSQL via PostgREST) for users, sounds,
practice_items, attempts, translations, translation_cache and rate limits,
with automatic fallback to local JSON seed files and in-memory storage offline.
"""

import json
import logging
import threading
import uuid
from collections import OrderedDict
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any

import requests

from config import Config

logger = logging.getLogger("vaaniai.db")


class SupabaseClient:
    """Minimal PostgREST client using a server-side Supabase key (backend only).

    Modern `sb_secret_`/`sb_publishable_` keys are not JWTs, so they must only be
    sent in the `apikey` header. Legacy JWT `service_role` keys additionally need
    `Authorization: Bearer <jwt>`.
    """

    def __init__(self, url: str, api_key: str):
        self.base_url = f"{url.rstrip('/')}/rest/v1"
        self.headers = {
            "apikey": api_key,
            "Content-Type": "application/json",
        }
        if not api_key.startswith(("sb_secret_", "sb_publishable_")):
            # Legacy JWT keys (eyJ...) require the Bearer header too.
            self.headers["Authorization"] = f"Bearer {api_key}"
        self._local = threading.local()

    @property
    def session(self) -> requests.Session:
        # Per-thread sessions avoid sharing a connection pool across FastAPI worker threads.
        session = getattr(self._local, "session", None)
        if session is None:
            session = requests.Session()
            session.headers.update(self.headers)
            self._local.session = session
        return session

    def request(self, method: str, table: str, *, params=None, json_body=None, extra_headers=None, timeout: int = 4) -> requests.Response:
        headers = dict(extra_headers or {})
        return self.session.request(
            method,
            f"{self.base_url}/{table}",
            params=params,
            json=json_body,
            headers=headers,
            timeout=timeout,
        )

    def rpc(self, fn_name: str, payload: dict[str, Any], timeout: int = 4) -> requests.Response:
        return self.session.post(
            f"{self.base_url}/rpc/{fn_name}",
            json=payload,
            timeout=timeout,
        )


class DatabaseService:
    def __init__(self):
        self.client: SupabaseClient | None = None
        self.use_supabase = False

        # In-memory storage fallback
        self._sounds_cache: dict[str, dict[str, Any]] = {}
        self._practice_items: list[dict[str, Any]] = []
        self._attempts: list[dict[str, Any]] = []
        self._users: dict[str, dict[str, Any]] = {}
        self._translations: list[dict[str, Any]] = []
        self._translation_cache: OrderedDict[str, dict[str, Any]] = OrderedDict()
        self._cache_max_entries = 200

        self._load_local_seeds()
        self._init_supabase()

    # -----------------------------------------------------------------
    # Initialization & Seed Sync
    # -----------------------------------------------------------------
    def _load_local_seeds(self):
        """Loads seed data from disk to ensure fallback availability."""
        seed_dir = Path(__file__).resolve().parent.parent / "seed"
        sounds_file = seed_dir / "sounds.json"
        practice_file = seed_dir / "practice_items.json"

        if sounds_file.exists():
            try:
                with open(sounds_file, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    for s in data:
                        self._sounds_cache[s["symbol"]] = s
                logger.info(f"Loaded {len(self._sounds_cache)} sounds from seed JSON.")
            except Exception as e:
                logger.error(f"Error loading sounds.json: {e}")

        if practice_file.exists():
            try:
                with open(practice_file, "r", encoding="utf-8") as f:
                    self._practice_items = json.load(f)
                logger.info(f"Loaded {len(self._practice_items)} practice items from seed JSON.")
            except Exception as e:
                logger.error(f"Error loading practice_items.json: {e}")

    def _init_supabase(self):
        """Attempt to connect to Supabase; gracefully handle absence."""
        if not Config.SUPABASE_URL or not Config.SUPABASE_SECRET_KEY:
            logger.warning("Supabase not configured. Using local JSON seed + in-memory fallback store.")
            return

        try:
            self.client = SupabaseClient(Config.SUPABASE_URL, Config.SUPABASE_SECRET_KEY)
            resp = self.client.request("GET", "sounds", params={"select": "symbol", "limit": 1})
            resp.raise_for_status()
            self.use_supabase = True
            logger.info("Connected to Supabase (PostgreSQL).")

            # Sync seed catalog into Supabase so fresh projects work out of the box.
            self._sync_seed_catalog()
        except Exception as e:
            self.client = None
            self.use_supabase = False
            logger.warning(
                f"Supabase not available ({e}). Using local JSON seed + in-memory fallback store - "
                "data will reset on restart and requires a single worker process."
            )

    def _sync_seed_catalog(self):
        """Upsert local seed catalog so fresh/partial Supabase projects always match seed JSON."""
        if not self.client:
            return
        try:
            if self._sounds_cache:
                rows = [{"symbol": s["symbol"], "data": s} for s in self._sounds_cache.values()]
                self.client.request(
                    "POST", "sounds",
                    json_body=rows,
                    extra_headers={"Prefer": "resolution=merge-duplicates"},
                ).raise_for_status()

            if self._practice_items:
                rows = [{
                    "id": item["_id"],
                    "level": item.get("level", "beginner"),
                    "language": item.get("language", "sanskrit"),
                    "data": item,
                } for item in self._practice_items]
                self.client.request(
                    "POST", "practice_items",
                    json_body=rows,
                    extra_headers={"Prefer": "resolution=merge-duplicates"},
                ).raise_for_status()
        except Exception as e:
            logger.warning(f"Could not sync seed catalog to Supabase: {e}")

    def is_supabase_connected(self) -> bool:
        """Lightweight connectivity check for /api/health."""
        if not self.use_supabase or not self.client:
            return False
        try:
            resp = self.client.request("GET", "sounds", params={"select": "symbol", "limit": 1}, timeout=2)
            return resp.ok
        except Exception:
            return False

    @staticmethod
    def _iso_now() -> str:
        return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

    def _sb_request(self, method: str, table: str, **kwargs):
        if not self.use_supabase or not self.client:
            return None
        try:
            return self.client.request(method, table, **kwargs)
        except Exception as e:
            logger.error(f"Supabase error in {method} {table}: {e}")
            return None

    def _sb_json(self, method: str, table: str, **kwargs):
        resp = self._sb_request(method, table, **kwargs)
        if resp is None:
            return None
        if resp.status_code >= 400:
            logger.error(f"Supabase HTTP {resp.status_code} in {method} {table}: {resp.text[:200]}")
            return None
        try:
            return resp.json()
        except Exception:
            return None

    @staticmethod
    def _row_to_doc(row: dict[str, Any]) -> dict[str, Any]:
        """Normalize PostgREST row to the legacy JSON shape expected by the frontend."""
        doc = dict(row)
        if "data" in doc and isinstance(doc["data"], dict):
            nested = dict(doc["data"])
            nested.update({k: v for k, v in doc.items() if k != "data"})
            doc = nested
        if "id" in doc and "_id" not in doc:
            doc["_id"] = str(doc.pop("id"))
        elif "_id" in doc:
            doc["_id"] = str(doc["_id"])
        return doc

    # -----------------------------------------------------------------
    # Catalog: Sounds & Practice Items
    # -----------------------------------------------------------------
    def get_sound(self, symbol):
        """Fetch sound characteristics by Devanagari character (memory-cached)."""
        if not symbol:
            return None

        cached = self._sounds_cache.get(symbol)
        if cached:
            return cached

        rows = self._sb_json("GET", "sounds", params={"symbol": f"eq.{symbol}", "select": "data"})
        if rows:
            sound = self._row_to_doc(rows[0])
            self._sounds_cache[symbol] = sound
            return sound
        return None

    def get_all_sounds(self):
        """Fetch all sounds (memory-cached)."""
        if self._sounds_cache:
            return list(self._sounds_cache.values())
        rows = self._sb_json("GET", "sounds", params={"select": "data"})
        if rows:
            for r in rows:
                s = self._row_to_doc(r)
                if s.get("symbol"):
                    self._sounds_cache[s["symbol"]] = s
            return list(self._sounds_cache.values())
        return []

    def get_items(self, level=None, language=None):
        """Fetch practice items filtered by level and language."""
        params = {"select": "data"}
        if level:
            params["level"] = f"eq.{level.lower()}"
        if language:
            params["language"] = f"eq.{language.lower()}"

        rows = self._sb_json("GET", "practice_items", params=params)
        if rows:
            return [self._row_to_doc(r) for r in rows]

        res = []
        for item in self._practice_items:
            match = True
            if level and item.get("level", "").lower() != level.lower():
                match = False
            if language and item.get("language", "").lower() != language.lower():
                match = False
            if match:
                res.append(item)
        return res

    def get_item_by_id(self, item_id):
        """Fetch single practice item by ID."""
        if not item_id:
            return None

        rows = self._sb_json("GET", "practice_items", params={"id": f"eq.{item_id}", "select": "data"})
        if rows:
            return self._row_to_doc(rows[0])

        for item in self._practice_items:
            if item.get("_id") == item_id:
                return item
        return None

    # -----------------------------------------------------------------
    # Attempts
    # -----------------------------------------------------------------
    def save_attempt(self, user_id, item_id, score, errors, recognized_text="", target_text="", char_results=None, tip=""):
        """Record an articulation attempt with detected errors for an authenticated user."""
        if not user_id:
            raise ValueError("user_id is required to save an attempt")

        doc = {
            "user_id": user_id,
            "item_id": item_id,
            "target_text": target_text or "",
            "score": int(score),
            "errors": errors or [],
            "char_results": char_results or [],
            "tip": tip or "",
            "recognized_text": recognized_text or "",
            "created_at": self._iso_now(),
        }

        rows = self._sb_json(
            "POST", "attempts",
            json_body=[doc],
            extra_headers={"Prefer": "return=representation"},
        )
        if rows:
            return self._row_to_doc(rows[0])

        doc["_id"] = f"att_{len(self._attempts) + 1}"
        self._attempts.append(doc)
        return doc

    def get_attempt_by_id(self, attempt_id):
        """Fetch a single attempt document by ID."""
        if not attempt_id:
            return None

        att = None
        rows = self._sb_json("GET", "attempts", params={"id": f"eq.{attempt_id}", "select": "*"})
        if rows:
            att = self._row_to_doc(rows[0])

        if not att:
            for a in self._attempts:
                if str(a.get("_id")) == str(attempt_id):
                    att = a
                    break

        if att:
            self._enrich_attempt_item_info(att)
        return att

    def _enrich_attempt_item_info(self, att):
        """Enriches an attempt with metadata from the practice item catalog."""
        item_id = att.get("item_id")
        if item_id == "free_mode":
            att.setdefault("target_text", att.get("recognized_text", "Free Practice"))
            att.setdefault("target_title", "Free Mode Shloka")
            att.setdefault("item_type", "shloka")
        elif item_id:
            item = self.get_item_by_id(item_id)
            if item:
                if not att.get("target_text"):
                    att["target_text"] = item.get("text", "")
                att.setdefault("target_title", item.get("title") or item.get("text", ""))
                att.setdefault("target_transliteration", item.get("transliteration", ""))
                att.setdefault("target_meaning", item.get("meaning", ""))
                att.setdefault("item_type", item.get("type", "letter"))

    def delete_attempt(self, attempt_id, user_id=None):
        """Deletes a single attempt record by ID, scoped strictly to user_id."""
        if not attempt_id or not user_id:
            return False

        deleted = False
        rows = self._sb_json(
            "DELETE", "attempts",
            params={"id": f"eq.{attempt_id}", "user_id": f"eq.{user_id}", "select": "id"},
        )
        if rows is not None:
            deleted = len(rows) > 0

        before = len(self._attempts)
        self._attempts = [
            a for a in self._attempts
            if not (str(a.get("_id")) == str(attempt_id) and a.get("user_id") == user_id)
        ]
        if len(self._attempts) < before:
            deleted = True

        return deleted

    def delete_all_attempts(self, user_id=None):
        """Deletes all session history records for an authenticated student."""
        if not user_id:
            return 0
        deleted_count = 0

        rows = self._sb_json(
            "DELETE", "attempts",
            params={"user_id": f"eq.{user_id}", "select": "id"},
        )
        if rows is not None:
            deleted_count = len(rows)

        before = len(self._attempts)
        self._attempts = [a for a in self._attempts if a.get("user_id") != user_id]
        deleted_count = max(deleted_count, before - len(self._attempts))

        return deleted_count

    def get_user_progress(self, user_id):
        """Fetch attempts and compute weak sounds aggregated by varga for an authenticated user."""
        if not user_id:
            return {"user_id": "", "total_attempts": 0, "attempts": [], "weak_sounds": {}}
        attempts = []

        rows = self._sb_json(
            "GET", "attempts",
            params={
                "user_id": f"eq.{user_id}",
                "select": "*",
                "order": "created_at.asc",
                "limit": 200,
            },
        )
        if rows is not None:
            for r in rows:
                a = self._row_to_doc(r)
                self._enrich_attempt_item_info(a)
                attempts.append(a)

        if not attempts:
            mem_attempts = [a for a in self._attempts if a.get("user_id") == user_id]
            for a in mem_attempts:
                self._enrich_attempt_item_info(a)
            attempts = mem_attempts[:200]

        weak_counts = {}
        for att in attempts:
            for err in att.get("errors", []):
                sym = err.get("expected_char") or err.get("target_symbol")
                if not sym:
                    continue
                sound_meta = self._sounds_cache.get(sym) or self.get_sound(sym)
                varga = sound_meta.get("varga", "other") if sound_meta else "other"

                if varga not in weak_counts:
                    weak_counts[varga] = {
                        "varga": varga,
                        "error_count": 0,
                        "sounds": {}
                    }
                weak_counts[varga]["error_count"] += 1
                sound_entry = weak_counts[varga]["sounds"].setdefault(sym, {
                    "symbol": sym,
                    "roman": sound_meta.get("roman", "") if sound_meta else "",
                    "count": 0,
                    "sthana": sound_meta.get("sthana", "") if sound_meta else "",
                    "tip": sound_meta.get("anatomical_tip", "") if sound_meta else ""
                })
                sound_entry["count"] += 1

        return {
            "user_id": user_id,
            "total_attempts": len(attempts),
            "attempts": attempts,
            "weak_sounds": weak_counts
        }

    # -----------------------------------------------------------------
    # User Profile & Growth Tracking
    # -----------------------------------------------------------------
    def upsert_user_profile(self, uid, email="", display_name="", photo_url="", auth_provider="password"):
        """Create or update a user's profile on Firebase sign-in."""
        if not uid:
            raise ValueError("uid is required")

        now_iso = self._iso_now()
        fallback_name = (email.split("@")[0] if email and "@" in email else "Sanskrit Learner")
        clean_name = (display_name or "").strip() or fallback_name

        existing = self.get_user_profile(uid)
        if existing:
            updates = {"last_login_at": now_iso}
            if email:
                updates["email"] = email
            if photo_url:
                updates["photo_url"] = photo_url
            if auth_provider:
                updates["auth_provider"] = auth_provider
            if not existing.get("display_name") or existing.get("display_name") == "Sanskrit Learner":
                updates["display_name"] = clean_name

            rows = self._sb_json(
                "PATCH", "users",
                params={"uid": f"eq.{uid}", "select": "*"},
                json_body=updates,
                extra_headers={"Prefer": "return=representation"},
            )
            if rows:
                existing = self._row_to_doc(rows[0])
            else:
                existing.update(updates)
            self._users[uid] = existing
            return existing

        profile = {
            "uid": uid,
            "email": email or "",
            "display_name": clean_name,
            "photo_url": photo_url or "",
            "auth_provider": auth_provider or "password",
            "preferred_language": "sanskrit",
            "level": "beginner",
            "daily_goal": 5,
            "bio": "",
            "created_at": now_iso,
            "last_login_at": now_iso,
        }

        rows = self._sb_json(
            "POST", "users",
            json_body=[profile],
            extra_headers={"Prefer": "resolution=merge-duplicates,return=representation"},
        )
        if rows:
            profile = self._row_to_doc(rows[0])
        profile["_id"] = uid
        self._users[uid] = profile
        return profile

    def get_user_profile(self, uid):
        """Fetch a user's profile by Firebase uid."""
        if not uid:
            return None

        rows = self._sb_json("GET", "users", params={"uid": f"eq.{uid}", "select": "*"})
        if rows:
            doc = self._row_to_doc(rows[0])
            doc["_id"] = uid
            self._users[uid] = doc
            return doc

        return self._users.get(uid)

    def update_user_profile(self, uid, updates):
        """Update allowed profile settings for an authenticated user."""
        if not uid:
            return None

        profile = self.get_user_profile(uid)
        if not profile:
            profile = self.upsert_user_profile(uid)

        allowed = {}
        if "display_name" in updates:
            name = str(updates.get("display_name") or "").strip()[:80]
            if name:
                allowed["display_name"] = name
        if "preferred_language" in updates:
            lang = str(updates.get("preferred_language") or "").strip().lower()
            if lang in ("sanskrit", "hindi"):
                allowed["preferred_language"] = lang
        if "level" in updates:
            lvl = str(updates.get("level") or "").strip().lower()
            if lvl in ("beginner", "intermediate"):
                allowed["level"] = lvl
        if "daily_goal" in updates:
            try:
                goal = int(updates.get("daily_goal"))
                allowed["daily_goal"] = max(1, min(50, goal))
            except (TypeError, ValueError):
                pass
        if "bio" in updates:
            allowed["bio"] = str(updates.get("bio") or "").strip()[:280]

        if allowed:
            allowed["updated_at"] = self._iso_now()
            rows = self._sb_json(
                "PATCH", "users",
                params={"uid": f"eq.{uid}", "select": "*"},
                json_body=allowed,
                extra_headers={"Prefer": "return=representation"},
            )
            if rows:
                profile = self._row_to_doc(rows[0])
                profile["_id"] = uid
            else:
                profile.update(allowed)
            self._users[uid] = profile

        return profile

    def get_user_growth_summary(self, uid):
        """Compute personal growth metrics from a user's historical attempts."""
        progress = self.get_user_progress(uid)
        attempts = progress.get("attempts", [])
        weak_sounds = progress.get("weak_sounds", {})

        total = len(attempts)
        if total == 0:
            return {
                "total_attempts": 0,
                "average_score": 0,
                "best_score": 0,
                "latest_score": 0,
                "improvement_delta": 0,
                "perfect_count": 0,
                "streak_days": 0,
                "today_attempts": 0,
                "weakest_varga": "None yet"
            }

        scores = [int(a.get("score", 0)) for a in attempts]
        avg_score = round(sum(scores) / total)
        best_score = max(scores)
        latest_score = scores[-1]
        perfect_count = sum(1 for s in scores if s >= 85)

        if total >= 2:
            window = min(5, max(1, total // 2))
            early_avg = sum(scores[:window]) / window
            recent_avg = sum(scores[-window:]) / window
            improvement_delta = round(recent_avg - early_avg)
        else:
            improvement_delta = 0

        today = datetime.now(timezone.utc).date()
        active_dates = set()
        today_attempts = 0
        for a in attempts:
            ts = a.get("created_at", "")
            try:
                dt = datetime.fromisoformat(ts.replace("Z", "+00:00")).date()
                active_dates.add(dt)
                if dt == today:
                    today_attempts += 1
            except Exception:
                pass

        streak_days = 0
        cursor_day = today if today in active_dates else (today - timedelta(days=1))
        while cursor_day in active_dates:
            streak_days += 1
            cursor_day -= timedelta(days=1)

        weakest_varga = "None (All Clean)"
        max_err = 0
        for varga_name, info in weak_sounds.items():
            if info.get("error_count", 0) > max_err:
                max_err = info["error_count"]
                weakest_varga = varga_name

        return {
            "total_attempts": total,
            "average_score": avg_score,
            "best_score": best_score,
            "latest_score": latest_score,
            "improvement_delta": improvement_delta,
            "perfect_count": perfect_count,
            "streak_days": streak_days,
            "today_attempts": today_attempts,
            "weakest_varga": weakest_varga
        }

    # -------------------------------------------------------------
    # Multilingual Translator History & Cache
    # -------------------------------------------------------------
    def save_translation(self, user_id, entry):
        """Persist a translation record scoped to an authenticated user."""
        if not user_id:
            raise ValueError("user_id is required to save translation history")

        doc = {
            "user_id": user_id,
            "source_text": entry.get("source_text", ""),
            "source_language": entry.get("source_language", "auto"),
            "target_language": entry.get("target_language", "sanskrit"),
            "detected_language": entry.get("detected_language", "english"),
            "translated_text": entry.get("translated_text") or entry.get("sanskrit_text", ""),
            "sanskrit_text": entry.get("sanskrit_text", ""),
            "transliteration": entry.get("transliteration", ""),
            "word_meanings": entry.get("word_meanings") or [],
            "grammar_note": entry.get("grammar_note", ""),
            "provider": entry.get("provider", "groq"),
            "model": entry.get("model", ""),
            "demo_mode": bool(entry.get("demo_mode", False)),
            "created_at": self._iso_now(),
        }

        rows = self._sb_json(
            "POST", "translations",
            json_body=[doc],
            extra_headers={"Prefer": "return=representation"},
        )
        if rows:
            return self._row_to_doc(rows[0])

        doc["_id"] = f"tr_{len(self._translations) + 1}"
        self._translations.append(doc)
        return doc

    def get_translation_history(self, user_id, limit=50):
        """Fetch recent translations for an authenticated user (newest first)."""
        if not user_id:
            return []

        rows = self._sb_json(
            "GET", "translations",
            params={
                "user_id": f"eq.{user_id}",
                "select": "*",
                "order": "created_at.desc",
                "limit": min(int(limit), 200),
            },
        )
        if rows is not None:
            return [self._row_to_doc(r) for r in rows]

        rows = [t for t in self._translations if t.get("user_id") == user_id]
        return list(reversed(rows))[:limit]

    def get_translation_by_id(self, translation_id):
        """Fetch a single translation record by ID."""
        if not translation_id:
            return None

        rows = self._sb_json("GET", "translations", params={"id": f"eq.{translation_id}", "select": "*"})
        if rows:
            return self._row_to_doc(rows[0])

        for t in self._translations:
            if str(t.get("_id")) == str(translation_id):
                return t
        return None

    def delete_translation(self, translation_id, user_id=None):
        """Delete a single translation record scoped strictly to user_id."""
        if not translation_id or not user_id:
            return False

        deleted = False
        rows = self._sb_json(
            "DELETE", "translations",
            params={"id": f"eq.{translation_id}", "user_id": f"eq.{user_id}", "select": "id"},
        )
        if rows is not None:
            deleted = len(rows) > 0

        before = len(self._translations)
        self._translations = [
            t for t in self._translations
            if not (str(t.get("_id")) == str(translation_id) and t.get("user_id") == user_id)
        ]
        if len(self._translations) < before:
            deleted = True
        return deleted

    def clear_translation_history(self, user_id):
        """Delete all saved translations for an authenticated user."""
        if not user_id:
            return 0
        deleted_count = 0

        rows = self._sb_json(
            "DELETE", "translations",
            params={"user_id": f"eq.{user_id}", "select": "id"},
        )
        if rows is not None:
            deleted_count = len(rows)

        before = len(self._translations)
        self._translations = [t for t in self._translations if t.get("user_id") != user_id]
        return max(deleted_count, before - len(self._translations))

    def _cache_move_to_end(self, key):
        if isinstance(self._translation_cache, OrderedDict):
            self._translation_cache.move_to_end(key)

    def get_cached_translation(self, cache_key):
        """Retrieve a cached translation payload if available."""
        if not cache_key:
            return None
        rows = self._sb_json(
            "GET", "translation_cache",
            params={"cache_key": f"eq.{cache_key}", "select": "result"},
        )
        if rows and rows[0].get("result"):
            return dict(rows[0]["result"])

        cached = self._translation_cache.get(cache_key)
        if cached:
            self._cache_move_to_end(cache_key)
            return dict(cached)
        return None

    def set_cached_translation(self, cache_key, result):
        """Store normalized translation result in cache."""
        if not cache_key or not result:
            return
        self._translation_cache[cache_key] = dict(result)
        self._cache_move_to_end(cache_key)
        while len(self._translation_cache) > self._cache_max_entries:
            self._translation_cache.popitem(last=False)

        self._sb_json(
            "POST", "translation_cache",
            json_body=[{
                "cache_key": cache_key,
                "result": dict(result),
                "updated_at": self._iso_now(),
            }],
            extra_headers={"Prefer": "resolution=merge-duplicates"},
        )


# Singleton instance
db_service = DatabaseService()
