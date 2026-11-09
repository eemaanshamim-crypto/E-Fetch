from sqlalchemy.orm import Session

from app.config import settings
from app.models.chatbot import Chatbot
from app.schemas.chat import ChatResponse, ChatSource
from app.services.exceptions import ChatNotReadyError
from app.services.llm import get_chat_client
from app.services.llm.types import GroundedReplyResult
from app.services.retriever import RetrieverService

SNIPPET_MAX_LEN = 200


def answer_visitor_question(
    _db: Session, chatbot: Chatbot, message: str
) -> tuple[ChatResponse, GroundedReplyResult]:
    if chatbot.ingest_status != "ready" or chatbot.chunk_count <= 0:
        raise ChatNotReadyError(
            "Chatbot knowledge base is not ready. Complete ingest first."
        )

    retrieval = RetrieverService().retrieve(chatbot.id, message, settings.rag_top_k)
    llm_result = get_chat_client().generate_grounded_reply(
        business_type=chatbot.business_type,
        chatbot_name=chatbot.name,
        user_message=message,
        context=retrieval.context_text,
    )

    sources = [
        ChatSource(
            chunk_index=chunk.chunk_index,
            source_url=chunk.source_url,
            snippet=_snippet(chunk.text),
        )
        for chunk in retrieval.chunks
    ]

    response = ChatResponse(reply=llm_result.reply, sources=sources)
    return response, llm_result


def _snippet(text: str) -> str:
    text = text.strip()
    if len(text) <= SNIPPET_MAX_LEN:
        return text
    return text[: SNIPPET_MAX_LEN - 3].rstrip() + "..."
