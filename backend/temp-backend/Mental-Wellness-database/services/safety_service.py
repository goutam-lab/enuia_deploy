# services/safety_service.py
from models.risk_event import RiskEvent

RECOMMENDED_CONTACTS = {
    "helplines": [
        {"name": "KIRAN Mental Health Helpline", "phone": "1800-599-0019"},
        {"name": "Vandrevala Foundation Helpline", "phone": "1860-2662-345"},
    ],
    "emergency": "Dial 112 (India Emergency Services)",
}

risk_events_db = []


def process_risk_event(event: RiskEvent):
    event_dict = event.to_dict()
    try:
        from utils.db import get_db

        db = get_db()
        res = db.table("risk_events").insert(event_dict).execute()
        if res.data:
            event_dict = dict(res.data[0])
            event_dict["_id"] = str(event_dict.get("id", ""))
    except Exception:
        # Fallback to in-memory storage if Supabase is unavailable
        risk_events_db.append(event_dict)

    return {
        "event": event_dict,
        "contacts": RECOMMENDED_CONTACTS,
    }
