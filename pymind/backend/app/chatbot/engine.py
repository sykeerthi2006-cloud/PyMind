"""Context-aware Python Question-Answering engine."""

import re
from dataclasses import dataclass

from app.chatbot.preprocessor import normalize_text, tokenize
from app.chatbot.retriever import RetrievalResult, TfidfRetriever
from app.config import LOW_CONFIDENCE_THRESHOLD, MIN_CONFIDENCE_THRESHOLD
from app.knowledge_base.loader import KnowledgeEntry, load_knowledge_base

GREETING_PATTERNS: tuple[str, ...] = (
    "hi", "hello", "hey", "good morning", "good afternoon", "good evening",
    "who are you", "what can you do", "help me",
)

NON_PYTHON_INDICATORS: frozenset[str] = frozenset({
    "weather", "recipe", "cook", "cooking", "football", "cricket", "movie",
    "movies", "music", "song", "lyrics", "bitcoin", "crypto", "stock",
    "politics", "president", "capital", "geography", "horoscope", "astrology",
    "medical", "doctor", "medicine", "symptom", "homework", "essay",
    "javascript", "react", "java", "c++", "cpp", "rust", "golang", "php",
    "html", "css", "sql", "mongodb", "kubernetes", "docker",
})

PYTHON_ANCHOR_TERMS: frozenset[str] = frozenset({
    "python", "py", "pip", "venv", "list", "tuple", "set", "dictionary", "dict",
    "string", "variable", "variables", "type", "int", "float", "bool",
    "operator", "operators", "if", "elif", "else", "loop", "for", "while",
    "break", "continue", "pass", "function", "def", "lambda", "recursion",
    "oop", "class", "object", "inheritance", "polymorphism", "encapsulation",
    "abstraction", "exception", "try", "except", "finally", "raise", "file",
    "open", "with", "module", "package", "import", "comprehension", "iterator",
    "generator", "yield", "decorator", "library", "libraries", "numpy", "pandas",
    "matplotlib", "machine", "learning", "scikit", "sklearn", "dataframe",
    "array", "plot", "syntax", "indentation", "install", "installation",
})

FOLLOWUP_PRONOUNS: tuple[str, ...] = (
    "it", "this", "that", "they", "them", "its", "example", "more", "detail", "details",
)


@dataclass(frozen=True)
class ChatResponse:
    """Structured response produced by the PyMind QA engine."""

    answer: str
    matched_topic: str | None
    matched_topic_id: str | None
    category: str | None
    confidence: float
    status: str  # "answered" | "low_confidence" | "out_of_scope" | "greeting"
    suggestions: list[str]


