# backend/utils/json_encoder.py
import json
from datetime import datetime, date
from uuid import UUID

class CustomJSONEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, UUID):
            return str(o)
        if isinstance(o, (datetime, date)):
            return o.isoformat()
        return super().default(o)
