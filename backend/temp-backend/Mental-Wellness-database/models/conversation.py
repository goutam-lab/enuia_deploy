# backend/models/conversation.py
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime, timezone
import uuid


class Conversation(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    conversation_id: str  # The UUID for the conversation
    user_id: str          # Reference to the User's UUID
    title: str = "New Chat"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    def to_db_dict(self):
        return {
            "id": self.id,
            "conversation_id": self.conversation_id,
            "user_id": self.user_id,
            "title": self.title,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }
