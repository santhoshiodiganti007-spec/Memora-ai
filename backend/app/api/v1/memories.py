import os
import shutil
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session

from backend.app.database.connection import get_db
from backend.app.models.user import User
from backend.app.auth.jwt import get_current_user
from backend.app.schemas.memory import MemoryCreateNote, MemoryResponse
from backend.app.services.memory.memory_service import memory_service
from backend.app.services.ocr.ocr_service import ocr_service
from backend.app.services.speech.stt_service import stt_service
from backend.app.utils.config import settings

router = APIRouter(prefix="/memories", tags=["Memories"])

@router.post("/note", response_model=MemoryResponse, status_code=status.HTTP_201_CREATED)
def create_text_note(
    note_in: MemoryCreateNote,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a raw text memory note."""
    memory = memory_service.create_memory(
        db=db,
        user_id=current_user.id,
        title=note_in.title,
        content=note_in.content,
        content_type="note",
        extra_metadata=note_in.extra_metadata
    )
    return memory

@router.post("/upload", response_model=MemoryResponse, status_code=status.HTTP_201_CREATED)
async def upload_file_memory(
    title: str = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload document, image (OCR processed), or audio file (STT processed)."""
    upload_dir = settings.UPLOAD_DIR
    os.makedirs(upload_dir, exist_ok=True)

    file_ext = os.path.splitext(file.filename)[1].lower()
    saved_filename = f"user_{current_user.id}_{file.filename}"
    file_path = os.path.join(upload_dir, saved_filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(file_path)
    content_text = ""
    content_type = "document"

    # Determine processing pipeline by file type
    if file_ext in [".png", ".jpg", ".jpeg", ".bmp", ".webp"]:
        content_type = "image"
        content_text = ocr_service.extract_text_from_image(file_path)
    elif file_ext in [".wav", ".mp3", ".m4a", ".ogg"]:
        content_type = "audio"
        content_text = stt_service.transcribe_audio(file_path)
    elif file_ext == ".pdf":
        content_type = "pdf"
        try:
            from pypdf import PdfReader
            reader = PdfReader(file_path)
            pages_text = [page.extract_text() for page in reader.pages if page.extract_text()]
            content_text = "\n".join(pages_text) if pages_text else f"PDF File uploaded: {file.filename}"
        except Exception:
            content_text = f"PDF Document: {file.filename} (Binary document uploaded)"
    else:
        content_type = "document"
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                content_text = f.read()
        except Exception:
            content_text = f"Uploaded document file: {file.filename}"

    if not content_text.strip():
        content_text = f"Uploaded {content_type} document: {file.filename}"

    memory = memory_service.create_memory(
        db=db,
        user_id=current_user.id,
        title=title,
        content=content_text,
        content_type=content_type,
        file_path=file_path,
        file_name=file.filename,
        file_size=file_size,
        extra_metadata={"original_filename": file.filename, "file_ext": file_ext}
    )
    return memory

@router.get("", response_model=List[MemoryResponse])
def get_memories(
    skip: int = 0,
    limit: int = 50,
    content_type: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve all personal memories for authenticated user."""
    return memory_service.get_user_memories(
        db=db,
        user_id=current_user.id,
        skip=skip,
        limit=limit,
        content_type=content_type
    )

@router.delete("/{memory_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_memory(
    memory_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a memory item and its vector embeddings."""
    success = memory_service.delete_memory(db=db, user_id=current_user.id, memory_id=memory_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")
    return None
