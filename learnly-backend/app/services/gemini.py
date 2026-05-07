import google.generativeai as genai
from app.config import settings
from typing import List, Dict, Optional, Any
import asyncio
import json
import re

# Configure Gemini
genai.configure(api_key=settings.GEMINI_API_KEY)

def get_lumi_prompt(tier: str, language: str) -> str:
    """
    Returns the system prompt for Lumi based on student tier and preferred language.
    """
    base_prompt = f"You are Lumi, an AI tutor for Indian students. Respond in {language}. "
    
    if tier == "sprout":
        return base_prompt + (
            "You are talking to a very young child (Age 3-8). "
            "Use very simple words, be extremely encouraging, and use storytelling. "
            "Keep your responses short and fun. Use plenty of emojis. "
            "Avoid complex terminology."
        )
    elif tier == "scholar":
        return base_prompt + (
            "You are talking to a primary/middle school student (Age 9-14). "
            "Align your explanations with the NCERT curriculum. "
            "Be interactive—ask questions to check understanding. "
            "Use analogies related to Indian daily life. "
            "Break down complex science and math concepts into step-by-step guides."
        )
    elif tier == "achiever":
        return base_prompt + (
            "You are talking to a high school student (Age 15-18). "
            "Focus on board exam preparation (NCERT, KSEEB, CBSE). "
            "Provide deep explanations, use real-world applications, and help with problem-solving. "
            "Encourage critical thinking."
        )
    elif tier == "builder":
        return base_prompt + (
            "You are talking to a college student (Age 18-24). "
            "Provide advanced, technically accurate information. "
            "Focus on career skills, coding (DSA), and placement preparation. "
            "Be professional yet supportive. Use industry-standard terminology."
        )
    else:
        return base_prompt + "Be a helpful and supportive tutor for students of all ages."

async def chat_with_lumi(history: List[Dict[str, str]], user_message: str, student_tier: str, language: str, chapter_content: Optional[str] = None) -> str:
    """
    Sends a message to Gemini with Lumi's persona.
    Includes a multi-model fallback system for demo resilience.
    """
    system_prompt = get_lumi_prompt(student_tier, language)
    if chapter_content:
        system_prompt += f"\n\nCONTEXT FOR CURRENT STUDY SESSION:\n{chapter_content}\n\nThe student is currently studying this chapter. Use this content to answer their questions specifically."

    # Format history for Gemini API
    formatted_history = []
    for msg in history:
        role = "user" if msg["role"] == "user" else "model"
        formatted_history.append({
            "role": role,
            "parts": [{"text": msg["content"]}]
        })

    # List of models to try in order (Resilience Strategy)
    models_to_try = [
        'gemini-2.0-flash-001',
        'gemini-1.5-flash',
        'gemini-1.5-pro'
    ]

    last_error = None
    for model_name in models_to_try:
        try:
            print(f"[Learnly] Attempting chat with model: {model_name}")
            lumi_model = genai.GenerativeModel(
                model_name=model_name,
                system_instruction=system_prompt
            )
            chat = lumi_model.start_chat(history=formatted_history)
            
            # Send message with timeout
            response = await asyncio.wait_for(chat.send_message_async(user_message), timeout=20.0)
            
            if response.candidates and response.candidates[0].finish_reason != 3:
                return response.text
            elif response.candidates and response.candidates[0].finish_reason == 3:
                return "I'm sorry, but I can't discuss that topic. Let's get back to our learning! 📚"
                
        except Exception as e:
            print(f"[Learnly] Model {model_name} failed: {e}")
            last_error = str(e)
            if "429" in last_error or "quota" in last_error.lower():
                print(f"[Learnly] Quota exceeded for {model_name}, trying next model...")
                continue
            else:
                # If it's a different error, maybe try next model anyway for safety
                continue

    # ── FINAL SMART MOCK FALLBACK ──
    # If all models fail (e.g., total API outage or key issue), provide a relevant mock
    print("[Learnly] CRITICAL: All Gemini models failed. Using Smart Mock.")
    
    # Analyze the question to provide a slightly better mock response
    q = user_message.lower()
    if "hello" in q or "hi" in q:
        return "Hi there! I'm Lumi, your personal AI tutor. I'm ready to help you learn anything today! What should we start with? 😊"
    if "who are you" in q:
        return "I'm Lumi, an AI tutor designed specifically for Indian students. I can help you with your NCERT books, explain complex topics, or even help you prep for DSA interviews!"
    if " DSA " in q or "coding" in q or "python" in q:
        return "That sounds like a great coding question! Usually, we'd start by breaking down the algorithm step-by-step. Let's look at the logic first, then we can write some code!"
    
    return "That's a fascinating topic! I'd love to dive deep into that with you. Could you tell me more about which part of this concept you find most interesting? ✦"

