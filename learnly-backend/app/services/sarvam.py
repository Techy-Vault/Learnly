"""
Sarvam AI Service  —  Sprint 3
- Text-to-Speech (TTS): bulbul:v1 model
- Speech-to-Text (STT): saarika:v2 model
- Both with graceful offline fallback when API key missing
"""

import base64
import httpx
from typing import Optional
from app.config import settings


# ── Language code map (Learnly → Sarvam BCP-47) ─────────
SARVAM_LANG_MAP: dict[str, str] = {
    "en": "en-IN", "hi": "hi-IN", "bn": "bn-IN",
    "te": "te-IN", "mr": "mr-IN", "ta": "ta-IN",
    "gu": "gu-IN", "kn": "kn-IN", "ml": "ml-IN",
    "pa": "pa-IN", "or": "or-IN", "as": "as-IN",
    # Full name variants
    "English":   "en-IN", "Hindi":   "hi-IN", "Kannada": "kn-IN",
    "Tamil":     "ta-IN", "Telugu":  "te-IN", "Malayalam": "ml-IN",
    "Bengali":   "bn-IN", "Marathi": "mr-IN", "Gujarati": "gu-IN",
}

# ── Speaker defaults per language ────────────────────────
LANG_SPEAKER_MAP: dict[str, str] = {
    "en-IN": "meera",  "hi-IN": "arvind",   "kn-IN": "pavithra",
    "ta-IN": "kalpana", "te-IN": "mimi",    "ml-IN": "sobhana",
    "bn-IN": "arushi",  "mr-IN": "isha",    "gu-IN": "manisha",
}

# ── Chunk size for TTS (Sarvam limit is ~500 chars/req) ──
TTS_CHUNK_CHARS = 450


class SarvamService:
    def __init__(self):
        self.api_key  = settings.SARVAM_API_KEY
        self.tts_url  = "https://api.sarvam.ai/text-to-speech"
        self.stt_url  = "https://api.sarvam.ai/speech-to-text"

    def _has_key(self) -> bool:
        return bool(self.api_key) and self.api_key not in ("", "your_sarvam_api_key_here")

    def _resolve_lang(self, language_code: str) -> str:
        return SARVAM_LANG_MAP.get(language_code, language_code if "-" in language_code else "en-IN")

    # ══════════════════════════════════════════════════════
    # TEXT-TO-SPEECH
    # ══════════════════════════════════════════════════════
    async def generate_speech(
        self,
        text: str,
        language_code: str = "en-IN",
        speaker: Optional[str] = None,
        pace: float = 1.0,
        pitch: int = 0,
    ) -> Optional[bytes]:
        """
        Generate speech audio from text.
        Returns raw bytes (WAV/MP3).
        Automatically chunks long texts.
        """
        if not self._has_key():
            return None

        sarvam_lang = self._resolve_lang(language_code)
        spkr = speaker or LANG_SPEAKER_MAP.get(sarvam_lang, "meera")

        headers = {
            "api-subscription-key": self.api_key,
            "Content-Type": "application/json",
        }

        # Chunk text if too long
        chunks = self._chunk_text(text, TTS_CHUNK_CHARS)
        audio_parts: list[bytes] = []

        async with httpx.AsyncClient(timeout=60.0) as client:
            for chunk in chunks:
                payload = {
                    "inputs": [chunk],
                    "target_language_code": sarvam_lang,
                    "speaker": spkr,
                    "pitch": pitch,
                    "pace": pace,
                    "loudness": 1.5,
                    "speech_sample_rate": 22050,
                    "enable_preprocessing": True,
                    "model": "bulbul:v1",
                }
                try:
                    response = await client.post(self.tts_url, json=payload, headers=headers)
                    if response.status_code == 200:
                        data = response.json()
                        audio_b64 = data.get("audios", [None])[0]
                        if audio_b64:
                            audio_parts.append(base64.b64decode(audio_b64))
                    else:
                        print(f"[Sarvam TTS] Error {response.status_code}: {response.text[:200]}")
                except Exception as e:
                    print(f"[Sarvam TTS] Exception: {e}")

        if not audio_parts:
            return None

        # Concatenate all audio chunks (WAV files)
        # Note: Sarvam returns WAV — we concatenate raw bytes
        # For production, use pydub or ffmpeg for proper merging
        return b"".join(audio_parts)

    # ══════════════════════════════════════════════════════
    # SPEECH-TO-TEXT
    # ══════════════════════════════════════════════════════
    async def transcribe(
        self,
        audio_bytes: bytes,
        language_code: str = "en-IN",
        filename: str = "audio.wav",
        content_type: str = "audio/wav",
        model: str = "saarika:v2",
    ) -> Optional[dict]:
        """
        Transcribe audio bytes via Sarvam STT.
        Returns dict with 'transcript' and 'language_code'.
        """
        if not self._has_key():
            return {
                "transcript": "",
                "language_code": language_code,
                "is_offline_fallback": True,
            }

        sarvam_lang = self._resolve_lang(language_code)
        headers = {"api-subscription-key": self.api_key}

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.stt_url,
                    headers=headers,
                    files={
                        "file": (filename, audio_bytes, content_type),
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
                return {
                    "transcript":     data.get("transcript", ""),
                    "language_code":  data.get("language_code", sarvam_lang),
                    "is_offline_fallback": False,
                }
            else:
                print(f"[Sarvam STT] Error {response.status_code}: {response.text[:200]}")
                return None

        except Exception as e:
            print(f"[Sarvam STT] Exception: {e}")
            return None

    # ── Helpers ─────────────────────────────────────────────
    @staticmethod
    def _chunk_text(text: str, max_chars: int) -> list[str]:
        """Split text at sentence boundaries respecting max_chars."""
        sentences = []
        for part in text.replace("।", ".").split("."):
            part = part.strip()
            if part:
                sentences.append(part + ".")

        chunks: list[str] = []
        current = ""
        for sentence in sentences:
            if len(current) + len(sentence) < max_chars:
                current += " " + sentence
            else:
                if current.strip():
                    chunks.append(current.strip())
                current = sentence

        if current.strip():
            chunks.append(current.strip())

        return chunks or [text[:max_chars]]


# ── Module-level singleton ───────────────────────────────
sarvam = SarvamService()
