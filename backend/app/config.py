import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BACKEND_DIR / ".env")


def _resolve_path(value: str) -> Path:
    path = Path(value)
    if not path.is_absolute():
        path = (BACKEND_DIR / path).resolve()
    return path


def _split_origins(value: str) -> list[str]:
    return [origin.strip() for origin in value.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    model_path: Path = field(
        default_factory=lambda: _resolve_path(os.getenv("MODEL_PATH", "../models/model.pkl"))
    )
    vectorizer_path: Path = field(
        default_factory=lambda: _resolve_path(os.getenv("VECTORIZER_PATH", "../models/vectorizer.pkl"))
    )
    max_input_chars: int = field(default_factory=lambda: int(os.getenv("MAX_INPUT_CHARS", "10000")))
    top_words_limit: int = field(default_factory=lambda: int(os.getenv("TOP_WORDS_LIMIT", "5")))
    cors_origins: list[str] = field(
        default_factory=lambda: _split_origins(os.getenv("CORS_ORIGINS", "http://localhost:5173"))
    )
    host: str = field(default_factory=lambda: os.getenv("FLASK_HOST", "127.0.0.1"))
    port: int = field(default_factory=lambda: int(os.getenv("FLASK_PORT", "5001")))
