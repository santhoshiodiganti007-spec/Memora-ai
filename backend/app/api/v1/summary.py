from datetime import datetime, timedelta
from typing import Dict, Any, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.models.user import User
from backend.app.models.memory import Memory
from backend.app.auth.jwt import get_current_user

router = APIRouter(prefix="/summary", tags=["Daily Summaries"])

@router.get("/daily", response_model=Dict[str, Any])
def get_daily_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generates synthetic daily summary and activity stats from saved memories."""
    now = datetime.utcnow()
    twenty_four_hours_ago = now - timedelta(hours=24)

    recent_memories = db.query(Memory).filter(
        Memory.user_id == current_user.id,
        Memory.created_at >= twenty_four_hours_ago
    ).all()

    total_memories = db.query(Memory).filter(Memory.user_id == current_user.id).count()

    if not recent_memories:
        summary_text = (
            "No new memories were recorded today. Upload notes, PDFs, audio clips, or images "
            "to keep your personal Memory Operating System updated!"
        )
        key_topics = []
    else:
        titles = [m.title for m in recent_memories]
        summary_text = (
            f"Today you added {len(recent_memories)} new memory record(s): {', '.join(titles[:3])}. "
            f"Your personal database is indexed and available for explainable RAG queries."
        )
        key_topics = list(set([m.content_type for m in recent_memories]))

    return {
        "date": now.strftime("%Y-%m-%d"),
        "total_memories_count": total_memories,
        "today_memories_count": len(recent_memories),
        "summary": summary_text,
        "key_topics": key_topics,
        "recent_titles": [m.title for m in recent_memories[:5]]
    }
