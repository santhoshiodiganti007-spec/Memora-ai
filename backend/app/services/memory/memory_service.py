import os
import uuid
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session

from backend.app.models.memory import Memory, MemoryChunk
from backend.app.schemas.memory import MemoryResponse
from backend.app.services.vector_db.chroma_service import vector_service
from backend.app.services.graph.graph_service import graph_service
from backend.app.utils.logger import logger

class MemoryService:
    @staticmethod
    def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
        """Splits long text into overlapping chunk snippets."""
        if not text:
            return []
        chunks = []
        start = 0
        text_len = len(text)

        while start < text_len:
            end = min(start + chunk_size, text_len)
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            if end == text_len:
                break
            start += chunk_size - overlap

        return chunks

    @staticmethod
    def create_memory(
        db: Session,
        user_id: int,
        title: str,
        content: str,
        content_type: str = "note",
        file_path: Optional[str] = None,
        file_name: Optional[str] = None,
        file_size: Optional[int] = None,
        extra_metadata: Optional[Dict[str, Any]] = None
    ) -> MemoryResponse:
        """Stores memory record in DB, generates chunks, indexes into ChromaDB & Knowledge Graph."""
        if extra_metadata is None:
            extra_metadata = {}

        # 1. Create SQL Memory Record
        memory = Memory(
            user_id=user_id,
            title=title,
            content=content,
            content_type=content_type,
            file_path=file_path,
            file_name=file_name,
            file_size=file_size,
            extra_metadata=extra_metadata
        )
        db.add(memory)
        db.flush()
        memory_id = memory.id

        # 2. Chunk text content
        raw_chunks = MemoryService.chunk_text(content)
        if not raw_chunks:
            raw_chunks = [f"Memory Title: {title}"]

        chunk_ids = []
        chunk_metadatas = []

        for idx, chunk_text in enumerate(raw_chunks):
            vector_id = f"mem_{memory_id}_chunk_{idx}_{uuid.uuid4().hex[:6]}"
            db_chunk = MemoryChunk(
                memory_id=memory_id,
                user_id=user_id,
                chunk_index=idx,
                content=chunk_text,
                vector_id=vector_id
            )
            db.add(db_chunk)
            
            chunk_ids.append(vector_id)
            chunk_metadatas.append({
                "memory_id": memory_id,
                "user_id": user_id,
                "title": title,
                "content_type": content_type,
                "chunk_index": idx
            })

        db.commit()
        db.refresh(memory)
        
        # Convert to Pydantic schema before subsequent session queries to avoid detachment
        response_schema = MemoryResponse.model_validate(memory)

        # 3. Store vector embeddings in ChromaDB
        vector_service.add_memory_chunks(
            user_id=user_id,
            chunks=raw_chunks,
            ids=chunk_ids,
            metadatas=chunk_metadatas
        )

        # 4. Trigger Knowledge Graph Entity extraction
        graph_service.process_memory_for_graph(
            db=db,
            user_id=user_id,
            memory_id=memory_id,
            title=title,
            content=content
        )

        logger.info(f"Successfully processed and indexed memory_id={memory_id} ('{title}')")
        return response_schema

    @staticmethod
    def get_user_memories(
        db: Session,
        user_id: int,
        skip: int = 0,
        limit: int = 50,
        content_type: Optional[str] = None
    ) -> List[Memory]:
        """Retrieves paginated list of user memories."""
        query = db.query(Memory).filter(Memory.user_id == user_id)
        if content_type:
            query = query.filter(Memory.content_type == content_type)
        return query.order_by(Memory.created_at.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def delete_memory(db: Session, user_id: int, memory_id: int) -> bool:
        """Deletes memory from DB and removes associated vectors from ChromaDB."""
        memory = db.query(Memory).filter(Memory.id == memory_id, Memory.user_id == user_id).first()
        if not memory:
            return False

        # Get chunk vector IDs
        chunks = db.query(MemoryChunk).filter(MemoryChunk.memory_id == memory_id).all()
        vector_ids = [c.vector_id for c in chunks]

        # Delete from ChromaDB
        vector_service.delete_chunks(user_id=user_id, ids=vector_ids)

        # Delete from SQL DB
        db.delete(memory)
        db.commit()
        logger.info(f"Deleted memory_id={memory_id} and {len(vector_ids)} vectors for user_id={user_id}")
        return True

memory_service = MemoryService()
