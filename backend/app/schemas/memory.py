from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict

class MemoryCreateNote(BaseModel):
    title: str
    content: str
    extra_metadata: Optional[Dict[str, Any]] = {}

class MemoryResponse(BaseModel):
    id: int
    user_id: int
    title: str
    content: str
    content_type: str
    file_path: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[int] = None
    extra_metadata: Optional[Dict[str, Any]] = {}
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class MemorySearchResult(BaseModel):
    memory_id: int
    chunk_id: int
    title: str
    content_snippet: str
    content_type: str
    score: float
    created_at: datetime
