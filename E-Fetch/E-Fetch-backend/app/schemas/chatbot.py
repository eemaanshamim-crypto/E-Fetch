from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator

CrawlMode = Literal["sitemap_only", "links_only", "sitemap_then_links"]


class ChatbotCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    website_url: HttpUrl
    business_type: str = Field(min_length=1, max_length=128)
    crawl_max_pages: int | None = Field(default=None, ge=1, le=500)
    crawl_max_depth: int | None = Field(default=None, ge=0, le=10)
    crawl_mode: CrawlMode | None = None
    sync_enabled: bool | None = None

    @field_validator("name", "business_type")
    @classmethod
    def strip_text(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("field must not be empty")
        return stripped


class ChatbotUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    website_url: HttpUrl | None = None
    business_type: str | None = Field(default=None, min_length=1, max_length=128)
    crawl_max_pages: int | None = Field(default=None, ge=1, le=500)
    crawl_max_depth: int | None = Field(default=None, ge=0, le=10)
    crawl_mode: CrawlMode | None = None
    sync_enabled: bool | None = None

    @field_validator("name", "business_type")
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        if not stripped:
            raise ValueError("field must not be empty")
        return stripped


class ChatbotRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    company_id: str
    name: str
    website_url: str
    business_type: str
    ingest_status: str
    ingest_error: str | None
    chunk_count: int
    pages_crawled: int
    crawl_max_pages: int | None
    crawl_max_depth: int | None
    crawl_mode: str | None
    sync_enabled: bool
    last_sync_scheduled_at: datetime | None
    ingest_progress_pages: int | None
    last_ingested_at: datetime | None
    created_at: datetime
    updated_at: datetime
