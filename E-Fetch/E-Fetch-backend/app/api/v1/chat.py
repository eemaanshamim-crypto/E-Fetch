from fastapi import APIRouter, Depends, HTTPException, status
from openai import OpenAIError
from sqlalchemy.orm import Session

from app.crud import chatbot as crud_chatbot
from app.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat import answer_visitor_question
from app.config import settings
from app.services.llm import llm_is_configured
from app.services.exceptions import (
    ChatNotReadyError,
    LLMConfigurationError,
    NoContextError,
)

router = APIRouter(tags=["chat"])


@router.post("/chatbots/{chatbot_id}/chat", response_model=ChatResponse)
def chat_with_bot(
    chatbot_id: str,
    body: ChatRequest,
    db: Session = Depends(get_db),
):
    if not llm_is_configured():
        provider = settings.llm_provider.lower()
        detail = (
            "Groq API key not configured"
            if provider == "groq"
            else "OpenAI API key not configured"
        )
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=detail,
        )

    chatbot = crud_chatbot.get_chatbot(db, chatbot_id)
    if chatbot is None:
        raise HTTPException(status_code=404, detail="Chatbot not found")

    try:
        return answer_visitor_question(db, chatbot, body.message)
    except ChatNotReadyError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except NoContextError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except LLMConfigurationError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except OpenAIError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"LLM request failed: {exc}",
        ) from exc
