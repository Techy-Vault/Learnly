import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Explicitly load .env from the backend root
load_dotenv()

class Settings(BaseSettings):
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_SERVICE_KEY: str = os.getenv("SUPABASE_SERVICE_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    SARVAM_API_KEY: str = os.getenv("SARVAM_API_KEY", "")
    YOUTUBE_API_KEY: str = os.getenv("YOUTUBE_API_KEY", "")
    BEYOND_PRESENCE_AVATAR_ID: str = os.getenv("BEYOND_PRESENCE_AVATAR_ID", "")

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
