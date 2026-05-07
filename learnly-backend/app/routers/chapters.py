from fastapi import APIRouter, Depends, UploadFile, File, BackgroundTasks, HTTPException
from typing import List
from app.dependencies import get_current_user
from app.database import supabase
from app.services.audiobook import process_chapter_audiobook
import uuid

router = APIRouter(prefix="/chapters", tags=["chapters"])

@router.post("/upload/")
async def upload_chapter(
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    subject: str = "General",
    title: str = "New Chapter",
    current_user: dict = Depends(get_current_user)
):
    """
    Uploads images and starts background processing.
    """
    user_id = current_user["id"]
    
    # 1. Get student tier and language from DB
    student_res = supabase.table("students").select("*").eq("id", user_id).single().execute()
    if not student_res.data:
        raise HTTPException(status_code=404, detail="Student profile not found")
    
    student = student_res.data
    
    # 2. Create chapter entry
    chapter_id = str(uuid.uuid4())
    new_chapter = {
        "id": chapter_id,
        "user_id": user_id,
        "subject": subject,
        "status": "pending",
        "title": title,
        "summary": "Our AI is working on your content."
    }
    supabase.table("chapters").insert(new_chapter).execute()
    
    # 3. Read files and pass to background task
    image_contents = []
    for file in files:
        content = await file.read()
        image_contents.append(content)
    
    background_tasks.add_task(
        process_chapter_audiobook,
        chapter_id=chapter_id,
        image_contents=image_contents,
        tier=student["tier"],
        language=student["preferred_language"],
        user_id=user_id
    )
    
    return {"chapter_id": chapter_id, "status": "pending"}

@router.get("/")
async def list_chapters():
    """
    Lists all chapters for testing.
    """
    try:
        res = supabase.table("chapters") \
            .select("*, topics(*)") \
            .order("created_at", desc=True) \
            .execute()
        return res.data
    except Exception as e:
        print(f"Database error in list_chapters, returning mock data: {e}")
        # Return mock data for demo if DB is not ready
        return [
            {
                "id": "mock-1",
                "title": "Quantum Physics Basics",
                "subject": "Physics",
                "status": "completed",
                "created_at": "2024-05-01T10:00:00Z",
                "topics": [
                    {"id": "t1", "title": "Wave-Particle Duality", "xp_reward": 50},
                    {"id": "t2", "title": "Schrödinger's Cat", "xp_reward": 75}
                ]
            },
            {
                "id": "mock-2",
                "title": "Indian History: The Mughal Empire",
                "subject": "History",
                "status": "pending",
                "created_at": "2024-05-02T12:00:00Z",
                "topics": []
            }
        ]

@router.get("/{chapter_id}/")
async def get_chapter(chapter_id: str, current_user: dict = Depends(get_current_user)):
    """
    Gets details for a specific chapter.
    """
    res = supabase.table("chapters") \
        .select("*, topics(*)") \
        .eq("id", chapter_id) \
        .eq("user_id", current_user["id"]) \
        .single() \
        .execute()
    
    if not res.data:
        raise HTTPException(status_code=404, detail="Chapter not found")
        
    return res.data

@router.get("/{chapter_id}/status/")
async def get_chapter_status(chapter_id: str, current_user: dict = Depends(get_current_user)):
    """
    Polls the processing status of a chapter.
    """
    res = supabase.table("chapters").select("status, summary").eq("id", chapter_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return res.data
