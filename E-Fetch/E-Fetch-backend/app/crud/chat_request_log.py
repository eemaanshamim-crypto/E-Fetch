from sqlalchemy.orm import Session

from app.models.chat_request_log import ChatRequestLog
from app.services.llm.types import TokenUsage


def create_chat_request_log(
    db: Session,
    *,
    chatbot_id: str,
    company_id: str,
    latency_ms: int,
    usage: TokenUsage,
) -> ChatRequestLog:
    row = ChatRequestLog(
        chatbot_id=chatbot_id,
        company_id=company_id,
        latency_ms=latency_ms,
        total_tokens=usage.total_tokens,
        prompt_tokens=usage.prompt_tokens,
        completion_tokens=usage.completion_tokens,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row
