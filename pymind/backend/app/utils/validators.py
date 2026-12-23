"""Input validation helpers for chat requests."""

from app.config import MAX_QUESTION_LENGTH


def validate_question(question: str | None) -> tuple[bool, str, str]:
    """Validate and clean a user question.

    Returns:
        Tuple of (is_valid, cleaned_question, error_message).
    """
    if question is None:
        return False, "", "Question field is required."

    cleaned = question.strip()
    if not cleaned:
        return False, "", "Please enter a Python-related question."

    if len(cleaned) > MAX_QUESTION_LENGTH:
        return (
            False,
            "",
            f"Question is too long ({len(cleaned)} characters). Maximum allowed is {MAX_QUESTION_LENGTH}.",
        )

    return True, cleaned, ""
