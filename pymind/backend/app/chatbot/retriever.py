"""Pure-Python TF-IDF + Cosine Similarity + Keyword/Phrase retriever."""

import math
from collections import Counter
from dataclasses import dataclass

from app.chatbot.preprocessor import extract_bigrams, normalize_text, tokenize
from app.knowledge_base.loader import KnowledgeEntry


@dataclass(frozen=True)
class RetrievalResult:
    """Scored candidate returned by the retriever."""

    entry: KnowledgeEntry
    score: float
    tfidf_score: float
    keyword_score: float


class TfidfRetriever:
    """Hybrid TF-IDF cosine similarity and keyword-matching retriever."""

    def __init__(self, entries: list[KnowledgeEntry]) -> None:
        self.entries = entries
        self._doc_vectors: list[dict[str, float]] = []
        self._doc_norms: list[float] = []
        self._idf: dict[str, float] = {}
        self._entry_keywords_norm: list[set[str]] = []
        self._entry_titles_norm: list[str] = []
        self._entry_questions_norm: list[set[str]] = []
        self._build_index()

    def _entry_to_terms(self, entry: KnowledgeEntry) -> list[str]:
        """Build weighted term list for a knowledge base entry."""
        title_tokens = tokenize(entry.title)
        keyword_tokens = tokenize(" ".join(entry.keywords))
        question_tokens = tokenize(" ".join(entry.sample_questions))
        summary_tokens = tokenize(entry.summary)

        # Weight title and keywords higher than body text for sharper topic separation
        weighted_tokens = (
            title_tokens * 4
            + keyword_tokens * 3
            + question_tokens * 2
            + summary_tokens
        )
        bigrams = extract_bigrams(title_tokens) * 3 + extract_bigrams(keyword_tokens) * 2
        return weighted_tokens + bigrams

    def _build_index(self) -> None:
        """Compute IDF weights and normalized TF-IDF vectors for all KB entries."""
        num_docs = len(self.entries)
        if num_docs == 0:
            return

        doc_term_counts: list[Counter[str]] = []
        df: Counter[str] = Counter()

        for entry in self.entries:
            terms = self._entry_to_terms(entry)
            counts = Counter(terms)
            doc_term_counts.append(counts)
            for term in counts:
                df[term] += 1

            self._entry_keywords_norm.append({normalize_text(k) for k in entry.keywords})
            self._entry_titles_norm.append(normalize_text(entry.title))
            self._entry_questions_norm.append({normalize_text(q) for q in entry.sample_questions})

        # Smoothed IDF
        self._idf = {
            term: math.log((1 + num_docs) / (1 + freq)) + 1.0
            for term, freq in df.items()
        }

        for counts in doc_term_counts:
            total_terms = sum(counts.values()) or 1
            vec: dict[str, float] = {}
            sq_sum = 0.0
            for term, count in counts.items():
                tf = 1.0 + math.log(count) if count > 0 else 0.0
                weight = (tf / math.log(1 + total_terms)) * self._idf.get(term, 1.0)
                vec[term] = weight
                sq_sum += weight * weight
            self._doc_vectors.append(vec)
            self._doc_norms.append(math.sqrt(sq_sum) or 1.0)

    def _vectorize_query(self, query: str) -> tuple[dict[str, float], float]:
        """Convert a raw query string into a TF-IDF vector and its L2 norm."""
        tokens = tokenize(query)
        terms = tokens + extract_bigrams(tokens)
        counts = Counter(terms)
        vec: dict[str, float] = {}
        sq_sum = 0.0
        for term, count in counts.items():
            if term not in self._idf:
                continue
            tf = 1.0 + math.log(count)
            weight = tf * self._idf[term]
            vec[term] = weight
            sq_sum += weight * weight
        return vec, (math.sqrt(sq_sum) or 1.0)

    def _compute_keyword_boost(self, normalized_query: str, query_tokens: set[str], idx: int) -> float:
        """Compute exact/phrase keyword and title overlap score in [0, 1]."""
        title_norm = self._entry_titles_norm[idx]
        keywords_norm = self._entry_keywords_norm[idx]
        questions_norm = self._entry_questions_norm[idx]

        boost = 0.0
        if normalized_query in questions_norm:
            boost += 0.6
        if title_norm and title_norm in normalized_query:
            boost += 0.55

        matched_keywords = 0
        for kw in keywords_norm:
            if not kw:
                continue
            if " " in kw and kw in normalized_query:
                matched_keywords += 2
            elif kw in query_tokens:
                matched_keywords += 1

        if keywords_norm:
            denom = min(3, len(keywords_norm))
            boost += min(0.45, (matched_keywords / denom) * 0.45)

        return min(1.0, boost)

    def search(self, query: str, top_k: int = 3) -> list[RetrievalResult]:
        """Rank all KB entries for the query and return the top_k results."""
        if not self.entries:
            return []

        q_vec, q_norm = self._vectorize_query(query)
        normalized_query = normalize_text(query)
        query_tokens = set(normalized_query.split())

        results: list[RetrievalResult] = []
        for idx, entry in enumerate(self.entries):
            doc_vec = self._doc_vectors[idx]
            doc_norm = self._doc_norms[idx]

            dot = sum(weight * doc_vec[term] for term, weight in q_vec.items() if term in doc_vec)
            tfidf_score = dot / (q_norm * doc_norm) if q_vec else 0.0
            keyword_score = self._compute_keyword_boost(normalized_query, query_tokens, idx)

            # Combined weighted score
            combined = (0.68 * tfidf_score) + (0.32 * keyword_score)
            results.append(
                RetrievalResult(
                    entry=entry,
                    score=round(combined, 4),
                    tfidf_score=round(tfidf_score, 4),
                    keyword_score=round(keyword_score, 4),
                )
            )

        results.sort(key=lambda r: r.score, reverse=True)
        return results[:top_k]
