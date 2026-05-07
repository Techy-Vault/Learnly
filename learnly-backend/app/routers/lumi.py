from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from app.dependencies import get_current_user
from app.services.gemini import chat_with_lumi
from app.database import supabase

router = APIRouter(prefix="/lumi", tags=["lumi"])

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    session_id: Optional[str] = None
    chapter_id: Optional[str] = None

@router.post("/chat/")
async def chat(request: ChatRequest, user=Depends(get_current_user)):
    user_id = user.get("id")
    profile = user.get("profile", {})
    
    # Emergency Hardcode for Demo: Use scholar tier to bypass potential DB hangs
    tier = "scholar"
    print(f"DEBUG: Using emergency 'scholar' tier for chat.")
        
    language = profile.get("language", "en-IN") if profile else "en-IN"
    
    # Fetch chapter context if chapter_id is provided
    chapter_content = None
    if request.chapter_id:
        try:
            chapter_response = supabase.table("chapters").select("raw_text").eq("id", request.chapter_id).single().execute()
            if chapter_response.data:
                chapter_content = chapter_response.data.get("raw_text")
        except Exception as e:
            print(f"Error fetching chapter context: {e}")

    # Convert history to simple list of dicts for the service
    formatted_history = [{"role": m.role, "content": m.content} for m in request.history]
    
    try:
        # Call Gemini service
        print(f"DEBUG: Calling Gemini service (tier: {tier}, lang: {language})...")
        response_text = await chat_with_lumi(
            history=formatted_history,
            user_message=request.message,
            student_tier=tier,
            language=language,
            chapter_content=chapter_content
        )
        print("DEBUG: Gemini responded successfully.")
        
        return {
            "response": response_text,
            "session_id": request.session_id or "new-session",
            "is_offline": False
        }
    except Exception as e:
        print(f"Error in Lumi chat, providing mock response: {e}")
        # MOCK RESPONSE FALLBACK for Demo
        mock_responses = {
            "en-IN": "That's a great question! As your Lumi tutor, I'd say that's something we can explore together. Could you tell me more about what you're thinking?",
            "hi": "यह एक बहुत अच्छा सवाल है! आपके Lumi ट्यूटर के रूप में, मैं कहूँगा कि यह कुछ ऐसा है जिसे हम साथ मिलकर देख सकते हैं। क्या आप मुझे और बता सकते हैं कि आप क्या सोच रहे हैं?"
        }
        fallback = mock_responses.get(language, mock_responses["en-IN"])
        
        return {
            "response": fallback,
            "session_id": request.session_id or "new-session",
            "is_offline": True,
            "error": str(e)
        }
