from unittest.mock import MagicMock, patch

from app.services.llm.types import GroundedReplyResult, TokenUsage


def test_analytics_overview_empty(client):
    resp = client.get("/api/v1/analytics/overview")
    assert resp.status_code == 200
    data = resp.json()
    assert data["totals"]["company_count"] == 0
    assert data["totals"]["chat_requests_7d"] == 0
    assert len(data["daily_series"]) == 30


def test_chat_creates_request_log(client, monkeypatch):
    monkeypatch.setattr("app.config.settings.openai_api_key", "test-key")
    company = client.post("/api/v1/companies", json={"name": "Analytics Co"}).json()
    chatbot = client.post(
        f"/api/v1/companies/{company['id']}/chatbots",
        json={
            "name": "Bot",
            "website_url": "https://example.com",
            "business_type": "saas",
        },
    ).json()

    db_bot = MagicMock()
    db_bot.id = chatbot["id"]
    db_bot.company_id = company["id"]
    db_bot.name = "Bot"
    db_bot.business_type = "saas"
    db_bot.ingest_status = "ready"
    db_bot.chunk_count = 1

    with (
        patch("app.api.v1.chat.crud_chatbot.get_chatbot", return_value=db_bot),
        patch("app.services.chat.RetrieverService") as mock_retriever_cls,
        patch("app.services.chat.get_chat_client") as mock_llm_factory,
    ):
        mock_retriever_cls.return_value.retrieve.return_value = MagicMock(
            context_text="ctx",
            chunks=[],
        )
        mock_llm_factory.return_value.generate_grounded_reply.return_value = (
            GroundedReplyResult(
                reply="Hi",
                usage=TokenUsage(total_tokens=5, prompt_tokens=3, completion_tokens=2),
            )
        )
        chat_resp = client.post(
            f"/api/v1/chatbots/{chatbot['id']}/chat",
            json={"message": "Hello"},
        )
    assert chat_resp.status_code == 200

    overview = client.get("/api/v1/analytics/overview").json()
    assert overview["totals"]["company_count"] == 1
    assert overview["totals"]["chat_requests_7d"] == 1
    assert overview["totals"]["chatbot_count"] == 1
