from datetime import datetime

from pydantic import BaseModel, ConfigDict


class IngestTriggerResponse(BaseModel):
    chatbot_id: str
    status: str


class IngestStatusRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    chatbot_id: str
    ingest_status: str
    ingest_error: str | None
    chunk_count: int
    last_ingested_at: datetime | None
