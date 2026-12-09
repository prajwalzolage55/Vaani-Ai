"""
Database Seed Script for VaaniAI.
Upserts seed/sounds.json and seed/practice_items.json into MongoDB,
or safely reports fallback status if MongoDB is unavailable.
"""

import json
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from config import Config


def seed_database():
    seed_dir = Path(__file__).resolve().parent
    sounds_path = seed_dir / "sounds.json"
    items_path = seed_dir / "practice_items.json"

    with open(sounds_path, "r", encoding="utf-8") as f:
        sounds = json.load(f)
    with open(items_path, "r", encoding="utf-8") as f:
        items = json.load(f)

    try:
        from pymongo import MongoClient

        client = MongoClient(Config.MONGO_URI, serverSelectionTimeoutMS=2500)
        client.admin.command("ping")
        db = client[Config.DB_NAME]

        for sound in sounds:
            db["sounds"].update_one({"symbol": sound["symbol"]}, {"$set": sound}, upsert=True)

        for item in items:
            db["practice_items"].update_one({"_id": item["_id"]}, {"$set": item}, upsert=True)

        print(f"Seeded {len(sounds)} sounds and {len(items)} practice items into MongoDB ({Config.DB_NAME}).")
    except Exception as e:
        print(f"MongoDB unavailable ({e}).")
        print(f"Verified {len(sounds)} sounds and {len(items)} practice items in local JSON fallback.")


if __name__ == "__main__":
    seed_database()
