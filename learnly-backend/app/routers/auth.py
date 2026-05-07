from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
from app.database import supabase
from app.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

class SyncProfileRequest(BaseModel):
    id: str
    email: str
    name: str
    role: str

class AdminSignupRequest(BaseModel):
    email: str
    password: str
    name: str
    role: str

@router.post("/sync-profile")
async def sync_profile(request: SyncProfileRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Backend issue: Supabase client not initialized.")
        
    try:
        profile_data = {
            "id": request.id,
            "email": request.email,
            "name": request.name,
            "role": request.role,
            "onboarding_complete": False
        }
        supabase.table("profiles").upsert(profile_data).execute()
        
        try:
            if request.role == "student":
                supabase.table("students").upsert({"id": request.id}).execute()
            elif request.role == "teacher":
                supabase.table("teachers").upsert({"id": request.id}).execute()
            elif request.role == "parent":
                supabase.table("parents").upsert({"id": request.id}).execute()
        except Exception as e:
            print(f"Warning: Role-specific table upsert failed (table might be missing): {e}")
            
        return {"status": "success", "profile": profile_data}
    except Exception as e:
        print(f"Sync profile error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/admin-signup")
async def admin_signup(request: AdminSignupRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Backend issue: Supabase client not initialized.")

    user_id = None
    try:
        # 1. Try to create user in Supabase Auth (skips email confirmation)
        res = supabase.auth.admin.create_user({
            "email": request.email,
            "password": request.password,
            "email_confirm": True,
            "user_metadata": {"name": request.name, "role": request.role}
        })
        
        if res.user:
            user_id = res.user.id
        else:
            raise Exception("Failed to create user in auth")
            
    except Exception as e:
        error_str = str(e)
        if "already" in error_str.lower():
            print(f"User {request.email} already exists in Auth. Attempting to sync profile and confirm user.")
            # Find the existing user's ID
            users_res = supabase.auth.admin.list_users()
            # Handle both list and object with .users attribute
            users = getattr(users_res, "users", users_res)
            
            existing_user = None
            for u in users:
                # Handle both object attributes and dict keys
                u_email = getattr(u, "email", None) or (u.get("email") if isinstance(u, dict) else None)
                if u_email == request.email:
                    existing_user = u
                    break
            
            if existing_user:
                user_id = getattr(existing_user, "id", None) or (existing_user.get("id") if isinstance(existing_user, dict) else None)
                # Ensure the user is confirmed and has the correct password
                supabase.auth.admin.update_user_by_id(user_id, {
                    "email_confirm": True,
                    "password": request.password,
                    "user_metadata": {"name": request.name, "role": request.role}
                })
            else:
                raise HTTPException(status_code=400, detail=f"User {request.email} exists but could not be found in user list.")
        else:
            print(f"Admin signup error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # 2. Sync profile
    try:
        profile_data = {
            "id": user_id,
            "email": request.email,
            "name": request.name,
            "role": request.role,
            "onboarding_complete": False
        }
        profile_res = supabase.table("profiles").upsert(profile_data).execute()
        
        student_data = None
        teacher_data = None
        parent_data = None

        # 3. Create role-specific row
        try:
            if request.role == "student":
                res = supabase.table("students").upsert({"id": user_id}).execute()
                student_data = res.data[0] if res.data else {"id": user_id}
            elif request.role == "teacher":
                res = supabase.table("teachers").upsert({"id": user_id}).execute()
                teacher_data = res.data[0] if res.data else {"id": user_id}
            elif request.role == "parent":
                res = supabase.table("parents").upsert({"id": user_id}).execute()
                parent_data = res.data[0] if res.data else {"id": user_id}
        except Exception as e:
            print(f"Warning: Role-specific table upsert during admin-signup failed: {e}")
            student_data = {"id": user_id} if request.role == "student" else None
            teacher_data = {"id": user_id} if request.role == "teacher" else None
            parent_data = {"id": user_id} if request.role == "parent" else None
            
        return {
            "status": "success", 
            "user_id": user_id, 
            "profile": profile_res.data[0] if profile_res.data else profile_data,
            "student": student_data,
            "teacher": teacher_data,
            "parent": parent_data
        }
    except Exception as e:
        print(f"Profile sync error during admin signup: {e}")
        raise HTTPException(status_code=500, detail=f"User created but profile sync failed: {e}")

@router.get("/me")
async def get_me(user=Depends(get_current_user)):
    user_id = user["id"]
    role = user["profile"]["role"]
    response_data = {"profile": user["profile"]}
    
    try:
        if role == "student":
            student_data = supabase.table("students").select("*").eq("id", user_id).single().execute()
            response_data["student"] = student_data.data
        elif role == "teacher":
            teacher_data = supabase.table("teachers").select("*").eq("id", user_id).single().execute()
            response_data["teacher"] = teacher_data.data
        elif role == "parent":
            parent_data = supabase.table("parents").select("*").eq("id", user_id).single().execute()
            response_data["parent"] = parent_data.data
        return response_data
    except Exception as e:
        print(f"Warning: Fetching role data failed for {role}: {e}")
        # Return sensible defaults for demo
        if role == "student":
            response_data["student"] = {"id": user_id, "total_xp": 100, "level": 1, "tier": "scholar"}
        elif role == "teacher":
            response_data["teacher"] = {"id": user_id, "school": "Learnly Demo School"}
        elif role == "parent":
            response_data["parent"] = {"id": user_id, "child_ids": []}
        return response_data

@router.get("/find-student")
async def find_student(email: str):
    try:
        res = supabase.table("profiles").select("id, name, role").eq("email", email).single().execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Student not found")
        if res.data["role"] != "student":
            raise HTTPException(status_code=400, detail="The specified user is not a student")
        return {"id": res.data["id"], "name": res.data["name"]}
    except Exception as e:
        if "not found" in str(e).lower():
            raise HTTPException(status_code=404, detail="Student not found")
        raise HTTPException(status_code=500, detail=str(e))
