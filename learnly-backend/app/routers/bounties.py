from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.database import supabase
from app.dependencies import get_current_user
from datetime import datetime

router = APIRouter(prefix="/bounties", tags=["bounties"])

class BountyCreate(BaseModel):
    student_id: str
    title: str
    description: Optional[str] = None
    requirement_type: str # 'quiz_score', 'total_xp', 'quizzes_count'
    requirement_value: int
    subject: Optional[str] = None
    reward_text: Optional[str] = None

@router.post("/")
async def create_bounty(bounty: BountyCreate, user=Depends(get_current_user)):
    if user["profile"]["role"] != "parent":
        raise HTTPException(status_code=403, detail="Only parents can create bounties")
    
    # Verify child is linked
    parent_res = supabase.table("parents").select("child_ids").eq("id", user["id"]).single().execute()
    if not parent_res.data or bounty.student_id not in (parent_res.data.get("child_ids") or []):
        raise HTTPException(status_code=403, detail="Unauthorized child")
    
    res = supabase.table("bounties").insert({
        "parent_id": user["id"],
        "student_id": bounty.student_id,
        "title": bounty.title,
        "description": bounty.description,
        "requirement_type": bounty.requirement_type,
        "requirement_value": bounty.requirement_value,
        "subject": bounty.subject,
        "reward_text": bounty.reward_text
    }).execute()
    
    return res.data[0]

@router.get("/")
async def get_bounties(student_id: Optional[str] = None):
    query = supabase.table("bounties").select("*")
        
    try:
        res = query.order("created_at", desc=True).execute()
        return res.data
    except Exception as e:
        print(f"Database error in get_bounties: {e}")
        # Return mock data for demo
        return [
            {
                "id": "b-1",
                "title": "Master of Motion",
                "description": "Complete all Physics quizzes with >90% score",
                "requirement_type": "quiz_score",
                "requirement_value": 90,
                "reward_text": "500 Bonus XP + 'Scientist' Badge",
                "status": "active",
                "subject": "Physics"
            },
            {
                "id": "b-2",
                "title": "History Buff",
                "description": "Finish the Mughal Empire chapter",
                "requirement_type": "quizzes_count",
                "requirement_value": 1,
                "reward_text": "200 XP",
                "status": "completed",
                "subject": "History"
            }
        ]

@router.post("/{bounty_id}/claim/")
async def claim_bounty(bounty_id: str, user=Depends(get_current_user)):
    if user["profile"]["role"] != "student":
        raise HTTPException(status_code=403, detail="Only students can claim bounties")
        
    # Check if bounty is completed
    bounty_res = supabase.table("bounties").select("*").eq("id", bounty_id).single().execute()
    if not bounty_res.data:
        raise HTTPException(status_code=404, detail="Bounty not found")
    
    bounty = bounty_res.data
    if bounty["status"] != "completed":
        raise HTTPException(status_code=400, detail="Bounty is not completed yet")
        
    res = supabase.table("bounties").update({"status": "claimed"}).eq("id", bounty_id).execute()
    return res.data[0]
