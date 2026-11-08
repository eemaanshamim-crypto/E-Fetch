from app.config import settings
from app.services.exceptions import LLMConfigurationError
from app.services.llm.base import OpenAICompatibleChatProvider

GROQ_BASE_URL = "https://api.groq.com/openai/v1"


class GroqChatProvider(OpenAICompatibleChatProvider):
    def __init__(self, api_key: str | None = None) -> None:
        key = api_key or settings.groq_api_key
        if not key:
            raise LLMConfigurationError("Groq API key not configured")
        super().__init__(
            api_key=key,
            model=settings.groq_chat_model,
            base_url=GROQ_BASE_URL,
        )
