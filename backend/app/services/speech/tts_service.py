import io
import base64
from backend.app.utils.logger import logger

class TTSService:
    @staticmethod
    def text_to_speech_base64(text: str) -> str:
        """Converts text into base64 encoded MP3 audio."""
        try:
            from gtts import gTTS
            tts = gTTS(text=text[:500], lang="en")  # Truncate text for fast response
            fp = io.BytesIO()
            tts.write_to_fp(fp)
            fp.seek(0)
            encoded = base64.b64encode(fp.read()).decode("utf-8")
            return f"data:audio/mp3;base64,{encoded}"
        except Exception as e:
            logger.warning(f"Text-to-Speech generation failed ({e}).")
            return ""

tts_service = TTSService()
