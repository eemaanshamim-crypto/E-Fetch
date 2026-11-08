from collections.abc import Callable

from app.config import settings
from app.services.exceptions import LLMConfigurationError
from app.services.llm.base import ChatLLMProvider
from app.services.llm.groq_provider import GroqChatProvider
from app.services.llm.openai_provider import OpenAIChatProvider

ProviderFactory = Callable[[], ChatLLMProvider]

_REGISTRY: dict[str, ProviderFactory] = {
    "openai": OpenAIChatProvider,
    "groq": GroqChatProvider,
}


def registered_llm_providers() -> tuple[str, ...]:
    return tuple(_REGISTRY.keys())


def llm_is_configured() -> bool:
    provider = settings.llm_provider.lower()
    if provider == "openai":
        return bool(settings.openai_api_key)
    if provider == "groq":
        return bool(settings.groq_api_key)
    return False


def get_chat_client() -> ChatLLMProvider:
    name = settings.llm_provider.lower()
    factory = _REGISTRY.get(name)
    if factory is None:
        supported = ", ".join(sorted(_REGISTRY))
        raise LLMConfigurationError(
            f"Unsupported LLM provider {name!r}. Supported: {supported}"
        )
    return factory()
