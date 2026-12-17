from datetime import datetime, timezone
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
import uuid
import json


class Task(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    description: Optional[str] = None
    category: Optional[str] = None
    status: str = "pending"  # pending | completed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    due_date: Optional[datetime] = None

    def to_dict(self):
        """Convert Task instance to dictionary with proper date handling."""
        data = self.model_dump()

        if isinstance(data.get("created_at"), datetime):
            data["created_at"] = data["created_at"].isoformat()

        if isinstance(data.get("due_date"), datetime):
            data["due_date"] = data["due_date"].isoformat()

        return data

    def to_json(self):
        """Convert Task instance to JSON string."""
        return json.dumps(self.to_dict(), default=str)

    @classmethod
    def from_dict(cls, data: dict):
        """Create Task instance from dictionary with date parsing."""
        row = dict(data)
        if row.get("created_at") and isinstance(row["created_at"], str):
            row["created_at"] = datetime.fromisoformat(row["created_at"].replace("Z", "+00:00"))

        if row.get("due_date") and isinstance(row["due_date"], str):
            row["due_date"] = datetime.fromisoformat(row["due_date"].replace("Z", "+00:00"))

        return cls(**row)
