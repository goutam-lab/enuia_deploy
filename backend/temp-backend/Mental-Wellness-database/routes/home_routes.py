import json
import logging
import uuid
from flask import Blueprint, Response
from utils.db import get_db

home_bp = Blueprint("home", __name__)
logger = logging.getLogger(__name__)

PUBLIC_USER_COLUMNS = (
    "id, username, email, full_name, avatar, age, gender, "
    "personality_id, personality_type, friends, sent_friend_requests, "
    "received_friend_requests, onboarding_status, streak, "
    "last_task_completion_date, created_at, updated_at"
)


@home_bp.route("/home/<user_id>", methods=["GET"])
def get_home_data(user_id):
    db = get_db()
    try:
        uuid.UUID(str(user_id))
    except ValueError:
        return Response(
            json.dumps({"error": "Invalid user ID format"}),
            status=400,
            mimetype="application/json",
        )

    try:
        user_res = (
            db.table("users")
            .select(PUBLIC_USER_COLUMNS)
            .eq("id", str(user_id))
            .limit(1)
            .execute()
        )
        if not user_res.data:
            return Response(
                json.dumps({"error": "User not found"}),
                status=404,
                mimetype="application/json",
            )

        user = dict(user_res.data[0])
        user["_id"] = str(user["id"])

        tasks_res = (
            db.table("tasks")
            .select("*")
            .eq("user_id", str(user_id))
            .eq("status", "pending")
            .order("created_at", desc=True)
            .limit(3)
            .execute()
        )
        tasks = tasks_res.data or []

        home_data = {
            "user": user,
            "pendingTasks": tasks,
        }

        return Response(
            json.dumps(home_data, default=str),
            status=200,
            mimetype="application/json",
        )

    except Exception as e:
        logger.error(f"Error fetching home data for user {user_id}: {e}", exc_info=True)
        return Response(
            json.dumps({"error": "An internal server error occurred"}),
            status=500,
            mimetype="application/json",
        )
