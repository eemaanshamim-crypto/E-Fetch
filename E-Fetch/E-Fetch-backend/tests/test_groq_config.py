from app.services.llm import ChatCompletionClient, llm_is_configured


def test_llm_is_configured_groq(monkeypatch):
    monkeypatch.setattr("app.config.settings.llm_provider", "groq")
    monkeypatch.setattr("app.config.settings.groq_api_key", None)
    assert llm_is_configured() is False
    monkeypatch.setattr("app.config.settings.groq_api_key", "gsk_test")
    assert llm_is_configured() is True


def test_groq_client_uses_groq_base_url(monkeypatch):
    monkeypatch.setattr("app.config.settings.llm_provider", "groq")
    monkeypatch.setattr("app.config.settings.groq_api_key", "gsk_test")
    monkeypatch.setattr("app.config.settings.groq_chat_model", "llama-3.3-70b-versatile")

    from unittest.mock import patch

    with patch("app.services.llm.OpenAI") as mock_openai:
        ChatCompletionClient()
        mock_openai.assert_called_once_with(
            api_key="gsk_test",
            base_url="https://api.groq.com/openai/v1",
        )
