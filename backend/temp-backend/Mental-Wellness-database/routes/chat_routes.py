# backend/routes/chat_routes.py
import traceback
import uuid
from flask import Blueprint, request, jsonify, Response
from services.chat_service import get_chat_response_stream
from utils.db import get_db

chat_bp = Blueprint("chat", __name__)


@chat_bp.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        user_id = data.get("user_id")
        message = data.get("message")
        conversation_id = data.get("conversation_id")

        if not user_id or not message:
            return jsonify({"error": "user_id and message are required"}), 400

        if not conversation_id:
            conversation_id = str(uuid.uuid4())

        return Response(
            get_chat_response_stream(str(user_id), message, conversation_id),
            mimetype="text/event-stream",
        )

    except Exception as e:
        print(f"An error occurred in /chat: {e}")
        traceback.print_exc()
        return jsonify({"error": "An internal server error occurred"}), 500


@chat_bp.route("/chat/history/<user_id>", methods=["GET"])
def get_history(user_id):
    try:
        db = get_db()
        res = (
            db.table("conversations")
            .select("conversation_id, title")
            .eq("user_id", str(user_id))
            .order("updated_at", desc=True)
            .limit(50)
            .execute()
        )

        history = [
            {"conversation_id": convo["conversation_id"], "title": convo["title"]}
            for convo in (res.data or [])
        ]

        return jsonify({"history": history})

    except Exception as e:
        print(f"An error occurred in /chat/history: {e}")
        traceback.print_exc()
        return jsonify({"error": "An internal server error occurred"}), 500


@chat_bp.route("/conversation/<conversation_id>", methods=["GET"])
def get_conversation_messages(conversation_id):
    try:
        db = get_db()
        res = (
            db.table("chats")
            .select("*")
            .eq("conversation_id", conversation_id)
            .order("timestamp", desc=False)
            .execute()
        )

        messages = []
        for row in res.data or []:
            msg = dict(row)
            msg["_id"] = str(row["id"])
            messages.append(msg)

        return jsonify({"messages": messages})

    except Exception as e:
        print(f"An error occurred in /conversation/<conversation_id>: {e}")
        traceback.print_exc()
        return jsonify({"error": "An internal server error occurred"}), 500
