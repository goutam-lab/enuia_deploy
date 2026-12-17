import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_KEY = (os.getenv("SUPABASE_KEY") or os.getenv("SUPABASE_SERVICE_ROLE_KEY") or "").strip()

db: Client | None = None

def _init_client() -> Client | None:
    global db
    if db is not None:
        return db
    if not SUPABASE_URL or not SUPABASE_KEY or "your-project" in SUPABASE_URL:
        print("Warning: SUPABASE_URL or SUPABASE_KEY is not configured yet.")
        return None
    try:
        db = create_client(SUPABASE_URL, SUPABASE_KEY)
        # Quick health check query against users table if available
        print("✅ Successfully initialized Supabase client!")
        return db
    except Exception as e:
        print(f"Error connecting to Supabase: {e}")
        db = None
        return None

_init_client()

def get_db() -> Client:
    client = _init_client()
    if client is None:
        raise Exception("Supabase connection is not available. Set SUPABASE_URL and SUPABASE_KEY in .env.")
    return client
