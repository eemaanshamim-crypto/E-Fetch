"""LLM provider package — switch chat backend via LLM_PROVIDER in .env."""

from app.services.llm.base import ChatLLMProvider, OpenAICompatibleChatProvider
from app.services.llm.factory import (
    get_chat_client,
    llm_is_configured,
    registered_llm_providers,
)
from app.services.llm.groq_provider import GroqChatProvider
from app.services.llm.openai_provider import OpenAIChatProvider
from app.services.llm.prompts import build_user_message

# Backwards-compatible alias used in tests
OpenAIChatClient = OpenAIChatProvider

__all__ = [
    "ChatLLMProvider",
    "OpenAICompatibleChatProvider",
    "OpenAIChatProvider",
    "OpenAIChatClient",
    "GroqChatProvider",
    "get_chat_client",
    "llm_is_configured",
    "registered_llm_providers",
    "build_user_message",
]
