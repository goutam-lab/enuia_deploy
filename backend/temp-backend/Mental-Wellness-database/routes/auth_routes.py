from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from utils.db import get_db

auth_bp = Blueprint("auth", __name__)

PUBLIC_USER_COLUMNS = (
    "id, username, email, full_name, avatar, age, gender, "
    "personality_id, personality_type, friends, sent_friend_requests, "
    "received_friend_requests, onboarding_status, streak, "
    "last_task_completion_date, created_at, updated_at"
)


@auth_bp.route("/signup", methods=["POST"])
def signup():
    db = get_db()
    data = request.get_json()
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password are required"}), 400

    existing = (
        db.table("users").select("id").eq("email", data["email"]).limit(1).execute()
    )
    if existing.data:
        return jsonify({"error": "A user with this email already exists"}), 409

    hashed_password = generate_password_hash(data["password"], method="pbkdf2:sha256")
    now_iso = datetime.now(timezone.utc).isoformat()

    new_user_data = {
        "username": data.get("email").split("@")[0],
        "email": data["email"],
        "password_hash": hashed_password,
        "full_name": f"{data.get('firstname', '')} {data.get('lastname', '')}".strip(),
        "friends": [],
        "sent_friend_requests": [],
        "received_friend_requests": [],
        "onboarding_status": {},
        "streak": 0,
        "created_at": now_iso,
        "updated_at": now_iso,
    }

    result = db.table("users").insert(new_user_data).execute()
    created_user = result.data[0]

    return (
        jsonify(
            {
                "message": "User created successfully",
                "userId": str(created_user["id"]),
            }
        ),
        201,
    )


@auth_bp.route("/login", methods=["POST"])
def login():
    db = get_db()
    data = request.get_json()
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password are required"}), 400

    res = (
        db.table("users")
        .select("id, password_hash")
        .eq("email", data["email"])
        .limit(1)
        .execute()
    )
    user = res.data[0] if res.data else None

    if not user or not check_password_hash(user["password_hash"], data["password"]):
        return jsonify({"error": "Invalid credentials"}), 401

    return (
        jsonify({"message": "Login successful", "userId": str(user["id"])}),
        200,
    )


@auth_bp.route("/user/<user_id>", methods=["GET"])
def get_user_profile(user_id):
    """Fetch a single user's profile by their ID."""
    try:
        db = get_db()
        res = (
            db.table("users")
            .select(PUBLIC_USER_COLUMNS)
            .eq("id", str(user_id))
            .limit(1)
            .execute()
        )
        if res.data:
            user = dict(res.data[0])
            user["_id"] = str(user["id"])
            return jsonify(user)
        return jsonify({"error": "User not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@auth_bp.route("/users/search", methods=["GET"])
def search_users():
    """Search for users by username or full_name."""
    query = request.args.get("q", "").strip()
    if not query or len(query) < 2:
        return jsonify({"users": []})

    db = get_db()
    safe_q = query.replace(",", " ")
    res = (
        db.table("users")
        .select("id, username, full_name, avatar")
        .or_(f"username.ilike.%{safe_q}%,full_name.ilike.%{safe_q}%")
        .limit(10)
        .execute()
    )

    users = []
    for user in res.data or []:
        users.append(
            {
                "_id": str(user["id"]),
                "username": user.get("username"),
                "full_name": user.get("full_name", ""),
                "avatar": user.get("avatar") or "/placeholder-user.jpg",
            }
        )

    return jsonify({"users": users})
