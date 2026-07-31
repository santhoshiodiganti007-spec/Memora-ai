from typing import List, Optional
from pydantic import BaseModel

class SourceCitation(BaseModel):
    memory_id: int
    title: str
    content_chunk: str
    content_type: str
    similarity_score: float
    relevance_reason: str

class ExplainabilityMetadata(BaseModel):
    confidence_score: float  # Percentage (e.g. 88.5)
    confidence_level: str    # High, Medium, Low
    retrieved_sources: List[SourceCitation]
    selection_rationale: str
    query_processed: str
    embeddings_used: str
