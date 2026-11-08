class CollectionNotFoundError(Exception):
    """Chroma collection missing for a chatbot."""


class NoContextError(Exception):
    """Query returned no usable chunks."""


class ChatNotReadyError(Exception):
    """Ingest not complete or no chunks stored."""


class LLMConfigurationError(Exception):
    """LLM provider not configured (e.g. missing API key)."""
