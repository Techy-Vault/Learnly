from supabase import create_client, Client
from app.config import settings

# Initialize Supabase client
supabase: Client = None # type: ignore

def init_supabase():
    global supabase
    url = settings.SUPABASE_URL
    key = settings.SUPABASE_SERVICE_KEY
    
    if not url or "placeholder" in url or not url.startswith("http"):
        print(f"CRITICAL: Supabase URL is invalid or placeholder: '{url}'")
        return
    
    if not key or "placeholder" in key:
        print("CRITICAL: Supabase Service Key is missing or placeholder.")
        return

    try:
        supabase = create_client(url, key)
        print(f"SUCCESS: Supabase client initialized for {url}")
    except Exception as e:
        print(f"ERROR: Failed to initialize Supabase client: {e}")

# Initial attempt
init_supabase()

