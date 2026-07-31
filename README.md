# Memora AI – Personal Memory Operating System

Enterprise-grade, privacy-first **Personal Memory Operating System** enabling users to ingest, index, search, visualize, and converse with multi-modal personal data (PDFs, images via OCR, audio clips via STT/TTS, and raw notes) powered by FastAPI, PostgreSQL, ChromaDB, Sentence Transformers, RAG with Transparent Explainability, and an interactive React + Vite + Tailwind CSS frontend.

---

## 🌟 Key Features

1. **Multi-modal Memory Ingestion**:
   - **Text Notes**: Raw text ingestion with automatic overlapping chunk generation.
   - **PDF Documents**: Binary and text extraction indexing.
   - **Images (OCR)**: Tesseract OCR text extraction pipeline.
   - **Audio (STT/TTS)**: Speech-to-Text transcription & Text-to-Speech audio response generation.
2. **Explainable RAG Engine**:
   - Cosine vector similarity calculation with ChromaDB.
   - Dynamic **Confidence Score Meter** (High, Medium, Low ratings).
   - Transparent **Source Citations** detailing exact vector chunk match percentage and human-readable selection rationale.
3. **Interactive Knowledge Graph**:
   - Automated entity & relationship extraction using NetworkX graph topology.
   - Visual entity nodes and relational edges.
4. **Memory Feed & Daily AI Summaries**:
   - Chronological memory timeline with category filters and search.
   - Daily activity stats and synthesized daily summaries.
5. **Production Ready**:
   - Multi-container local orchestration via `docker-compose`.
   - Vercel-ready SPA frontend configuration (`frontend/vercel.json`).
   - Railway / Render-ready backend deployment config (`render.yaml` & `backend/Procfile`).

---

## 📁 Repository Directory Architecture

