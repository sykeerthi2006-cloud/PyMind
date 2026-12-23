"""Text preprocessing, normalization, and synonym expansion for Python QA."""

import re

STOP_WORDS: frozenset[str] = frozenset({
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
    "in", "on", "at", "to", "for", "of", "with", "by", "from", "as",
    "it", "its", "this", "that", "these", "those", "i", "me", "my", "you",
    "your", "we", "our", "they", "their", "can", "could", "would", "should",
    "do", "does", "did", "have", "has", "had", "will", "shall", "may",
    "what", "which", "who", "whom", "whose", "where", "when", "why", "how",
    "explain", "tell", "give", "show", "describe", "define", "please",
    "about", "mean", "meaning", "example", "examples", "understand", "help",
    "know", "want", "need", "use", "used", "using", "work", "works",
})

# Common Python abbreviations and synonym mappings
SYNONYMS: dict[str, str] = {
    "oop": "object oriented programming",
    "oops": "object oriented programming",
    "func": "function",
    "funcs": "functions",
    "fn": "function",
    "dict": "dictionary",
    "dicts": "dictionaries",
    "str": "string",
    "strs": "strings",
    "int": "integer",
    "ints": "integers",
    "var": "variable",
    "vars": "variables",
    "cond": "conditional",
    "conditionals": "conditional",
    "if else": "conditional statements",
    "try except": "exception handling",
    "exceptions": "exception",
    "error handling": "exception handling",
    "errors": "exception",
    "ml": "machine learning",
    "np": "numpy",
    "pd": "pandas",
    "plt": "matplotlib",
    "df": "dataframe",
    "venv": "virtual environment",
    "pip": "package manager",
    "pkg": "package",
    "pkgs": "packages",
    "comprehension": "list comprehension",
    "comprehensions": "list comprehension",
    "iter": "iterator",
    "gen": "generator",
    "deco": "decorator",
    "decorators": "decorator",
    "diff": "difference",
    "vs": "difference",
    "versus": "difference",
    "compare": "difference",
    "comparison": "difference",
    "install": "installation",
    "setup": "installation",
    "cast": "type conversion",
    "casting": "type conversion",
    "convert": "type conversion",
    "conversion": "type conversion",
}

# Lightweight suffix stemming for common English/Python plurals & verb forms
_SUFFIX_RULES: tuple[tuple[str, str], ...] = (
    ("ies", "y"),
    ("ing", ""),
    ("ed", ""),
    ("es", ""),
    ("s", ""),
)


def _simple_stem(token: str) -> str:
    """Apply conservative stemming without mangling short Python keywords."""
    if len(token) <= 4 or token in {"class", "pass", "less", "numpy", "pandas", "args", "kwargs"}:
        return token
    for suffix, replacement in _SUFFIX_RULES:
        if token.endswith(suffix) and len(token) - len(suffix) >= 3:
            return token[: -len(suffix)] + replacement
    return token


def normalize_text(text: str) -> str:
    """Lowercase, expand common Python synonyms, and strip punctuation."""
    lowered = text.lower().strip()
    # Replace underscores/slashes with spaces so snake_case or try/except tokenize cleanly
    cleaned = re.sub(r"[_/\\-]+", " ", lowered)
    cleaned = re.sub(r"[^\w\s]", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()

    # Expand multi-word phrases first
    for phrase, expansion in SYNONYMS.items():
        if " " in phrase and phrase in cleaned:
            cleaned = re.sub(rf"\b{re.escape(phrase)}\b", expansion, cleaned)

    tokens = cleaned.split()
    expanded_tokens: list[str] = []
    for tok in tokens:
        if tok in SYNONYMS:
            expanded_tokens.extend(SYNONYMS[tok].split())
        else:
            expanded_tokens.append(tok)

    return " ".join(expanded_tokens)


def tokenize(text: str, remove_stopwords: bool = True, stem: bool = True) -> list[str]:
    """Tokenize and optionally remove stopwords and stem tokens."""
    normalized = normalize_text(text)
    tokens = normalized.split()
    result: list[str] = []
    for tok in tokens:
        if remove_stopwords and tok in STOP_WORDS:
            continue
        if stem:
            tok = _simple_stem(tok)
        if tok:
            result.append(tok)
    return result


def extract_bigrams(tokens: list[str]) -> list[str]:
    """Generate adjacent word bigrams for phrase-level matching."""
    return [f"{tokens[i]}_{tokens[i + 1]}" for i in range(len(tokens) - 1)]
