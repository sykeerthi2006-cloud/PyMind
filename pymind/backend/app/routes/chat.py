"""Chat endpoint for Python question answering."""

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel, Field

from app.utils.validators import validate_question

router = APIRouter(tags=["Chat"])


class HistoryMessage(BaseModel):
    """Single message in conversation history."""

    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    """Request payload for POST /api/chat."""

    question: str = Field(..., description="Natural-language Python question")
    history: list[HistoryMessage] = Field(default_factory=list, max_length=20)


class ChatResponsePayload(BaseModel):
    """Response payload for POST /api/chat."""

    answer: str
    matched_topic: str | None
    matched_topic_id: str | None
    category: str | None
    confidence: float
    status: str
    suggestions: list[str]


@router.post("/chat", response_model=ChatResponsePayload)
def chat(payload: ChatRequest, request: Request) -> ChatResponsePayload:
    """Answer a Python programming question using the PyMind QA engine."""
    is_valid, cleaned_question, error_msg = validate_question(payload.question)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_msg,
        )

    engine = request.app.state.engine
    history_dicts = [{"role": m.role, "content": m.content} for m in payload.history]
    result = engine.answer(cleaned_question, history=history_dicts)

    return ChatResponsePayload(
        answer=result.answer,
        matched_topic=result.matched_topic,
        matched_topic_id=result.matched_topic_id,
        category=result.category,
        confidence=result.confidence,
        status=result.status,
        suggestions=result.suggestions,
    )
