from typing import Optional, List
from pydantic import BaseModel
from backend.app.schemas.explainability import ExplainabilityMetadata

class ChatRequest(BaseModel):
    query: str
    top_k: Optional[int] = 4

class ChatResponse(BaseModel):
    query: str
    answer: str
    explainability: ExplainabilityMetadata
    audio_base64: Optional[str] = None  # Text-to-Speech audio payload if requested
