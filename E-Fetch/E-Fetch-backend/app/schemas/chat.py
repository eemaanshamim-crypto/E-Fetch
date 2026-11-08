from pydantic import BaseModel, Field, field_validator


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)

    @field_validator("message")
    @classmethod
    def strip_message(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("message must not be empty")
        return stripped


class ChatSource(BaseModel):
    chunk_index: int
    source_url: str
    snippet: str


class ChatResponse(BaseModel):
    reply: str
    sources: list[ChatSource]
