from openai import OpenAI

from app.config import settings
from app.services.exceptions import LLMConfigurationError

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


class OpenAIChatClient:
    def __init__(self, api_key: str | None = None) -> None:
        key = api_key or settings.openai_api_key
        if not key:
            raise LLMConfigurationError("OpenAI API key not configured")
        self._client = OpenAI(api_key=key)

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
            model=settings.openai_chat_model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user_content},
            ],
            max_tokens=settings.chat_max_tokens,
            temperature=settings.chat_temperature,
        )
        choice = response.choices[0].message
        return (choice.content or "").strip()


def get_chat_client() -> OpenAIChatClient:
    if settings.llm_provider.lower() != "openai":
        raise LLMConfigurationError(
            f"Unsupported LLM provider: {settings.llm_provider}"
        )
    return OpenAIChatClient()
