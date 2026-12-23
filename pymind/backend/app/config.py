"""Configuration settings for the PyMind backend."""

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

APP_NAME: str = os.getenv("APP_NAME", "PyMind API")
APP_VERSION: str = os.getenv("APP_VERSION", "1.0.0")
HOST: str = os.getenv("HOST", "127.0.0.1")
PORT: int = int(os.getenv("PORT", "8000"))

_cors_raw = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
CORS_ORIGINS: list[str] = [origin.strip() for origin in _cors_raw.split(",") if origin.strip()]

KNOWLEDGE_BASE_PATH: Path = Path(__file__).resolve().parent / "knowledge_base" / "python_kb.json"

# Retrieval confidence thresholds
MIN_CONFIDENCE_THRESHOLD: float = float(os.getenv("MIN_CONFIDENCE_THRESHOLD", "0.16"))
LOW_CONFIDENCE_THRESHOLD: float = float(os.getenv("LOW_CONFIDENCE_THRESHOLD", "0.28"))
MAX_QUESTION_LENGTH: int = 1000
