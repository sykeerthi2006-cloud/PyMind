"""FastAPI application factory for PyMind."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.chatbot.engine import PyMindEngine
from app.config import APP_NAME, APP_VERSION, CORS_ORIGINS
from app.routes import chat, health, knowledge


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    app = FastAPI(
        title=APP_NAME,
        version=APP_VERSION,
        description="Personal Python Question-Answering Chatbot API powered by TF-IDF retrieval.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.state.engine = PyMindEngine()

    app.include_router(health.router, prefix="/api")
    app.include_router(knowledge.router, prefix="/api")
    app.include_router(chat.router, prefix="/api")

    return app


app = create_app()
