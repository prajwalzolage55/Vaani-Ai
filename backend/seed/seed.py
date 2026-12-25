"""
Database Seed Script for VaaniAI.
Upserts seed/sounds.json and seed/practice_items.json into Supabase when configured,
or safely reports local JSON fallback status if Supabase is unavailable.
"""

import json
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from config import Config
from services.db_service import SupabaseClient


def seed_database():
    seed_dir = Path(__file__).resolve().parent
    sounds_path = seed_dir / "sounds.json"
    items_path = seed_dir / "practice_items.json"

    with open(sounds_path, "r", encoding="utf-8") as f:
        sounds = json.load(f)
    with open(items_path, "r", encoding="utf-8") as f:
        items = json.load(f)

    if not Config.SUPABASE_URL or not Config.SUPABASE_SECRET_KEY:
        print("Supabase credentials missing. Verified local JSON fallback only.")
        return

    try:
        client = SupabaseClient(Config.SUPABASE_URL, Config.SUPABASE_SECRET_KEY)
        client.request(
            "POST", "sounds",
            json_body=[{"symbol": s["symbol"], "data": s} for s in sounds],
            extra_headers={"Prefer": "resolution=merge-duplicates"},
        ).raise_for_status()
        client.request(
            "POST", "practice_items",
            json_body=[{
                "id": item["_id"],
                "level": item.get("level", "beginner"),
                "language": item.get("language", "sanskrit"),
                "data": item,
            } for item in items],
            extra_headers={"Prefer": "resolution=merge-duplicates"},
        ).raise_for_status()
        print(f"Seeded {len(sounds)} sounds and {len(items)} practice items into Supabase.")
    except Exception as e:
        print(f"Supabase unavailable ({e}).")
        print(f"Verified {len(sounds)} sounds and {len(items)} practice items in local JSON fallback.")


if __name__ == "__main__":
    seed_database()
