# backend/services/community_service.py
from datetime import datetime, timezone
import os
import uuid
from werkzeug.utils import secure_filename
from utils.db import get_db


def _format_user_public(user_row: dict | None, fallback_id: str = "") -> dict:
    if not user_row:
        return {
            "_id": fallback_id,
            "username": "Unknown",
            "full_name": "",
            "avatar": "/placeholder-user.jpg",
        }
    return {
        "_id": str(user_row["id"]),
        "username": user_row.get("username", "Unknown"),
        "full_name": user_row.get("full_name", ""),
        "avatar": user_row.get("avatar") or "/placeholder-user.jpg",
    }


def _format_post(row: dict, users_by_id: dict[str, dict]) -> dict:
    comments_raw = row.get("comments") or []
    formatted_comments = []
    for comment in comments_raw:
        c_uid = str(comment.get("user_id", ""))
        formatted_comments.append(
            {
                "_id": str(comment.get("_id") or comment.get("id") or ""),
                "user_id": c_uid,
                "text": comment.get("text", ""),
                "created_at": comment.get("created_at", ""),
                "user": _format_user_public(users_by_id.get(c_uid), c_uid),
            }
        )

    post_uid = str(row.get("user_id", ""))
    return {
        "_id": str(row["id"]),
        "user_id": post_uid,
        "content": row.get("content", ""),
        "imageUrl": row.get("image_url"),
        "createdAt": row.get("created_at"),
        "likes": [str(uid) for uid in (row.get("likes") or [])],
        "comments": formatted_comments,
        "user": _format_user_public(users_by_id.get(post_uid), post_uid),
    }


def _fetch_users_map(user_ids: set[str]) -> dict[str, dict]:
    clean_ids = [uid for uid in user_ids if uid]
    if not clean_ids:
        return {}
    db = get_db()
    res = (
        db.table("users")
        .select("id, username, full_name, avatar")
        .in_("id", clean_ids)
        .execute()
    )
    return {str(u["id"]): u for u in (res.data or [])}


def get_all_posts_with_user_data():
    """Fetches all posts and joins them with user data for the community feed."""
    db = get_db()
    posts_res = (
        db.table("posts")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )
    rows = posts_res.data or []

    user_ids: set[str] = set()
    for row in rows:
        if row.get("user_id"):
            user_ids.add(str(row["user_id"]))
        for comment in row.get("comments") or []:
            if comment.get("user_id"):
                user_ids.add(str(comment["user_id"]))

    users_by_id = _fetch_users_map(user_ids)
    return [_format_post(row, users_by_id) for row in rows]


def create_post_service(user_id, content, media_file=None):
    db = get_db()
    media_url = None

    if media_file:
        upload_folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "uploads")
        os.makedirs(upload_folder, exist_ok=True)
        filename = secure_filename(media_file.filename)
        file_path = os.path.join(upload_folder, filename)
        media_file.save(file_path)
        media_url = f"/uploads/{filename}"

    new_post = {
        "user_id": str(user_id),
        "content": content,
        "image_url": media_url,
        "likes": [],
        "comments": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    insert_res = db.table("posts").insert(new_post).execute()
    created_row = insert_res.data[0]
    users_by_id = _fetch_users_map({str(user_id)})
    return _format_post(created_row, users_by_id)


def delete_post_service(post_id, user_id):
    db = get_db()
    res = (
        db.table("posts")
        .delete()
        .eq("id", str(post_id))
        .eq("user_id", str(user_id))
        .execute()
    )
    return len(res.data or []) > 0


def like_post_service(post_id, user_id):
    db = get_db()
    res = db.table("posts").select("id, likes").eq("id", str(post_id)).limit(1).execute()
    if not res.data:
        return None

    likes = [str(uid) for uid in (res.data[0].get("likes") or [])]
    uid_str = str(user_id)
    if uid_str in likes:
        likes = [uid for uid in likes if uid != uid_str]
    else:
        likes.append(uid_str)

    db.table("posts").update({"likes": likes}).eq("id", str(post_id)).execute()
    return likes


def add_comment_service(post_id, user_id, text):
    db = get_db()
    post_res = db.table("posts").select("id, comments").eq("id", str(post_id)).limit(1).execute()
    if not post_res.data:
        return None

    existing_comments = list(post_res.data[0].get("comments") or [])
    comment_to_insert = {
        "_id": str(uuid.uuid4()),
        "user_id": str(user_id),
        "text": text,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    existing_comments.append(comment_to_insert)

    db.table("posts").update({"comments": existing_comments}).eq("id", str(post_id)).execute()

    users_by_id = _fetch_users_map({str(user_id)})
    return {
        "_id": comment_to_insert["_id"],
        "user_id": comment_to_insert["user_id"],
        "text": comment_to_insert["text"],
        "created_at": comment_to_insert["created_at"],
        "user": _format_user_public(users_by_id.get(str(user_id)), str(user_id)),
    }
