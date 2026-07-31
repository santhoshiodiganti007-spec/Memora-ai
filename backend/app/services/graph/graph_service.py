import re
import networkx as nx
from typing import List, Dict, Any
from sqlalchemy.orm import Session

from backend.app.models.graph import KnowledgeGraphNode, KnowledgeGraphEdge
from backend.app.utils.logger import logger

class KnowledgeGraphService:
    @staticmethod
    def extract_entities_and_relations(text: str) -> List[Dict[str, str]]:
        """Simple rule-based NLP entity & relationship extractor for memory content."""
        triples = []
        # Basic capitalized words / entity regex extractor
        words = text.split()
        capitalized = [re.sub(r'[^\w\s]', '', w) for w in words if w and w[0].isupper() and len(w) > 2]
        unique_entities = list(set(capitalized))[:6]

        if len(unique_entities) >= 2:
            for i in range(len(unique_entities) - 1):
                triples.append({
                    "source": unique_entities[i],
                    "relation": "associated_with",
                    "target": unique_entities[i + 1]
                })

        return triples

    @staticmethod
    def process_memory_for_graph(db: Session, user_id: int, memory_id: int, title: str, content: str):
        """Indexes memory document into the knowledge graph structure."""
        try:
            # 1. Create primary Document Node
            doc_node = db.query(KnowledgeGraphNode).filter(
                KnowledgeGraphNode.user_id == user_id,
                KnowledgeGraphNode.label == title,
                KnowledgeGraphNode.node_type == "document"
            ).first()

            if not doc_node:
                doc_node = KnowledgeGraphNode(
                    user_id=user_id,
                    label=title,
                    node_type="document",
                    attributes={"memory_id": memory_id}
                )
                db.add(doc_node)
                db.flush()

            # 2. Extract entity triples
            triples = KnowledgeGraphService.extract_entities_and_relations(content)
            for item in triples:
                # Source node
                src_node = db.query(KnowledgeGraphNode).filter(
                    KnowledgeGraphNode.user_id == user_id,
                    KnowledgeGraphNode.label == item["source"]
                ).first()
                if not src_node:
                    src_node = KnowledgeGraphNode(
                        user_id=user_id,
                        label=item["source"],
                        node_type="entity"
                    )
                    db.add(src_node)
                    db.flush()

                # Target node
                tgt_node = db.query(KnowledgeGraphNode).filter(
                    KnowledgeGraphNode.user_id == user_id,
                    KnowledgeGraphNode.label == item["target"]
                ).first()
                if not tgt_node:
                    tgt_node = KnowledgeGraphNode(
                        user_id=user_id,
                        label=item["target"],
                        node_type="entity"
                    )
                    db.add(tgt_node)
                    db.flush()

                # Connect document node to source entity
                edge1 = KnowledgeGraphEdge(
                    user_id=user_id,
                    source_id=doc_node.id,
                    target_id=src_node.id,
                    relation="contains_entity",
                    memory_id=memory_id
                )
                db.add(edge1)

                # Connect source entity to target entity
                edge2 = KnowledgeGraphEdge(
                    user_id=user_id,
                    source_id=src_node.id,
                    target_id=tgt_node.id,
                    relation=item["relation"],
                    memory_id=memory_id
                )
                db.add(edge2)

            db.commit()
            logger.info(f"Knowledge Graph updated with {len(triples)} entity relations for memory_id={memory_id}")
        except Exception as e:
            db.rollback()
            logger.warning(f"Error updating Knowledge Graph for memory_id={memory_id}: {e}")

    @staticmethod
    def get_user_graph_data(db: Session, user_id: int) -> Dict[str, Any]:
        """Returns nodes and edges formatted for D3 / Vis.js frontend visualizer."""
        nodes = db.query(KnowledgeGraphNode).filter(KnowledgeGraphNode.user_id == user_id).all()
        edges = db.query(KnowledgeGraphEdge).filter(KnowledgeGraphEdge.user_id == user_id).all()

        formatted_nodes = [
            {
                "id": str(n.id),
                "label": n.label,
                "type": n.node_type,
                "attributes": n.attributes
            }
            for n in nodes
        ]

        formatted_edges = [
            {
                "id": str(e.id),
                "source": str(e.source_id),
                "target": str(e.target_id),
                "relation": e.relation,
                "weight": e.weight
            }
            for e in edges
        ]

        return {"nodes": formatted_nodes, "edges": formatted_edges}

graph_service = KnowledgeGraphService()
