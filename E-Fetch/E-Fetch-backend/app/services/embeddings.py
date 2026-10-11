from chromadb.api.types import EmbeddingFunction, Embeddings
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

from app.config import settings


class OpenAIEmbeddingFunction(EmbeddingFunction):
    def __init__(self, api_key: str, model: str) -> None:
        from openai import OpenAI

        self._client = OpenAI(api_key=api_key)
        self._model = model

    def __call__(self, input: list[str]) -> Embeddings:
        response = self._client.embeddings.create(model=self._model, input=input)
        return [item.embedding for item in response.data]


def get_embedding_function() -> EmbeddingFunction:
    provider = settings.embedding_provider.lower()
    if provider == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is required when EMBEDDING_PROVIDER=openai")
        return OpenAIEmbeddingFunction(
            api_key=settings.openai_api_key,
            model=settings.openai_embedding_model,
        )
    if provider == "chromadb":
        return DefaultEmbeddingFunction()
    raise ValueError(f"Unknown EMBEDDING_PROVIDER: {settings.embedding_provider}")
