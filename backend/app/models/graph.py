from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from backend.app.database.connection import Base

class KnowledgeGraphNode(Base):
    __tablename__ = "kg_nodes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    label = Column(String(255), nullable=False)
    node_type = Column(String(100), default="entity")  # person, concept, location, document, topic
    attributes = Column(JSON, nullable=True, default={})
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<KGNode(id={self.id}, label='{self.label}', type='{self.node_type}')>"

class KnowledgeGraphEdge(Base):
    __tablename__ = "kg_edges"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    source_id = Column(Integer, ForeignKey("kg_nodes.id", ondelete="CASCADE"), nullable=False, index=True)
    target_id = Column(Integer, ForeignKey("kg_nodes.id", ondelete="CASCADE"), nullable=False, index=True)
    relation = Column(String(255), nullable=False)
    weight = Column(Integer, default=1)
    memory_id = Column(Integer, ForeignKey("memories.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<KGEdge(source={self.source_id}, relation='{self.relation}', target={self.target_id})>"
