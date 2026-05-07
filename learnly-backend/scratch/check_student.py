from app.database import supabase
import sys

email = sys.argv[1] if len(sys.argv) > 1 else "4pa23ic037@pace.edu.in"

try:
    # 1. Get user ID from email
    res = supabase.table("profiles").select("id").eq("email", email).single().execute()
    if not res.data:
        print(f"No profile found for {email}")
        sys.exit(1)
    
    user_id = res.data["id"]
    print(f"User ID: {user_id}")
    
    # 2. Check students table
    res = supabase.table("students").select("*").eq("id", user_id).execute()
    print(f"Student data: {res.data}")
    
except Exception as e:
    print(f"Error: {e}")
