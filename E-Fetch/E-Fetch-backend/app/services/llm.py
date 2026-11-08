from openai import OpenAI

from app.config import settings
from app.services.exceptions import LLMConfigurationError

GROQ_BASE_URL = "https://api.groq.com/openai/v1"

SYSTEM_PROMPT_TEMPLATE = """You are a helpful customer support assistant for "{chatbot_name}" ({business_type}).

Rules:
- Answer the visitor's question using ONLY the information between ### Context ### and ### End Context ### in the user message.
- Do not use outside knowledge, assumptions, or guesses.
- If the context does not contain enough information to answer, reply exactly: I don't have that information on the website. Please contact support directly.
- Keep answers concise, friendly, and accurate.
"""


def build_user_message(user_message: str, context: str) -> str:
    return f"""### Context ###
{context}
### End Context ###

Visitor question: {user_message}"""


def llm_is_configured() -> bool:
    provider = settings.llm_provider.lower()
    if provider == "groq":
        return bool(settings.groq_api_key)
    if provider == "openai":
        return bool(settings.openai_api_key)
    return False


class ChatCompletionClient:
    """OpenAI-compatible chat client (OpenAI or Groq)."""

    def __init__(
        self,
        api_key: str | None = None,
        base_url: str | None = None,
        model: str | None = None,
    ) -> None:
        provider = settings.llm_provider.lower()
        if api_key is not None:
            self._model = model or _default_model_for_provider(provider)
            self._client = OpenAI(api_key=api_key, base_url=base_url)
            return

        if provider == "groq":
            key = settings.groq_api_key
            if not key:
                raise LLMConfigurationError("Groq API key not configured")
            self._client = OpenAI(api_key=key, base_url=GROQ_BASE_URL)
            self._model = settings.groq_chat_model
        elif provider == "openai":
            key = settings.openai_api_key
            if not key:
                raise LLMConfigurationError("OpenAI API key not configured")
            self._client = OpenAI(api_key=key)
            self._model = settings.openai_chat_model
        else:
            raise LLMConfigurationError(f"Unsupported LLM provider: {provider}")

    def generate_grounded_reply(
        self,
        *,
        business_type: str,
        chatbot_name: str,
        user_message: str,
        context: str,
    ) -> str:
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
        return (choice.content or "").strip()


def _default_model_for_provider(provider: str) -> str:
    if provider == "groq":
        return settings.groq_chat_model
    return settings.openai_chat_model


def get_chat_client() -> ChatCompletionClient:
    return ChatCompletionClient()


# Backwards compatibility for tests
OpenAIChatClient = ChatCompletionClient
