from typing import Annotated
from urllib.parse import urlparse

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./efetch.db"
    api_v1_prefix: str = "/api/v1"
    cors_origins: Annotated[list[str], NoDecode] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://eemaanshamim-crypto.github.io",
    ]
    # Optional regex; defaults to GitHub Pages dashboard origin if env unset.
    cors_origin_regex: str | None = None

    chroma_persist_dir: str = "./chroma_data"
    embedding_provider: str = "chromadb"
    openai_api_key: str | None = None
    openai_embedding_model: str = "text-embedding-3-small"
    scrape_timeout_seconds: float = 15.0
    scrape_max_bytes: int = 2_000_000
    chunk_size: int = 1000
    chunk_overlap: int = 150
    auto_ingest_on_create: bool = False

    llm_provider: str = "openai"
    openai_chat_model: str = "gpt-4o-mini"
    groq_api_key: str | None = None
    groq_chat_model: str = "openai/gpt-oss-20b"
    rag_top_k: int = 4
    rag_min_score: float | None = None
    chat_max_tokens: int = 512
    chat_temperature: float = 0.2

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @staticmethod
    def _normalize_cors_origin(origin: str) -> str:
        """CORS Origin is scheme + host (+ port) only — no path (e.g. no /E-Fetch)."""
        origin = origin.strip()
        if not origin:
            return origin
        parsed = urlparse(origin)
        if parsed.scheme and parsed.netloc:
            return f"{parsed.scheme}://{parsed.netloc}"
        return origin.rstrip("/")

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            raw = [origin.strip() for origin in value.split(",") if origin.strip()]
            return [cls._normalize_cors_origin(origin) for origin in raw]
        if isinstance(value, list):
            return [cls._normalize_cors_origin(str(origin)) for origin in value if str(origin).strip()]
        return value

    @field_validator("cors_origin_regex", mode="before")
    @classmethod
    def parse_cors_origin_regex(cls, value: str | None) -> str | None:
        if value is None:
            return r"https://eemaanshamim-crypto\.github\.io"
        if isinstance(value, str):
            stripped = value.strip()
            if stripped.lower() in {"", "none", "false", "0"}:
                return None
            return stripped
        return value


settings = Settings()
