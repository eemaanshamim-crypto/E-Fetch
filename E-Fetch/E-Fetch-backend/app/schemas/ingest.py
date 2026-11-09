from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

IngestMode = Literal["full", "incremental"]


class IngestTriggerResponse(BaseModel):
    chatbot_id: str
    status: str
    mode: IngestMode


class IngestStatusRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    chatbot_id: str
    ingest_status: str
    ingest_error: str | None
    chunk_count: int
    pages_crawled: int
    ingest_progress_pages: int | None
    last_ingested_at: datetime | None
