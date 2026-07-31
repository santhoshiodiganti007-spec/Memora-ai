from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.models.user import User
from backend.app.auth.jwt import get_current_user
from backend.app.services.graph.graph_service import graph_service

router = APIRouter(prefix="/graph", tags=["Knowledge Graph"])

@router.get("", response_model=Dict[str, Any])
def get_knowledge_graph(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve user's interactive Knowledge Graph nodes and edges."""
    return graph_service.get_user_graph_data(db=db, user_id=current_user.id)
