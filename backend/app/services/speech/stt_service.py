import os
from backend.app.utils.logger import logger

class STTService:
    @staticmethod
    def transcribe_audio(audio_path: str) -> str:
        """Converts speech audio file into text transcription."""
        try:
            import speech_recognition as sr
            recognizer = sr.Recognizer()
            with sr.AudioFile(audio_path) as source:
                audio_data = recognizer.record(source)
                text = recognizer.recognize_google(audio_data)
                return text
        except Exception as e:
            logger.warning(f"Audio STT transcription failed ({e}). Returning fallback audio note marker.")
            return "[Audio note recorded: Speech transcript preview context unavailable]"

stt_service = STTService()