class PyMindEngine:
    """Orchestrates query normalization, context resolution, retrieval, and fallback."""

    def __init__(self, entries: list[KnowledgeEntry] | None = None) -> None:
        self.entries = entries if entries is not None else load_knowledge_base()
        self.retriever = TfidfRetriever(self.entries)
        self._entries_by_id = {entry.id: entry for entry in self.entries}

    def _is_greeting(self, normalized_query: str) -> bool:
        words = normalized_query.split()
        if len(words) <= 4 and any(
            normalized_query == pat or normalized_query.startswith(f"{pat} ")
            for pat in GREETING_PATTERNS
        ):
            return True
        return False

    def _is_clearly_non_python(self, normalized_query: str) -> bool:
        tokens = set(normalized_query.split())
        has_non_python = bool(tokens & NON_PYTHON_INDICATORS)
        has_python_anchor = bool(tokens & PYTHON_ANCHOR_TERMS)
        return has_non_python and not has_python_anchor

    def _resolve_context(
        self,
        question: str,
        history: list[dict[str, str]] | None,
    ) -> str:
        """Augment short follow-up questions with the most recent user topic."""
        if not history:
            return question

        tokens = tokenize(question, remove_stopwords=True, stem=False)
        raw_words = set(re.findall(r"\w+", question.lower()))
        is_short_followup = len(tokens) <= 2 or bool(raw_words & set(FOLLOWUP_PRONOUNS))

        if not is_short_followup:
            return question

        # Find the most recent user message in history
        for msg in reversed(history):
            if msg.get("role") == "user" and msg.get("content"):
                prev_q = msg["content"].strip()
                if prev_q and prev_q.lower() != question.lower():
                    return f"{prev_q} {question}"
        return question

    def _build_suggestions(self, result: RetrievalResult | None) -> list[str]:
        """Return follow-up question suggestions related to the matched topic."""
        if result is None:
            return [
                "What is Python?",
                "Explain the difference between a list and a tuple.",
                "What are Python functions?",
            ]
        suggestions: list[str] = []
        for related_id in result.entry.related_topics[:3]:
            rel_entry = self._entries_by_id.get(related_id)
            if rel_entry and rel_entry.sample_questions:
                suggestions.append(rel_entry.sample_questions[0])
        return suggestions

    def answer(
        self,
        question: str,
        history: list[dict[str, str]] | None = None,
    ) -> ChatResponse:
        """Process a user question and return a structured ChatResponse."""
        normalized = normalize_text(question)

        if self._is_greeting(normalized):
            return ChatResponse(
                answer=(
                    "Hello! I'm **PyMind**, your personal Python programming assistant.\n\n"
                    "I answer questions using a structured Python knowledge base covering fundamentals, "
                    "data structures, object-oriented programming, exception and file handling, "
                    "decorators, and libraries like NumPy, Pandas, and Matplotlib.\n\n"
                    "Ask me anything about Python—for example:\n"
                    "- *What is the difference between a list and a tuple?*\n"
                    "- *How do Python decorators work?*\n"
                    "- *Explain exception handling with try and except.*"
                ),
                matched_topic="Welcome & Capabilities",
                matched_topic_id="greeting",
                category="Assistant",
                confidence=1.0,
                status="greeting",
                suggestions=[
                    "What is Python?",
                    "Explain the difference between a list and a tuple.",
                    "What are Python functions?",
                ],
            )

        if self._is_clearly_non_python(normalized):
            return ChatResponse(
                answer=(
                    "I specialize exclusively in **Python programming** and cannot reliably answer "
                    "questions outside that domain.\n\n"
                    "Try asking me about Python syntax, variables, loops, functions, OOP, "
                    "exception handling, file I/O, or data science libraries like NumPy and Pandas."
                ),
                matched_topic=None,
                matched_topic_id=None,
                category=None,
                confidence=0.0,
                status="out_of_scope",
                suggestions=[
                    "What is Python?",
                    "Explain object-oriented programming.",
                    "What is NumPy used for?",
                ],
            )

        contextual_query = self._resolve_context(question, history)
        results = self.retriever.search(contextual_query, top_k=3)

        # Fallback to raw query if context-augmented query scored poorly
        if contextual_query != question:
            raw_results = self.retriever.search(question, top_k=3)
            if raw_results and (not results or raw_results[0].score > results[0].score):
                results = raw_results

        if not results or results[0].score < MIN_CONFIDENCE_THRESHOLD:
            return ChatResponse(
                answer=(
                    "I'm not sure I found an exact match for that in my Python knowledge base.\n\n"
                    "PyMind currently specializes in core **Python programming** topics (syntax, data "
                    "structures, OOP, exceptions, file handling, comprehensions, decorators, NumPy, "
                    "Pandas, Matplotlib, and ML basics).\n\n"
                    "Could you **rephrase your question** or include a specific Python concept?"
                ),
                matched_topic=None,
                matched_topic_id=None,
                category=None,
                confidence=results[0].score if results else 0.0,
                status="out_of_scope",
                suggestions=[
                    "Explain the difference between a list and a tuple.",
                    "What is exception handling?",
                    "Explain Python decorators.",
                ],
            )

        best = results[0]
        suggestions = self._build_suggestions(best)

        if best.score < LOW_CONFIDENCE_THRESHOLD:
            clarification_note = (
                f"> *Closest match in my Python knowledge base: **{best.entry.title}**. "
                "If this isn't what you meant, please rephrase your question with more detail.*\n\n"
            )
            return ChatResponse(
                answer=clarification_note + best.entry.answer,
                matched_topic=best.entry.title,
                matched_topic_id=best.entry.id,
                category=best.entry.category,
                confidence=best.score,
                status="low_confidence",
                suggestions=suggestions,
            )

        return ChatResponse(
            answer=best.entry.answer,
            matched_topic=best.entry.title,
            matched_topic_id=best.entry.id,
            category=best.entry.category,
            confidence=best.score,
            status="answered",
            suggestions=suggestions,
        )
