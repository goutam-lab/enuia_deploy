# backend/models/user.py
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
import uuid


class User(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: EmailStr
    password_hash: str
    full_name: Optional[str] = None
    avatar: Optional[str] = "/placeholder-user.jpg"
    age: Optional[int] = None
    gender: Optional[str] = None
    personality_id: Optional[str] = None
    personality_type: Optional[str] = "Unknown"
    friends: List[str] = Field(default_factory=list)
    sent_friend_requests: List[str] = Field(default_factory=list)
    received_friend_requests: List[str] = Field(default_factory=list)
    onboarding_status: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    streak: int = 0
    last_task_completion_date: Optional[datetime] = None
