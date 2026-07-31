from typing import List, Dict, Any
from backend.app.schemas.explainability import SourceCitation, ExplainabilityMetadata

class ExplainabilityService:
    @staticmethod
    def generate_explainability_report(
        query: str,
        retrieved_chunks: List[Dict[str, Any]],
        embedding_model_name: str
    ) -> ExplainabilityMetadata:
        """Constructs transparent explainability metrics including confidence scores and selection rationale."""
        citations: List[SourceCitation] = []
        scores = []

        for chunk in retrieved_chunks:
            meta = chunk.get("metadata", {})
            similarity = chunk.get("similarity", 0.0)
            scores.append(similarity)

            # Generate individual chunk selection reason
            title = meta.get("title", "Memory Document")
            content_type = meta.get("content_type", "note")
            
            reason = (
                f"Selected '{title}' ({content_type}) due to a vector semantic similarity of "
                f"{similarity * 100:.1f}% matching query keywords and concepts."
            )

            citations.append(
                SourceCitation(
                    memory_id=meta.get("memory_id", 0),
                    title=title,
                    content_chunk=chunk.get("content", ""),
                    content_type=content_type,
                    similarity_score=round(similarity, 4),
                    relevance_reason=reason
                )
            )

        # Calculate overall confidence score
        if not scores:
            avg_score = 0.0
            confidence = 0.0
            confidence_level = "Low"
            rationale = "No relevant personal memories matched the query in the vector store."
        else:
            avg_score = sum(scores) / len(scores)
            max_score = max(scores)
            # Weighted confidence formula combining top match and average relevance
            confidence = round((max_score * 0.7 + avg_score * 0.3) * 100, 1)

            if confidence >= 75.0:
                confidence_level = "High"
            elif confidence >= 45.0:
                confidence_level = "Medium"
            else:
                confidence_level = "Low"

            rationale = (
                f"Retrieved {len(retrieved_chunks)} relevant source(s) from your personal memory database. "
                f"The highest similarity score is {max_score * 100:.1f}%. "
                f"Confidence level rated as '{confidence_level}' based on vector cosine proximity."
            )

        return ExplainabilityMetadata(
            confidence_score=confidence,
            confidence_level=confidence_level,
            retrieved_sources=citations,
            selection_rationale=rationale,
            query_processed=query,
            embeddings_used=embedding_model_name
        )

explainer_service = ExplainabilityService()
