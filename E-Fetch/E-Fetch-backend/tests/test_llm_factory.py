from unittest.mock import patch

import pytest

from app.services.exceptions import LLMConfigurationError
from app.services.llm import (
    GroqChatProvider,
    OpenAIChatProvider,
    get_chat_client,
    llm_is_configured,
    registered_llm_providers,
)


def test_registered_providers():
    assert "openai" in registered_llm_providers()
    assert "groq" in registered_llm_providers()


def test_factory_returns_groq_provider(monkeypatch):
    monkeypatch.setattr("app.config.settings.llm_provider", "groq")
    monkeypatch.setattr("app.config.settings.groq_api_key", "gsk_test")
    with patch.object(GroqChatProvider, "__init__", return_value=None) as mock_init:
        client = get_chat_client()
        assert isinstance(client, GroqChatProvider)
        mock_init.assert_called_once()


def test_factory_returns_openai_provider(monkeypatch):
    monkeypatch.setattr("app.config.settings.llm_provider", "openai")
    monkeypatch.setattr("app.config.settings.openai_api_key", "sk-test")
    with patch.object(OpenAIChatProvider, "__init__", return_value=None) as mock_init:
        client = get_chat_client()
        assert isinstance(client, OpenAIChatProvider)
        mock_init.assert_called_once()


def test_factory_unknown_provider(monkeypatch):
    monkeypatch.setattr("app.config.settings.llm_provider", "unknown")
    with pytest.raises(LLMConfigurationError, match="Unsupported"):
        get_chat_client()


def test_groq_provider_uses_groq_endpoint(monkeypatch):
    monkeypatch.setattr("app.config.settings.groq_api_key", "gsk_test")
    monkeypatch.setattr("app.config.settings.groq_chat_model", "llama-3.3-70b-versatile")
    with patch("app.services.llm.base.OpenAI") as mock_openai:
        GroqChatProvider()
        mock_openai.assert_called_once_with(
            api_key="gsk_test",
            base_url="https://api.groq.com/openai/v1",
        )


def test_llm_is_configured_respects_provider(monkeypatch):
    monkeypatch.setattr("app.config.settings.llm_provider", "groq")
    monkeypatch.setattr("app.config.settings.groq_api_key", None)
    monkeypatch.setattr("app.config.settings.openai_api_key", "sk-x")
    assert llm_is_configured() is False
    monkeypatch.setattr("app.config.settings.groq_api_key", "gsk_x")
    assert llm_is_configured() is True
