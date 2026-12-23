"""Knowledge base inspection endpoint."""

from fastapi import APIRouter, Query, Request

router = APIRouter(tags=["Knowledge Base"])


@router.get("/knowledge-base")
def get_knowledge_base(
    request: Request,
    category: str | None = Query(default=None, description="Filter topics by category"),
) -> dict[str, object]:
    """Return structured metadata for all topics in the Python knowledge base."""
    engine = request.app.state.engine
    entries = engine.entries

    if category:
        cat_lower = category.strip().lower()
        entries = [e for e in entries if e.category.lower() == cat_lower]

    categories = sorted({e.category for e in engine.entries})
    topics = [
        {
            "id": e.id,
            "title": e.title,
            "category": e.category,
            "summary": e.summary,
            "keywords": e.keywords,
            "sample_questions": e.sample_questions,
            "related_topics": e.related_topics,
        }
        for e in entries
    ]

    return {
        "total": len(topics),
        "categories": categories,
        "topics": topics,
    }
