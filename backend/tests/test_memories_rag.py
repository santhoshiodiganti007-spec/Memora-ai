import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.main import app
from backend.app.database.base import Base
from backend.app.database.connection import get_db

SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///./test_memora_full.db"
engine = create_engine(SQLALCHEMY_TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def get_auth_token():
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "RAG Tester",
            "email": "ragtest@example.com",
            "password": "Password123"
        }
    )
    if reg.status_code == 201:
        return reg.json()["access_token"]
    
    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "ragtest@example.com",
            "password": "Password123"
        }
    )
    return login.json()["access_token"]

def test_memories_ingestion_and_rag_explainability():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Create a note memory
    note_resp = client.post(
        "/api/v1/memories/note",
        headers=headers,
        json={
            "title": "Quantum Computing Project Plan",
            "content": "Project Memora AI uses sentence transformers and ChromaDB for vector retrieval."
        }
    )
    assert note_resp.status_code == 201
    memory_data = note_resp.json()
    assert memory_data["title"] == "Quantum Computing Project Plan"

    # 2. Get list of memories
    list_resp = client.get("/api/v1/memories", headers=headers)
    assert list_resp.status_code == 200
    assert len(list_resp.json()) >= 1

    # 3. Perform Semantic Search
    search_resp = client.get("/api/v1/search?q=Sentence+Transformers", headers=headers)
    assert search_resp.status_code == 200
    results = search_resp.json()
    assert len(results) >= 1

    # 4. Perform AI Chat with RAG & Explainability
    chat_resp = client.post(
        "/api/v1/chat",
        headers=headers,
        json={"query": "What vector database does Memora AI use?", "top_k": 3}
    )
    assert chat_resp.status_code == 200
    chat_data = chat_resp.json()
    assert "explainability" in chat_data
    assert chat_data["explainability"]["confidence_score"] >= 0.0
    assert len(chat_data["explainability"]["retrieved_sources"]) >= 1

    # 5. Fetch Knowledge Graph
    graph_resp = client.get("/api/v1/graph", headers=headers)
    assert graph_resp.status_code == 200
    graph_data = graph_resp.json()
    assert "nodes" in graph_data
    assert "edges" in graph_data

    # 6. Fetch Daily Summary
    summary_resp = client.get("/api/v1/summary/daily", headers=headers)
    assert summary_resp.status_code == 200
    assert summary_resp.json()["today_memories_count"] >= 1
