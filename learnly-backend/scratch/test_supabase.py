from app.config import settings
from supabase import create_client, Client
import sys

def test_connection():
    print(f"Testing connection to: {settings.SUPABASE_URL}")
    try:
        supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
        # Try a simple query
        res = supabase.table("profiles").select("count", count="exact").limit(1).execute()
        print("Connection successful!")
        print(f"Result: {res}")
    except Exception as e:
        print(f"Connection failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    test_connection()
