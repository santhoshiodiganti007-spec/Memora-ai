from fastapi import APIRouter
from backend.app.api.v1 import auth, memories, search, chat, graph, summary

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(memories.router)
api_router.include_router(search.router)
api_router.include_router(chat.router)
api_router.include_router(graph.router)
api_router.include_router(summary.router)
