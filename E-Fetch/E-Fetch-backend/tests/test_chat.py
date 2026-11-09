from unittest.mock import MagicMock, patch

from app.services.llm.types import GroundedReplyResult, TokenUsage
from app.services.retriever import RetrievedChunk, RetrievalResult


def _create_ready_chatbot(client):
    company = client.post("/api/v1/companies", json={"name": "Chat Co"}).json()
    return client.post(
        f"/api/v1/companies/{company['id']}/chatbots",
        json={
            "name": "Support Bot",
            "website_url": "https://example.com",
            "business_type": "ecommerce",
        },
    ).json()


def test_chat_happy_path(client, monkeypatch):
    monkeypatch.setattr("app.config.settings.openai_api_key", "test-key")
    chatbot = _create_ready_chatbot(client)
    chatbot_id = chatbot["id"]

    db_bot = MagicMock()
    db_bot.id = chatbot_id
    db_bot.company_id = chatbot["company_id"]
    db_bot.name = "Support Bot"
    db_bot.business_type = "ecommerce"
    db_bot.ingest_status = "ready"
    db_bot.chunk_count = 2

    retrieval = RetrievalResult(
        context_text="[1] (source: https://example.com)\nReturn in 30 days.\n",
        chunks=[
            RetrievedChunk(
                text="Return in 30 days.",
                chunk_index=0,
                source_url="https://example.com",
                distance=0.1,
            )
        ],
    )

    with (
        patch("app.api.v1.chat.crud_chatbot.get_chatbot", return_value=db_bot),
        patch("app.services.chat.RetrieverService") as mock_retriever_cls,
        patch("app.services.chat.get_chat_client") as mock_llm_factory,
    ):
        mock_retriever_cls.return_value.retrieve.return_value = retrieval
        mock_llm_factory.return_value.generate_grounded_reply.return_value = (
            GroundedReplyResult(
                reply="You can return items within 30 days.",
                usage=TokenUsage(total_tokens=10, prompt_tokens=6, completion_tokens=4),
            )
        )
        resp = client.post(
            f"/api/v1/chatbots/{chatbot_id}/chat",
            json={"message": "What is the return policy?"},
        )

    assert resp.status_code == 200
    data = resp.json()
    assert "30 days" in data["reply"]
    assert len(data["sources"]) == 1
    assert data["sources"][0]["chunk_index"] == 0


def test_chat_503_without_api_key(client, monkeypatch):
    monkeypatch.setattr("app.config.settings.llm_provider", "openai")
    monkeypatch.setattr("app.config.settings.openai_api_key", None)
    monkeypatch.setattr("app.config.settings.groq_api_key", None)
    chatbot = _create_ready_chatbot(client)
    resp = client.post(
        f"/api/v1/chatbots/{chatbot['id']}/chat",
        json={"message": "Hello"},
    )
    assert resp.status_code == 503


def test_chat_409_when_not_ingested(client, monkeypatch):
    monkeypatch.setattr("app.config.settings.openai_api_key", "test-key")
    chatbot = _create_ready_chatbot(client)

    db_bot = MagicMock()
    db_bot.ingest_status = "idle"
    db_bot.chunk_count = 0

    with patch("app.api.v1.chat.crud_chatbot.get_chatbot", return_value=db_bot):
        resp = client.post(
            f"/api/v1/chatbots/{chatbot['id']}/chat",
            json={"message": "Hi"},
        )
    assert resp.status_code == 409


def test_chat_404_missing_bot(client, monkeypatch):
    monkeypatch.setattr("app.config.settings.openai_api_key", "test-key")
    resp = client.post(
        "/api/v1/chatbots/not-a-real-id/chat",
        json={"message": "Hi"},
    )
    assert resp.status_code == 404
