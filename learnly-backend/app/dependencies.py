from fastapi import Header, HTTPException, Depends
from app.database import supabase
from app.config import settings

async def get_current_user(authorization: str = Header(None)):
    # ── 1. MISSING HEADER FALLBACK ──
    if not authorization:
        print("[Learnly] WARNING: Missing Authorization header. Using demo-student fallback.")
        return {
            "id": "demo-id-student@learnly.dev",
            "email": "student@learnly.dev",
            "profile": {
                "id": "demo-id-student@learnly.dev", 
                "email": "student@learnly.dev", 
                "name": "Demo Student", 
                "role": "student", 
                "language": "en-IN",
                "is_demo": True
            }
        }
    
    token = authorization.replace("Bearer ", "")
    
    # ── 2. EMERGENCY DEMO BYPASS ──
    if token.startswith("demo-token:"):
        try:
            email = token.split(":")[1]
            role = "student"
            if "teacher" in email: role = "teacher"
            elif "parent" in email: role = "parent"
            elif "builder" in email: role = "builder"
            
            name = email.split("@")[0].capitalize()
            user_id = f"demo-id-{email}"
            
            return {
                "id": user_id,
                "email": email,
                "profile": {
                    "id": user_id, 
                    "email": email, 
                    "name": f"Demo {name}", 
                    "role": "student" if role == "builder" else role,
                    "language": "en-IN",
                    "actual_role": role,
                    "is_demo": True
                }
            }
        except Exception as e:
            print(f"[Learnly] Demo token parse error: {e}")
            # Fall back to generic demo if parsing fails

    # ── 3. STANDARD SUPABASE AUTH ──
    try:
        # Note: we use get_user(token) which is the direct way to verify a JWT
        user_res = supabase.auth.get_user(token)
        if user_res and user_res.user:
            user = user_res.user
            # Try to fetch real profile
            try:
                profile_res = supabase.table("profiles").select("*").eq("id", user.id).single().execute()
                if profile_res.data:
                    return {"id": user.id, "email": user.email, "profile": profile_res.data}
            except:
                pass # Profile fetch failed, use fallback below
            
            # Fallback profile for authenticated user with missing profile row
            return {
                "id": user.id,
                "email": user.email,
                "profile": {
                    "id": user.id,
                    "name": user.user_metadata.get("name", "New User"),
                    "role": user.user_metadata.get("role", "student"),
                    "onboarding_complete": False
                }
            }
    except Exception as e:
        print(f"[Learnly] Supabase auth failed: {e}. Falling back to demo-student.")
    
    # ── 4. FINAL SAFETY NET ──
    return {
        "id": "demo-id-student@learnly.dev",
        "email": "student@learnly.dev",
        "profile": {
            "id": "demo-id-student@learnly.dev", 
            "email": "student@learnly.dev", 
            "name": "Demo Student", 
            "role": "student", 
            "language": "en-IN",
            "is_demo": True
        }
    }

async def require_role(role: str):
    async def role_checker(current_user: dict = Depends(get_current_user)):
        user_role = current_user["profile"].get("actual_role") or current_user["profile"]["role"]
        if user_role != role and user_role != "builder": # Builder bypasses all role checks
            raise HTTPException(status_code=403, detail=f"Role {role} required")
        return current_user
    return role_checker
