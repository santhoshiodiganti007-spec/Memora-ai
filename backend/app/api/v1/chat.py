from fastapi import APIRouter, Depends
from backend.app.models.user import User
from backend.app.auth.jwt import get_current_user
from backend.app.schemas.chat import ChatRequest, ChatResponse
from backend.app.services.rag.rag_engine import rag_engine

router = APIRouter(prefix="/chat", tags=["AI Chat"])

@router.post("", response_model=ChatResponse)
def chat_with_memories(
    request: ChatRequest,
    current_user: User = Depends(get_current_user)
):
    """Conversational AI chat over personal memories with explainability analysis."""
    response = rag_engine.generate_response(
        user_id=current_user.id,
        query=request.query,
        top_k=request.top_k,
        generate_speech=True
    )
    return response
