
import google.generativeai as genai
import os
from app.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)
print("Available models:")
for m in genai.list_models():
    if 'generateContent' in m.supported_generation_methods:
        print(m.name)
