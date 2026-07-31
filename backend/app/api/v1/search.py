from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.models.user import User
from backend.app.auth.jwt import get_current_user
from backend.app.schemas.memory import MemorySearchResult
from backend.app.services.vector_db.chroma_service import vector_service

router = APIRouter(prefix="/search", tags=["Search"])

@router.get("", response_model=List[MemorySearchResult])
def semantic_search(
    q: str = Query(..., description="Semantic search query string"),
    top_k: int = Query(5, ge=1, le=20),
    current_user: User = Depends(get_current_user)
):
    """Semantic vector search across personal memory store."""
    results = vector_service.query_similar_chunks(
        user_id=current_user.id,
        query=q,
        n_results=top_k
    )

    formatted = []
    for item in results:
        meta = item.get("metadata", {})
        formatted.append(
            MemorySearchResult(
                memory_id=meta.get("memory_id", 0),
                chunk_id=meta.get("chunk_index", 0),
                title=meta.get("title", "Saved Memory"),
                content_snippet=item.get("content", ""),
                content_type=meta.get("content_type", "note"),
                score=item.get("similarity", 0.0),
                created_at=current_user.created_at
            )
        )
    return formatted
