from typing import List, Dict, Any
from backend.app.utils.config import settings
from backend.app.utils.logger import logger
from backend.app.services.vector_db.chroma_service import vector_service
from backend.app.services.explainability.explainer import explainer_service
from backend.app.services.speech.tts_service import tts_service
from backend.app.schemas.chat import ChatResponse

class RAGEngine:
    @staticmethod
    def generate_response(user_id: int, query: str, top_k: int = 4, generate_speech: bool = True) -> ChatResponse:
        """Retrieves relevant memory context, synthesizes answer, and compiles explainability data."""
        # 1. Retrieve vector similarity chunks from ChromaDB
        retrieved_chunks = vector_service.query_similar_chunks(
            user_id=user_id,
            query=query,
            n_results=top_k
        )

        # 2. Build Explainability Metadata
        explainability_meta = explainer_service.generate_explainability_report(
            query=query,
            retrieved_chunks=retrieved_chunks,
            embedding_model_name=settings.EMBEDDING_MODEL
        )

        # 3. Synthesize Answer using Context
        if not retrieved_chunks:
            answer = (
                f"I searched through your personal memory vault for '{query}', but couldn't find any matching documents or notes. "
                f"Try uploading notes, PDFs, or images related to this topic!"
            )
        else:
            # Format context from top sources
            context_blocks = []
            for i, chunk in enumerate(retrieved_chunks[:3], 1):
                title = chunk.get("metadata", {}).get("title", f"Source {i}")
                content = chunk.get("content", "")
                context_blocks.append(f"[{i}] Memory: '{title}'\nContent: {content}")
            
            context_str = "\n\n".join(context_blocks)

            # Synthesize answer (mock or LLM)
            if settings.LLM_PROVIDER == "mock" or not (settings.OPENAI_API_KEY or settings.GEMINI_API_KEY):
                top_title = retrieved_chunks[0].get("metadata", {}).get("title", "your saved note")
                top_snippet = retrieved_chunks[0].get("content", "")[:250]
                answer = (
                    f"Based on your personal memory '{top_title}', here is what I found:\n\n"
                    f"\"{top_snippet}...\"\n\n"
                    f"Key insight: This record matches your query '{query}' with "
                    f"{explainability_meta.confidence_score}% confidence."
                )
            else:
                # LLM Call wrapper placeholder for API integration
                answer = f"Based on your personal memories:\n{context_str}"

        # 4. Optional TTS audio synthesis
        audio_base64 = tts_service.text_to_speech_base64(answer) if generate_speech else None

        return ChatResponse(
            query=query,
            answer=answer,
            explainability=explainability_meta,
            audio_base64=audio_base64
        )

rag_engine = RAGEngine()
