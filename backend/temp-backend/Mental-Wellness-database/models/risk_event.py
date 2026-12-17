# backend/models/risk_event.py
from datetime import datetime, timezone


class RiskEvent:
    def __init__(self, user_id, risk_level, message):
        self.user_id = str(user_id)
        self.risk_level = risk_level
        self.message = message
        self.timestamp = datetime.now(timezone.utc)

    def to_dict(self):
        return {
            "user_id": self.user_id,
            "risk_level": self.risk_level,
            "message": self.message,
            "timestamp": self.timestamp.isoformat(),
        }
