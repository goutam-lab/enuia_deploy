# backend/services/friends_service.py
from utils.db import get_db

PUBLIC_USER_COLUMNS = (
    "id, username, email, full_name, avatar, age, gender, "
    "personality_id, personality_type, friends, sent_friend_requests, "
    "received_friend_requests, streak, created_at, updated_at"
)


def _format_user(row: dict) -> dict:
    formatted = dict(row)
    formatted["_id"] = str(row["id"])
    return formatted


def search_users(query, current_user_id):
    db = get_db()
    req = (
        db.table("users")
        .select(PUBLIC_USER_COLUMNS)
        .ilike("username", f"%{query}%")
    )
    if current_user_id:
        req = req.neq("id", str(current_user_id))
    res = req.execute()
    return [_format_user(u) for u in (res.data or [])]


def send_friend_request(from_user_id, to_user_id):
    db = get_db()
    from_id = str(from_user_id)
    to_id = str(to_user_id)

    users_res = (
        db.table("users")
        .select("id, friends, sent_friend_requests, received_friend_requests")
        .in_("id", [from_id, to_id])
        .execute()
    )
    users_map = {str(u["id"]): u for u in (users_res.data or [])}
    user_from = users_map.get(from_id)
    user_to = users_map.get(to_id)
    if not user_from or not user_to:
        return False

    to_friends = list(user_to.get("friends") or [])
    to_received = list(user_to.get("received_friend_requests") or [])
    if from_id in to_friends or from_id in to_received:
        return False

    from_sent = list(user_from.get("sent_friend_requests") or [])
    if to_id not in from_sent:
        from_sent.append(to_id)
    to_received.append(from_id)

    db.table("users").update({"sent_friend_requests": from_sent}).eq("id", from_id).execute()
    db.table("users").update({"received_friend_requests": to_received}).eq("id", to_id).execute()
    return True


def respond_to_friend_request(recipient_id, sender_id, action):
    db = get_db()
    rec_id = str(recipient_id)
    snd_id = str(sender_id)

    users_res = (
        db.table("users")
        .select("id, friends, sent_friend_requests, received_friend_requests")
        .in_("id", [rec_id, snd_id])
        .execute()
    )
    users_map = {str(u["id"]): u for u in (users_res.data or [])}
    recipient = users_map.get(rec_id)
    sender = users_map.get(snd_id)
    if not recipient or not sender:
        return False

    rec_received = [uid for uid in (recipient.get("received_friend_requests") or []) if uid != snd_id]
    snd_sent = [uid for uid in (sender.get("sent_friend_requests") or []) if uid != rec_id]

    rec_update = {"received_friend_requests": rec_received}
    snd_update = {"sent_friend_requests": snd_sent}

    if action == "accept":
        rec_friends = list(recipient.get("friends") or [])
        if snd_id not in rec_friends:
            rec_friends.append(snd_id)
        snd_friends = list(sender.get("friends") or [])
        if rec_id not in snd_friends:
            snd_friends.append(rec_id)
        rec_update["friends"] = rec_friends
        snd_update["friends"] = snd_friends

    db.table("users").update(rec_update).eq("id", rec_id).execute()
    db.table("users").update(snd_update).eq("id", snd_id).execute()
    return True


def get_friends(user_id):
    db = get_db()
    res = db.table("users").select("friends").eq("id", str(user_id)).limit(1).execute()
    if not res.data:
        return []
    friend_ids = [str(uid) for uid in (res.data[0].get("friends") or [])]
    if not friend_ids:
        return []
    friends_res = db.table("users").select(PUBLIC_USER_COLUMNS).in_("id", friend_ids).execute()
    return [_format_user(f) for f in (friends_res.data or [])]


def get_friend_requests(user_id):
    db = get_db()
    res = (
        db.table("users")
        .select("received_friend_requests")
        .eq("id", str(user_id))
        .limit(1)
        .execute()
    )
    if not res.data:
        return []
    request_ids = [str(uid) for uid in (res.data[0].get("received_friend_requests") or [])]
    if not request_ids:
        return []
    reqs_res = db.table("users").select(PUBLIC_USER_COLUMNS).in_("id", request_ids).execute()
    return [_format_user(r) for r in (reqs_res.data or [])]
