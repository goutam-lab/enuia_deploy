from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime, timezone
import uuid


class Personality(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str  # Reference to the User's UUID

    # MBTI result
    personality_type: str  # e.g. "INTP"

    # Optional raw scores for each dimension
    introversion_score: int = 0
    extraversion_score: int = 0
    intuition_score: int = 0
    sensing_score: int = 0
    thinking_score: int = 0
    feeling_score: int = 0
    judging_score: int = 0
    perceiving_score: int = 0

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: Optional[datetime] = None
