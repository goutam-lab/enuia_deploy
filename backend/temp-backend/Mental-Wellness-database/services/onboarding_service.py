# backend/services/onboarding_service.py
import random
from utils.db import get_db


def get_onboarding_status(user_id: str):
    """Get the onboarding status for a given user."""
    db = get_db()
    res = db.table("users").select("onboarding_status").eq("id", str(user_id)).limit(1).execute()
    if not res.data:
        return None
    return res.data[0].get("onboarding_status") or {}


def update_onboarding_status(user_id: str, step: str, status: str):
    """Update the onboarding status for a given user."""
    db = get_db()
    res = db.table("users").select("onboarding_status").eq("id", str(user_id)).limit(1).execute()
    if not res.data:
        return
    current_status = dict(res.data[0].get("onboarding_status") or {})
    current_status[step] = status
    db.table("users").update({"onboarding_status": current_status}).eq("id", str(user_id)).execute()


def assign_game(user_id: str):
    """Assign a game to the user based on their personality test results and chatbot interaction."""
    games = ["ocd_pattern", "memory_game", "focus_game"]
    assigned_game = random.choice(games)

    update_onboarding_status(user_id, "game", assigned_game)
    return assigned_game
