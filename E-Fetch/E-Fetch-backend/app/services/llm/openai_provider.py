from app.config import settings
from app.services.exceptions import LLMConfigurationError
from app.services.llm.base import OpenAICompatibleChatProvider


class OpenAIChatProvider(OpenAICompatibleChatProvider):
    def __init__(self, api_key: str | None = None) -> None:
        key = api_key or settings.openai_api_key
        if not key:
            raise LLMConfigurationError("OpenAI API key not configured")
        super().__init__(api_key=key, model=settings.openai_chat_model)
