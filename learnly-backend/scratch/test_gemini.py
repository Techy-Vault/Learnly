import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=api_key)

try:
    model = genai.GenerativeModel('gemini-2.0-flash-001')
    response = model.generate_content("Hello Lumi!")
    print(f"Gemini response: {response.text}")
except Exception as e:
    print(f"Gemini error: {e}")
