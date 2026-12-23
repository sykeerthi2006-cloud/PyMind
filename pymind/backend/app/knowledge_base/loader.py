"""Loader and schema validator for the PyMind Python knowledge base."""

import json
from dataclasses import dataclass, field
from pathlib import Path
from app.config import KNOWLEDGE_BASE_PATH


@dataclass(frozen=True)
class KnowledgeEntry:
    """Single structured topic in the Python knowledge base."""

    id: str
    title: str
    category: str
    keywords: list[str]
    sample_questions: list[str]
    summary: str
    answer: str
    related_topics: list[str] = field(default_factory=list)


def load_knowledge_base(path: Path | None = None) -> list[KnowledgeEntry]:
    """Load and parse the JSON knowledge base into KnowledgeEntry objects."""
    kb_path = path or KNOWLEDGE_BASE_PATH
    if not kb_path.exists():
        raise FileNotFoundError(f"Knowledge base file not found: {kb_path}")

    with kb_path.open("r", encoding="utf-8") as fh:
        raw_data = json.load(fh)

    if not isinstance(raw_data, list):
        raise ValueError("Knowledge base JSON root must be a list of topic objects.")

    entries: list[KnowledgeEntry] = []
    seen_ids: set[str] = set()
    for item in raw_data:
        entry_id = str(item["id"]).strip()
        if entry_id in seen_ids:
            raise ValueError(f"Duplicate knowledge base entry id: {entry_id}")
        seen_ids.add(entry_id)

        entries.append(
            KnowledgeEntry(
                id=entry_id,
                title=str(item["title"]).strip(),
                category=str(item.get("category", "General")).strip(),
                keywords=[str(k).strip() for k in item.get("keywords", [])],
                sample_questions=[str(q).strip() for q in item.get("sample_questions", [])],
                summary=str(item.get("summary", "")).strip(),
                answer=str(item["answer"]).strip(),
                related_topics=[str(r).strip() for r in item.get("related_topics", [])],
            )
        )

    return entries
