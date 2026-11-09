from typing import Protocol, runtime_checkable

from openai import OpenAI

from app.config import settings
from app.services.llm.prompts import SYSTEM_PROMPT_TEMPLATE, build_user_message
from app.services.llm.types import GroundedReplyResult, TokenUsage


@runtime_checkable
class ChatLLMProvider(Protocol):
    """Contract for grounded visitor Q&A providers (OpenAI, Groq, etc.)."""

    def generate_grounded_reply(
        self,
        *,
        business_type: str,
        chatbot_name: str,
        user_message: str,
        context: str,
    ) -> GroundedReplyResult:
        ...


class OpenAICompatibleChatProvider:
    """
    Shared chat completion logic for APIs that follow the OpenAI SDK shape
    (OpenAI, Groq, and similar hosted endpoints).
    """

    def __init__(
        self,
        *,
        api_key: str,
        model: str,
        base_url: str | None = None,
        client: OpenAI | None = None,
    ) -> None:
        if client is not None:
            self._client = client
        else:
            kwargs: dict = {"api_key": api_key}
            if base_url is not None:
                kwargs["base_url"] = base_url
            self._client = OpenAI(**kwargs)
        self._model = model

    def generate_grounded_reply(
        self,
        *,
        business_type: str,
        chatbot_name: str,
        user_message: str,
        context: str,
    ) -> GroundedReplyResult:
        system = SYSTEM_PROMPT_TEMPLATE.format(
            chatbot_name=chatbot_name,
            business_type=business_type,
        )
        user_content = build_user_message(user_message, context)
        response = self._client.chat.completions.create(
            model=self._model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user_content},
            ],
            max_tokens=settings.chat_max_tokens,
            temperature=settings.chat_temperature,
        )
        choice = response.choices[0].message
        usage = response.usage
        token_usage = TokenUsage(
            total_tokens=usage.total_tokens if usage else None,
            prompt_tokens=usage.prompt_tokens if usage else None,
            completion_tokens=usage.completion_tokens if usage else None,
        )
        return GroundedReplyResult(
            reply=(choice.content or "").strip(),
            usage=token_usage,
        )
