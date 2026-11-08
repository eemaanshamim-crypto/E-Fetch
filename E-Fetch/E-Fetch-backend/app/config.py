from typing import Annotated

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./efetch.db"
    api_v1_prefix: str = "/api/v1"
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:3000"]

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
    groq_chat_model: str = "llama-3.3-70b-versatile"
    rag_top_k: int = 4
    rag_min_score: float | None = None
    chat_max_tokens: int = 512
    chat_temperature: float = 0.2

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value


settings = Settings()