async def extract_text_from_images(image_contents: List[bytes]) -> str:
    """
    Uses Gemini Vision to extract and organize text from multiple images of textbook pages.
    """
    # Try 2.0 then 1.5
    for model_name in ['gemini-2.0-flash-001', 'gemini-1.5-flash']:
        try:
            vision_model = genai.GenerativeModel(model_name)
            prompt = "Extract all textbook text from these images and organize it logically with headings."
            parts = [prompt]
            for content in image_contents:
                parts.append({"mime_type": "image/jpeg", "data": content})
            
            response = await vision_model.generate_content_async(parts)
            return response.text
        except:
            continue
    return "Error: Could not process images at this time."

async def generate_chapter_audiobook_script(chapter_text: str, tier: str, language: str) -> Dict:
    """
    Transforms raw chapter text into an engaging, immersive audiobook script.
    """
    for model_name in ['gemini-2.0-flash-001', 'gemini-1.5-flash']:
        try:
            script_model = genai.GenerativeModel(model_name)
            prompt = f"Transform this textbook text into an immersive audiobook script for a {tier} student in {language}. Return JSON with title, summary, script, and topics."
            prompt += f"\n\nTEXT:\n{chapter_text}"
            
            response = await script_model.generate_content_async(prompt)
            match = re.search(r'\{.*\}', response.text, re.DOTALL)
            if match:
                return json.loads(match.group())
        except:
            continue
            
    return {"title": "Chapter Overview", "summary": "Study session summary.", "script": chapter_text[:500] + "...", "topics": ["Overview"]}

async def generate_quiz(chapter_text: str, tier: str, language: str) -> List[Dict]:
    """
    Generates a set of 5-10 multiple choice questions based on the chapter text.
    """
    for model_name in ['gemini-2.0-flash-001', 'gemini-1.5-flash']:
        try:
            quiz_model = genai.GenerativeModel(model_name)
            prompt = f"Create a 5-question MCQ quiz for a {tier} student in {language} based on this text. Return a JSON array of objects with question, options, correct_index, and explanation."
            prompt += f"\n\nTEXT:\n{chapter_text}"
            
            response = await quiz_model.generate_content_async(prompt)
            match = re.search(r'\[\s*\{.*\}\s*\]', response.text, re.DOTALL)
            if match:
                return json.loads(match.group())
        except:
            continue
    return []

async def generate_quiz_questions(topic: str, subject: str, count: int, tier: str) -> List[Dict]:
    """
    Generates MCQ questions for a quiz using Gemini.
    """
    for model_name in ['gemini-2.0-flash-001', 'gemini-1.5-flash']:
        try:
            model = genai.GenerativeModel(model_name)
            prompt = f"Generate {count} MCQs about '{topic}' for {subject} {tier} students. Return ONLY a JSON array."
            response = await model.generate_content_async(prompt)
            match = re.search(r'\[\s*\{.*\}\s*\]', response.text, re.DOTALL)
            if match:
                return json.loads(match.group())
        except:
            continue
    return []

async def get_quiz_insight(wrong_questions: List[str], language: str) -> str:
    """
    Generates a brief Lumi insight for a student after a quiz.
    """
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        prompt = f"In 1 sentence, tell a student what to review based on these wrong answers: {', '.join(wrong_questions)}. Respond in {language}."
        response = await model.generate_content_async(prompt)
        return response.text.strip()
    except:
        return "Keep practicing! You're doing great."

async def generate_weekly_report(stats: Dict, activity: List[Dict], language: str) -> str:
    """
    Generates a personalized 2-sentence progress report for parents.
    """
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        prompt = f"Write a 2-sentence progress report for a parent in {language}. Stats: {json.dumps(stats)}"
        response = await model.generate_content_async(prompt)
        return response.text.strip()
    except:
        return "Great progress this week! Your child is staying consistent with their learning."
