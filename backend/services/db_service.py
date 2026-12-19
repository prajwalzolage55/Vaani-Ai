"""
Database Service for VaaniAI.
Provides unified access to MongoDB collections (sounds, practice_items, attempts, users)
with automatic fallback to JSON seed files if MongoDB is not running locally.
"""

import json
import logging
from datetime import datetime, timezone, timedelta
from pathlib import Path
from config import Config

logger = logging.getLogger("vaaniai.db")

class DatabaseService:
    def __init__(self):
        self.client = None
        self.db = None
        self.use_mongo = False
        
        # In-memory storage fallback
        self._sounds_cache = {}
        self._practice_items = []
        self._attempts = []
        self._users = {}
        self._translations = []
        self._translation_cache = {}
        
        # Load local JSON seed files into memory first
        self._load_local_seeds()
        # Attempt MongoDB connection
        self._init_mongo()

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

    def _init_mongo(self):
        """Attempt to connect to MongoDB; gracefully handle absence."""
        try:
            from pymongo import MongoClient
            self.client = MongoClient(
                Config.MONGO_URI,
                serverSelectionTimeoutMS=1000,
                connectTimeoutMS=1000,
                socketTimeoutMS=2500,
            )
            # Test ping
            self.client.admin.command('ping')
            self.db = self.client[Config.DB_NAME]
            self.use_mongo = True
            logger.info(f"Connected to MongoDB at {Config.MONGO_URI} (DB: {Config.DB_NAME})")
            
            # Sync seed data to MongoDB when collections are empty or missing newly added seed entries
            if self._sounds_cache and self.db["sounds"].count_documents({}) < len(self._sounds_cache):
                for sound in self._sounds_cache.values():
                    self.db["sounds"].update_one({"symbol": sound["symbol"]}, {"$set": sound}, upsert=True)
            if self._practice_items and self.db["practice_items"].count_documents({}) < len(self._practice_items):
                for item in self._practice_items:
                    self.db["practice_items"].update_one({"_id": item["_id"]}, {"$set": item}, upsert=True)

            # Warm in-memory sound cache from MongoDB to prevent N+1 lookups on Dashboard
            for doc in self.db["sounds"].find({}, {"_id": 0}):
                if doc.get("symbol"):
                    self._sounds_cache[doc["symbol"]] = doc
                
        except Exception as e:
            self.use_mongo = False
            logger.warning(
                f"MongoDB not available ({e}). Using in-memory fallback store — "
                "data will reset on restart and requires a single worker process."
            )

    def is_mongo_connected(self):
        if not self.use_mongo or not self.client:
            return False
        try:
            self.client.admin.command('ping')
            return True
        except Exception:
            return False

    def get_sound(self, symbol):
        """Fetch sound characteristics by Devanagari character (memory-cached)."""
        if not symbol:
            return None

        cached = self._sounds_cache.get(symbol)
        if cached:
            return cached

        if self.use_mongo:
            try:
                sound = self.db["sounds"].find_one({"symbol": symbol}, {"_id": 0})
                if sound:
                    self._sounds_cache[symbol] = sound
                    return sound
            except Exception as e:
                logger.error(f"Mongo error in get_sound: {e}")

        return None

    def get_all_sounds(self):
        """Fetch all sounds (memory-cached)."""
        if self._sounds_cache:
            return list(self._sounds_cache.values())
        if self.use_mongo:
            try:
                sounds = list(self.db["sounds"].find({}, {"_id": 0}))
                for s in sounds:
                    if s.get("symbol"):
                        self._sounds_cache[s["symbol"]] = s
                if sounds:
                    return sounds
            except Exception as e:
                logger.error(f"Mongo error in get_all_sounds: {e}")
        return []

    def get_items(self, level=None, language=None):
        """Fetch practice items filtered by level and language."""
        query = {}
        if level:
            query["level"] = level.lower()
        if language:
            query["language"] = language.lower()

        if self.use_mongo:
            try:
                items = list(self.db["practice_items"].find(query))
                for item in items:
                    item["_id"] = str(item["_id"])
                if items:
                    return items
            except Exception as e:
                logger.error(f"Mongo error in get_items: {e}")

        # In-memory filter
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
        if self.use_mongo:
            try:
                item = self.db["practice_items"].find_one({"_id": item_id})
                if item:
                    item["_id"] = str(item["_id"])
                    return item
            except Exception as e:
                logger.error(f"Mongo error in get_item_by_id: {e}")

        for item in self._practice_items:
            if item.get("_id") == item_id:
                return item
        return None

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
            "created_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
        }
        
        if self.use_mongo:
            try:
                res = self.db["attempts"].insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except Exception as e:
                logger.error(f"Mongo error in save_attempt: {e}")

        doc["_id"] = f"att_{len(self._attempts) + 1}"
        self._attempts.append(doc)
        return doc

    def get_attempt_by_id(self, attempt_id):
        """Fetch a single attempt document by ID."""
        if not attempt_id:
            return None

        att = None
        if self.use_mongo:
            try:
                from bson.objectid import ObjectId
                try:
                    att = self.db["attempts"].find_one({"_id": ObjectId(attempt_id)})
                except Exception:
                    att = self.db["attempts"].find_one({"_id": attempt_id})
                if att:
                    att["_id"] = str(att["_id"])
            except Exception as e:
                logger.error(f"Mongo error in get_attempt_by_id: {e}")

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
        if self.use_mongo:
            try:
                from bson.objectid import ObjectId
                query = {"user_id": user_id}
                try:
                    query["_id"] = ObjectId(attempt_id)
                except Exception:
                    query["_id"] = attempt_id

                res = self.db["attempts"].delete_one(query)
                deleted = res.deleted_count > 0
            except Exception as e:
                logger.error(f"Mongo error in delete_attempt: {e}")

        # Also purge from in-memory fallback list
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

        if self.use_mongo:
            try:
                res = self.db["attempts"].delete_many({"user_id": user_id})
                deleted_count = res.deleted_count
            except Exception as e:
                logger.error(f"Mongo error in delete_all_attempts: {e}")

        before = len(self._attempts)
        self._attempts = [a for a in self._attempts if a.get("user_id") != user_id]
        deleted_count = max(deleted_count, before - len(self._attempts))

        return deleted_count

    def get_user_progress(self, user_id):
        """
        Fetch attempts and compute weak sounds aggregated by varga for an authenticated user.
        """
        if not user_id:
            return {"user_id": "", "total_attempts": 0, "attempts": [], "weak_sounds": {}}
        attempts = []
        
        if self.use_mongo:
            try:
                cursor = self.db["attempts"].find({"user_id": user_id}).sort("created_at", 1)
                for a in cursor:
                    a["_id"] = str(a["_id"])
                    self._enrich_attempt_item_info(a)
                    attempts.append(a)
            except Exception as e:
                logger.error(f"Mongo error in get_user_progress: {e}")
                
        if not attempts:
            mem_attempts = [a for a in self._attempts if a.get("user_id") == user_id]
            for a in mem_attempts:
                self._enrich_attempt_item_info(a)
            attempts = mem_attempts

        # Calculate weak sounds grouped by varga (prefer local cache to avoid N+1 DB calls)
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

        now_iso = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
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

            if self.use_mongo:
                try:
                    self.db["users"].update_one({"_id": uid}, {"$set": updates})
                except Exception as e:
                    logger.error(f"Mongo error updating profile on login: {e}")

            existing.update(updates)
            self._users[uid] = existing
            return existing

        profile = {
            "_id": uid,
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

        if self.use_mongo:
            try:
                self.db["users"].update_one({"_id": uid}, {"$set": profile}, upsert=True)
            except Exception as e:
                logger.error(f"Mongo error creating profile: {e}")

        self._users[uid] = profile
        return profile

    def get_user_profile(self, uid):
        """Fetch a user's profile by Firebase uid."""
        if not uid:
            return None

        if self.use_mongo:
            try:
                doc = self.db["users"].find_one({"_id": uid})
                if doc:
                    doc["_id"] = str(doc["_id"])
                    self._users[uid] = doc
                    return doc
            except Exception as e:
                logger.error(f"Mongo error in get_user_profile: {e}")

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
            allowed["updated_at"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
            if self.use_mongo:
                try:
                    self.db["users"].update_one({"_id": uid}, {"$set": allowed}, upsert=True)
                except Exception as e:
                    logger.error(f"Mongo error in update_user_profile: {e}")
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

        # Calculate practice streak & today's count using UTC dates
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
            "provider": entry.get("provider", "openrouter"),
            "model": entry.get("model", ""),
            "demo_mode": bool(entry.get("demo_mode", False)),
            "created_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        }

        if self.use_mongo:
            try:
                res = self.db["translations"].insert_one(doc)
                doc["_id"] = str(res.inserted_id)
                return doc
            except Exception as e:
                logger.error(f"Mongo error in save_translation: {e}")

        doc["_id"] = f"tr_{len(self._translations) + 1}"
        self._translations.append(doc)
        return doc

    def get_translation_history(self, user_id, limit=50):
        """Fetch recent translations for an authenticated user (newest first)."""
        if not user_id:
            return []

        if self.use_mongo:
            try:
                cursor = self.db["translations"].find({"user_id": user_id}).sort("created_at", -1).limit(limit)
                rows = []
                for doc in cursor:
                    doc["_id"] = str(doc["_id"])
                    rows.append(doc)
                return rows
            except Exception as e:
                logger.error(f"Mongo error in get_translation_history: {e}")

        rows = [t for t in self._translations if t.get("user_id") == user_id]
        return list(reversed(rows))[:limit]

    def get_translation_by_id(self, translation_id):
        """Fetch a single translation record by ID."""
        if not translation_id:
            return None

        if self.use_mongo:
            try:
                from bson.objectid import ObjectId
                try:
                    doc = self.db["translations"].find_one({"_id": ObjectId(translation_id)})
                except Exception:
                    doc = self.db["translations"].find_one({"_id": translation_id})
                if doc:
                    doc["_id"] = str(doc["_id"])
                    return doc
            except Exception as e:
                logger.error(f"Mongo error in get_translation_by_id: {e}")

        for t in self._translations:
            if str(t.get("_id")) == str(translation_id):
                return t
        return None

    def delete_translation(self, translation_id, user_id=None):
        """Delete a single translation record scoped strictly to user_id."""
        if not translation_id or not user_id:
            return False

        deleted = False
        if self.use_mongo:
            try:
                from bson.objectid import ObjectId
                query = {"user_id": user_id}
                try:
                    query["_id"] = ObjectId(translation_id)
                except Exception:
                    query["_id"] = translation_id
                res = self.db["translations"].delete_one(query)
                deleted = res.deleted_count > 0
            except Exception as e:
                logger.error(f"Mongo error in delete_translation: {e}")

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

        if self.use_mongo:
            try:
                res = self.db["translations"].delete_many({"user_id": user_id})
                deleted_count = res.deleted_count
            except Exception as e:
                logger.error(f"Mongo error in clear_translation_history: {e}")

        before = len(self._translations)
        self._translations = [t for t in self._translations if t.get("user_id") != user_id]
        return max(deleted_count, before - len(self._translations))

    def get_cached_translation(self, cache_key):
        """Retrieve a cached translation payload if available."""
        if not cache_key:
            return None
        if self.use_mongo:
            try:
                doc = self.db["translation_cache"].find_one({"_id": cache_key}, {"_id": 0})
                if doc and doc.get("result"):
                    return dict(doc["result"])
            except Exception as e:
                logger.error(f"Mongo error in get_cached_translation: {e}")
        cached = self._translation_cache.get(cache_key)
        return dict(cached) if cached else None

    def set_cached_translation(self, cache_key, result):
        """Store normalized translation result in cache."""
        if not cache_key or not result:
            return
        self._translation_cache[cache_key] = dict(result)
        if self.use_mongo:
            try:
                self.db["translation_cache"].update_one(
                    {"_id": cache_key},
                    {
                        "$set": {
                            "result": dict(result),
                            "updated_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                        }
                    },
                    upsert=True,
                )
            except Exception as e:
                logger.error(f"Mongo error in set_cached_translation: {e}")

# Singleton instance
db_service = DatabaseService()
