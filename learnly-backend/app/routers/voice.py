# ══════════════════════════════════════════════════════════
# VOICE ROUTER  —  Sprint 3
# POST /api/v1/voice/stt        — Sarvam Speech-to-Text
# POST /api/v1/voice/tts        — Sarvam Text-to-Speech (re-export)
# POST /api/v1/voice/detect-lang— language auto-detection
# ══════════════════════════════════════════════════════════

import base64
import httpx
from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Optional, List
from app.dependencies import get_current_user
from app.config import settings

router = APIRouter(prefix="/voice", tags=["voice"])

# ── Sarvam language code map ─────────────────────────────
SARVAM_LANG_MAP = {
    "en": "en-IN",
    "hi": "hi-IN",
    "bn": "bn-IN",
    "te": "te-IN",
    "mr": "mr-IN",
    "ta": "ta-IN",
    "gu": "gu-IN",
    "kn": "kn-IN",
    "ml": "ml-IN",
    "pa": "pa-IN",
    "or": "or-IN",
    "as": "as-IN",
    "English": "en-IN",
    "Hindi": "hi-IN",
    "Kannada": "kn-IN",
    "Tamil": "ta-IN",
    "Telugu": "te-IN",
    "Malayalam": "ml-IN",
    "Bengali": "bn-IN",
    "Marathi": "mr-IN",
    "Gujarati": "gu-IN",
}


# ── STT Request ───────────────────────────────────────────
class STTResponse(BaseModel):
    transcript: str
    language_detected: Optional[str] = None
    confidence: Optional[float] = None
    is_offline_fallback: bool = False


@router.post("/stt", response_model=STTResponse)
async def speech_to_text(
    audio: UploadFile = File(...),
    language: Optional[str] = Form(default="en-IN"),
    model: Optional[str] = Form(default="saarika:v2"),
    user=Depends(get_current_user),
):
    """
    Transcribe audio via Sarvam STT.
    Accepts: audio/wav, audio/webm, audio/mp4, audio/ogg.
    Falls back gracefully if Sarvam key is missing.
    """
    audio_bytes = await audio.read()

    if not settings.SARVAM_API_KEY or settings.SARVAM_API_KEY in (
        "",
        "your_sarvam_api_key_here",
    ):
        # ── Offline / No-key fallback ─────────────────────
        return STTResponse(
            transcript="[Voice recognition requires a Sarvam API key. "
                       "Please configure SARVAM_API_KEY in your .env file.]",
            language_detected=language,
            confidence=None,
            is_offline_fallback=True,
        )

    sarvam_lang = SARVAM_LANG_MAP.get(language or "en", "en-IN")

    # Sarvam Speech API endpoint
    stt_url = "https://api.sarvam.ai/speech-to-text"
    headers = {"api-subscription-key": settings.SARVAM_API_KEY}

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                stt_url,
                headers=headers,
                files={
                    "file": (audio.filename or "audio.wav", audio_bytes, audio.content_type or "audio/wav"),
                },
                data={
                    "language_code": sarvam_lang,
                    "model": model,
                    "with_timestamps": "false",
                    "with_disfluencies": "false",
                },
            )

        if response.status_code == 200:
            data = response.json()
            transcript = data.get("transcript", "")
            lang_code = data.get("language_code", sarvam_lang)
            return STTResponse(
                transcript=transcript,
                language_detected=lang_code,
                confidence=None,
                is_offline_fallback=False,
            )
        else:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Sarvam STT error: {response.text[:300]}",
            )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"STT service error: {str(e)}")


# ── TTS Endpoint (re-uses SarvamService) ─────────────────
class TTSRequest(BaseModel):
    text: str
    language: Optional[str] = "en-IN"
    speaker: Optional[str] = "meera"
    pace: Optional[float] = 1.0
    pitch: Optional[int] = 0


@router.post("/tts")
async def text_to_speech(
    request: TTSRequest,
    user=Depends(get_current_user),
):
    """
    Generate speech using Sarvam TTS.
    Returns audio/mpeg bytes. Client plays via AudioContext or <audio>.
    """
    from app.services.sarvam import sarvam

    audio_bytes = await sarvam.generate_speech(
        text=request.text,
        language_code=request.language or "en-IN",
        speaker=request.speaker or "meera",
    )

    if not audio_bytes:
        raise HTTPException(
            status_code=503,
            detail="TTS generation failed. Check SARVAM_API_KEY or try again.",
        )

    return Response(
        content=audio_bytes,
        media_type="audio/mpeg",
        headers={
            "Cache-Control": "no-cache",
            "Content-Disposition": "inline; filename=lumi-speech.mp3",
        },
    )


# ── Language Detection ────────────────────────────────────
class LangDetectRequest(BaseModel):
    text: str


class LangDetectResponse(BaseModel):
    language_code: str
    language_name: str
    confidence: float


LANG_NAMES = {
    "en-IN": "English", "hi-IN": "Hindi", "kn-IN": "Kannada",
    "ta-IN": "Tamil", "te-IN": "Telugu", "ml-IN": "Malayalam",
    "bn-IN": "Bengali", "mr-IN": "Marathi", "gu-IN": "Gujarati",
    "pa-IN": "Punjabi", "or-IN": "Odia",
}


@router.post("/detect-language", response_model=LangDetectResponse)
async def detect_language(
    request: LangDetectRequest,
    user=Depends(get_current_user),
):
    """
    Detect language of text using Sarvam translate API.
    Falls back to English if service unavailable.
    """
    if not settings.SARVAM_API_KEY or settings.SARVAM_API_KEY in ("", "your_sarvam_api_key_here"):
        return LangDetectResponse(
            language_code="en-IN",
            language_name="English",
            confidence=0.5,
        )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                "https://api.sarvam.ai/text-to-text/translate",
                headers={
                    "api-subscription-key": settings.SARVAM_API_KEY,
                    "Content-Type": "application/json",
                },
                json={
                    "input": request.text[:200],
                    "source_language_code": "auto",
                    "target_language_code": "en-IN",
                },
            )
        if response.status_code == 200:
            data = response.json()
            detected = data.get("source_language_code", "en-IN")
            return LangDetectResponse(
                language_code=detected,
                language_name=LANG_NAMES.get(detected, "Unknown"),
                confidence=0.9,
            )
    except Exception:
        pass

    return LangDetectResponse(
        language_code="en-IN",
        language_name="English",
        confidence=0.5,
    )