```text
Memora ai/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── v1/
│   │   │   │   ├── auth.py          # REST API: Register, Login, Current User
│   │   │   │   ├── memories.py      # REST API: Notes & Multi-modal file uploaders
│   │   │   │   ├── search.py        # REST API: Semantic vector search endpoint
│   │   │   │   ├── chat.py          # REST API: AI Chat with RAG & Explainability
│   │   │   │   ├── graph.py         # REST API: Knowledge Graph nodes & edges
│   │   │   │   └── summary.py       # REST API: Daily summaries & statistics
│   │   │   └── router.py            # API Router aggregator
│   │   ├── auth/
│   │   │   ├── jwt.py               # PyJWT token encoding & Bearer dependency
│   │   │   └── security.py          # Bcrypt password hashing & verification
│   │   ├── database/
│   │   │   ├── connection.py        # SQLAlchemy engine (PostgreSQL + SQLite fallback)
│   │   │   └── base.py              # Base declarative metadata aggregator
│   │   ├── models/
│   │   │   ├── user.py              # User SQLAlchemy model
│   │   │   ├── memory.py            # Memory & MemoryChunk SQLAlchemy models
│   │   │   └── graph.py             # KnowledgeGraphNode & KnowledgeGraphEdge models
│   │   ├── schemas/
│   │   │   ├── user.py              # User Pydantic request/response schemas
│   │   │   ├── memory.py            # Memory Pydantic schemas
│   │   │   ├── chat.py              # Chat Request/Response schemas
│   │   │   └── explainability.py    # Explainability Metadata & Citation schemas
│   │   ├── services/
│   │   │   ├── embeddings/
│   │   │   │   └── embedder.py      # SentenceTransformers model wrapper
│   │   │   ├── vector_db/
│   │   │   │   └── chroma_service.py # ChromaDB client with in-memory fallback
│   │   │   ├── ocr/
│   │   │   │   └── ocr_service.py   # Tesseract OCR image text extractor
│   │   │   ├── speech/
│   │   │   │   ├── stt_service.py   # Speech-to-Text audio transcriber
│   │   │   │   └── tts_service.py   # Text-to-Speech audio synthesizer
│   │   │   ├── rag/
│   │   │   │   └── rag_engine.py    # Context assembly & answer synthesizer
│   │   │   ├── explainability/
│   │   │   │   └── explainer.py     # Confidence score & selection rationale engine
│   │   │   ├── graph/
│   │   │   │   └── graph_service.py # NetworkX Entity & relation graph processor
│   │   │   └── memory/
│   │   │       └── memory_service.py # Ingestion & chunking pipeline
│   │   ├── utils/
│   │   │   ├── logger.py            # Custom logging setup
│   │   │   └── config.py            # Pydantic BaseSettings loader
│   │   └── main.py                  # FastAPI lifespan & app setup
│   ├── tests/
│   │   ├── test_auth.py             # Pytest auth suite
│   │   └── test_memories_rag.py     # Pytest full RAG & Memory pipeline suite
│   ├── Dockerfile                   # Production Dockerfile
│   ├── Procfile                     # Railway / Render start command
│   └── requirements.txt             # Backend Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/AuthModal.jsx               # Auth dialog modal
│   │   │   ├── chat/ChatInterface.jsx           # AI Chat UI with voice audio button
│   │   │   ├── chat/ExplainabilityPanel.jsx     # Slide-over RAG Explainability drawer
│   │   │   ├── upload/UploadCenter.jsx          # Notes, PDF, Image OCR & Audio uploader
│   │   │   ├── timeline/MemoryTimeline.jsx      # Chronological memory feed
│   │   │   ├── graph/KnowledgeGraphView.jsx     # Interactive Entity Knowledge Graph
│   │   │   ├── summary/DailySummaryView.jsx     # Daily Insights & Stats Dashboard
│   │   │   ├── Navbar.jsx                       # Top glassmorphic navbar
│   │   │   └── Sidebar.jsx                      # Navigation sidebar
│   │   ├── context/AuthContext.jsx              # React Auth state context
│   │   ├── services/api.js                      # Axios REST API client
│   │   ├── App.jsx                              # Root view switcher layout
│   │   └── index.css                            # Glassmorphism design system & CSS variables
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json                  # Vercel deployment rewrite rules
├── vector_db/                        # ChromaDB persistent storage
├── docker-compose.yml                # Full-stack local docker orchestrator
├── render.yaml                       # Render 1-click deployment blueprint
├── .env.example                      # Template environment variables
└── README.md
```

---

## ⚡ Quick Start (Local Development)

### 1. Backend Setup
```bash
# Navigate to project root
cd "Memora ai"

# Install backend dependencies
python -m pip install -r backend/requirements.txt

# Run pytest unit test suite
python -m pytest backend/tests/

# Start FastAPI Uvicorn Development Server
python -m uvicorn backend.app.main:app --reload --port 8000
```
- Interactive API Documentation: `http://localhost:8000/docs`

### 2. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start Vite Development Server
npm run dev
```
- Web Application: `http://localhost:5173`

---

## 🐳 Docker Deployment

To run PostgreSQL & FastAPI locally in isolated Docker containers:
```bash
docker-compose up --build
```

---

## 🚀 Cloud Production Deployment Guide

### Deploying Frontend to Vercel
1. Import repository to [Vercel](https://vercel.com).
2. Set Root Directory to `frontend`.
3. Framework Preset: **Vite**.
4. Set Environment Variable: `VITE_API_URL=https://your-backend-railway-url.up.railway.app/api/v1`.
5. Deploy!

### Deploying Backend to Render / Railway
1. Create a PostgreSQL service on Render / Railway.
2. Deploy backend service connecting your Git repository.
3. Build Command: `pip install -r backend/requirements.txt`
4. Start Command: `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`
5. Environment Variables:
   - `DATABASE_URL`: Your PostgreSQL Connection String
   - `SECRET_KEY`: Long 32-character random string
   - `EMBEDDING_MODEL`: `all-MiniLM-L6-v2`
