import uuid
from typing import List
from app.services.gemini import extract_text_from_images, generate_chapter_audiobook_script
from app.services.sarvam import sarvam
from app.database import supabase
from fastapi import BackgroundTasks

async def process_chapter_audiobook(
    chapter_id: str, 
    image_contents: List[bytes], 
    tier: str, 
    language: str,
    user_id: str
):
    """
    Background task to process images into an audiobook.
    """
    try:
        # 1. Update status to 'processing'
        supabase.table("chapters").update({"status": "processing"}).eq("id", chapter_id).execute()

        # 2. Extract text from images
        raw_text = await extract_text_from_images(image_contents)
        
        # 3. Generate script
        script_data = await generate_chapter_audiobook_script(raw_text, tier, language)
        
        # 4. Generate audio (using first 500 characters of script for now to save quota/time, or full)
        # Note: Sarvam has limits per request. Real app would chunk this.
        audio_bytes = await sarvam.generate_speech(script_data["script"][:1000], language)
        
        audio_url = None
        if audio_bytes:
            # Upload to Supabase Storage
            file_path = f"{user_id}/{chapter_id}/audiobook.mp3"
            supabase.storage.from_("audiobooks").upload(
                path=file_path,
                file=audio_bytes,
                file_options={"content-type": "audio/mpeg"}
            )
            audio_url = supabase.storage.from_("audiobooks").get_public_url(file_path)

        # 5. Create topics in database
        topic_objects = []
        for topic_title in script_data.get("topics", []):
            topic_objects.append({
                "chapter_id": chapter_id,
                "title": topic_title,
                "order_index": len(topic_objects)
            })
        
        if topic_objects:
            supabase.table("topics").insert(topic_objects).execute()

        # 6. Final update
        supabase.table("chapters").update({
            "title": script_data["title"],
            "summary": script_data["summary"],
            "content_text": raw_text,
            "audio_url": audio_url,
            "status": "completed"
        }).eq("id", chapter_id).execute()

    except Exception as e:
        print(f"Chapter Processing Failed: {e}")
        supabase.table("chapters").update({"status": "failed"}).eq("id", chapter_id).execute()
