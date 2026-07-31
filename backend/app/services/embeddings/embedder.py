from typing import List
from backend.app.utils.config import settings
from backend.app.utils.logger import logger

_model = None

def get_embedding_model():
    """Lazy loader for SentenceTransformer model."""
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            logger.info(f"Loading SentenceTransformer model '{settings.EMBEDDING_MODEL}'...")
            _model = SentenceTransformer(settings.EMBEDDING_MODEL)
            logger.info("SentenceTransformer loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load SentenceTransformer ({e}). Using fallback dummy embedding provider.")
            _model = "FALLBACK"
    return _model

class EmbedderService:
    @staticmethod
    def generate_embedding(text: str) -> List[float]:
        """Generates a normalized float vector embedding for the input text."""
        model = get_embedding_model()
        if model == "FALLBACK" or model is None:
            # Deterministic pseudo-random 384-dimensional vector fallback for offline testing
            import hashlib
            hash_bytes = hashlib.sha256(text.encode('utf-8')).digest()
            vector = [(b / 255.0) - 0.5 for b in (hash_bytes * 12)[:384]]
            return vector
        
        embedding = model.encode(text, normalize_embeddings=True)
        return embedding.tolist()

    @staticmethod
    def generate_embeddings_batch(texts: List[str]) -> List[List[float]]:
        """Batch embedding generation for multiple text snippets."""
        return [EmbedderService.generate_embedding(t) for t in texts]
