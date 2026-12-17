# backend/models/chat.py
from datetime import datetime, timezone
from typing import Optional


class Chat:
    def __init__(
        self,
        user_id: str,
        user_message: str,
        bot_response: str,
        conversation_id: str,
        timestamp: Optional[datetime] = None,
        pinecone_id: Optional[str] = None,
    ):
        """Initialize Chat object."""
        self.user_id = str(user_id)
        self.user_message = user_message
        self.bot_response = bot_response
        self.conversation_id = conversation_id
        self.timestamp = timestamp or datetime.now(timezone.utc)
        self.pinecone_id = pinecone_id

    def to_dict(self):
        """Convert Chat object to dictionary for Supabase insertion."""
        ts = (
            self.timestamp.isoformat()
            if isinstance(self.timestamp, datetime)
            else self.timestamp
        )
        chat_dict = {
            "user_id": self.user_id,
            "conversation_id": self.conversation_id,
            "user_message": self.user_message,
            "bot_response": self.bot_response,
            "timestamp": ts,
        }

        if self.pinecone_id:
            chat_dict["pinecone_id"] = self.pinecone_id

        return chat_dict
