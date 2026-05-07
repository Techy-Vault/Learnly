
import asyncio
from app.database import supabase
from app.services.gemini import chat_with_lumi
import os

async def check():
    print("--- Checking Supabase ---")
    try:
        res = supabase.table("students").select("count").execute()
        print(f"Supabase OK: Found {res.data[0]['count']} students" if res.data else "Supabase OK (empty)")
    except Exception as e:
        print(f"Supabase FAILED: {e}")

    print("\n--- Checking Gemini ---")
    try:
        response = await chat_with_lumi(
            history=[],
            user_message="Hello, are you there?",
            student_tier="scholar",
            language="en"
        )
        print(f"Gemini OK: {response[:50]}...")
    except Exception as e:
        print(f"Gemini FAILED: {e}")

if __name__ == "__main__":
    asyncio.run(check())
