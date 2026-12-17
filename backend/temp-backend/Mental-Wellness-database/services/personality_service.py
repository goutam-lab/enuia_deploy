from typing import Dict
from datetime import datetime, timezone
from models.personality import Personality
from utils.db import get_db


def calculate_personality_type(scores: Dict[str, int]) -> str:
    """
    Given raw scores for each dimension, return the MBTI type.
    Expected keys in scores: I, E, N, S, T, F, J, P
    """
    type_code = ""
    type_code += "I" if scores.get("I", 0) >= scores.get("E", 0) else "E"
    type_code += "N" if scores.get("N", 0) >= scores.get("S", 0) else "S"
    type_code += "T" if scores.get("T", 0) >= scores.get("F", 0) else "F"
    type_code += "J" if scores.get("J", 0) >= scores.get("P", 0) else "P"
    return type_code


def save_or_update_personality(user_id: str, scores: Dict[str, int]) -> Personality:
    """Save or update a user's personality test result in Supabase."""
    db = get_db()
    user_id_str = str(user_id)
    personality_type = calculate_personality_type(scores)
    now_iso = datetime.now(timezone.utc).isoformat()

    existing_res = (
        db.table("personalities")
        .select("*")
        .eq("user_id", user_id_str)
        .limit(1)
        .execute()
    )

    payload = {
        "personality_type": personality_type,
        "introversion_score": scores.get("I", 0),
        "extraversion_score": scores.get("E", 0),
        "intuition_score": scores.get("N", 0),
        "sensing_score": scores.get("S", 0),
        "thinking_score": scores.get("T", 0),
        "feeling_score": scores.get("F", 0),
        "judging_score": scores.get("J", 0),
        "perceiving_score": scores.get("P", 0),
        "updated_at": now_iso,
    }

    if existing_res.data:
        upd_res = (
            db.table("personalities")
            .update(payload)
            .eq("user_id", user_id_str)
            .execute()
        )
        row = upd_res.data[0]
        personality = Personality(**row)
    else:
        new_personality = Personality(
            user_id=user_id_str,
            personality_type=personality_type,
            introversion_score=scores.get("I", 0),
            extraversion_score=scores.get("E", 0),
            intuition_score=scores.get("N", 0),
            sensing_score=scores.get("S", 0),
            thinking_score=scores.get("T", 0),
            feeling_score=scores.get("F", 0),
            judging_score=scores.get("J", 0),
            perceiving_score=scores.get("P", 0),
        )
        insert_payload = {
            "id": new_personality.id,
            "user_id": user_id_str,
            **payload,
            "created_at": new_personality.created_at.isoformat(),
        }
        ins_res = db.table("personalities").insert(insert_payload).execute()
        row = ins_res.data[0] if ins_res.data else insert_payload
        personality = Personality(**row)

    # Keep user record in sync with latest personality type/id
    db.table("users").update(
        {"personality_id": personality.id, "personality_type": personality_type}
    ).eq("id", user_id_str).execute()

    return personality
