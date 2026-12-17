# backend/services/task_service.py
import os
import sys
import logging
import json
from datetime import datetime, date, timedelta, timezone
from typing import Optional, List
from langchain_core.prompts import ChatPromptTemplate

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.task import Task
from utils.db import get_db
from services.chat_service import invoke_with_fallback

logger = logging.getLogger(__name__)


def _update_streak(user_id: str):
    """Handles the logic for updating a user's daily task streak."""
    try:
        db = get_db()
        res = (
            db.table("users")
            .select("streak, last_task_completion_date")
            .eq("id", str(user_id))
            .limit(1)
            .execute()
        )
        if not res.data:
            return

        user = res.data[0]
        today = date.today()
        last_completion = user.get("last_task_completion_date")

        last_completion_date = None
        if isinstance(last_completion, datetime):
            last_completion_date = last_completion.date()
        elif isinstance(last_completion, str) and last_completion:
            last_completion_date = datetime.fromisoformat(
                last_completion.replace("Z", "+00:00")
            ).date()

        if last_completion_date == today:
            return

        current_streak = user.get("streak") or 0
        new_streak = (
            current_streak + 1
            if last_completion_date == today - timedelta(days=1)
            else 1
        )

        db.table("users").update(
            {
                "streak": new_streak,
                "last_task_completion_date": datetime.combine(
                    today, datetime.min.time(), tzinfo=timezone.utc
                ).isoformat(),
            }
        ).eq("id", str(user_id)).execute()
        logger.info(f"Streak updated for user {user_id} to {new_streak}")
    except Exception as e:
        logger.error(f"Error updating streak for user {user_id}: {e}")


def get_ai_task_suggestion(user_id: str) -> dict:
    try:
        user_tasks = get_tasks_by_user(user_id)
        task_titles = [
            f"- {task.title} (Status: {task.status})" for task in user_tasks[:10]
        ]

        if not task_titles:
            return {"title": "Practice a 5-minute mindfulness exercise."}

        template = "Based on these tasks:\n{tasks}\n\nSuggest a new, simple, and actionable mental wellness task. Provide only a JSON object with a 'title' key."
        prompt = ChatPromptTemplate.from_template(template)
        cleaned_content = (
            invoke_with_fallback(prompt, {"tasks": "\n".join(task_titles)})
            .replace("```json", "")
            .replace("```", "")
            .strip()
        )
        return json.loads(cleaned_content)
    except Exception as e:
        logger.error(f"Error generating AI task suggestion: {e}")
        return {"title": "Reflect on a positive memory"}


def create_task(data: dict) -> Task:
    if not data or "title" not in data or "user_id" not in data:
        raise ValueError("Title and user_id are required")
    db = get_db()
    new_task = Task(**data)
    db.table("tasks").insert(new_task.to_dict()).execute()
    return new_task


def get_tasks_by_user(user_id: str) -> List[Task]:
    db = get_db()
    res = (
        db.table("tasks")
        .select("*")
        .eq("user_id", str(user_id))
        .order("created_at", desc=True)
        .execute()
    )
    return [Task.from_dict(task_data) for task_data in (res.data or [])]


def get_task_by_id(task_id: str) -> Optional[Task]:
    db = get_db()
    res = db.table("tasks").select("*").eq("id", str(task_id)).limit(1).execute()
    if not res.data:
        return None
    return Task.from_dict(res.data[0])


def update_task(task_id: str, data: dict) -> Optional[Task]:
    db = get_db()
    user_id = data.pop("user_id", None)
    if not user_id:
        return None

    existing_res = (
        db.table("tasks")
        .select("*")
        .eq("id", str(task_id))
        .eq("user_id", str(user_id))
        .limit(1)
        .execute()
    )
    if not existing_res.data:
        return None

    task_data = existing_res.data[0]
    update_data = {k: v for k, v in data.items() if v is not None}
    if not update_data:
        return Task.from_dict(task_data)

    upd_res = (
        db.table("tasks")
        .update(update_data)
        .eq("id", str(task_id))
        .eq("user_id", str(user_id))
        .execute()
    )

    if update_data.get("status") == "completed":
        _update_streak(str(user_id))

    updated_row = upd_res.data[0] if upd_res.data else {**task_data, **update_data}
    return Task.from_dict(updated_row)


def delete_task(task_id: str, user_id: str) -> bool:
    """Deletes a task by its ID, ensuring it belongs to the user."""
    db = get_db()
    res = (
        db.table("tasks")
        .delete()
        .eq("id", str(task_id))
        .eq("user_id", str(user_id))
        .execute()
    )
    if res.data:
        logger.info(f"Task {task_id} deleted by user {user_id}")
        return True
    logger.warning(
        f"Failed to delete task {task_id}. It may not exist or user {user_id} is not the owner."
    )
    return False
