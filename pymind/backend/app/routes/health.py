"""Health check endpoint."""

from fastapi import APIRouter, Request
from app.config import APP_NAME, APP_VERSION

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check(request: Request) -> dict[str, object]:
    """Return service health and knowledge base status."""
    engine = request.app.state.engine
    return {
        "status": "ok",
        "app": APP_NAME,
        "version": APP_VERSION,
        "topics_loaded": len(engine.entries),
    }
