from unittest.mock import MagicMock, patch


def test_ingest_endpoint_202(client):
    company = client.post("/api/v1/companies", json={"name": "Co"}).json()
    chatbot = client.post(
        f"/api/v1/companies/{company['id']}/chatbots",
        json={
            "name": "Bot",
            "website_url": "https://example.com",
            "business_type": "saas",
        },
    ).json()

    with patch("app.api.v1.chatbots.run_ingest_background"):
        resp = client.post(f"/api/v1/chatbots/{chatbot['id']}/ingest")
    assert resp.status_code == 202
    body = resp.json()
    assert body["status"] == "pending"
    assert body["mode"] == "full"

    status = client.get(f"/api/v1/chatbots/{chatbot['id']}/ingest/status")
    assert status.status_code == 200
    assert status.json()["ingest_status"] == "pending"


def test_ingest_running_returns_409(client):
    company = client.post("/api/v1/companies", json={"name": "Co2"}).json()
    chatbot = client.post(
        f"/api/v1/companies/{company['id']}/chatbots",
        json={
            "name": "Bot",
            "website_url": "https://example.com",
            "business_type": "saas",
        },
    ).json()

    with patch("app.api.v1.chatbots.crud_chatbot.get_chatbot") as mock_get:
        mock_bot = MagicMock()
        mock_bot.ingest_status = "running"
        mock_get.return_value = mock_bot
        resp = client.post(f"/api/v1/chatbots/{chatbot['id']}/ingest")
    assert resp.status_code == 409


def test_ingest_status_transitions(client):
    company = client.post("/api/v1/companies", json={"name": "Co3"}).json()
    create = client.post(
        f"/api/v1/companies/{company['id']}/chatbots",
        json={
            "name": "Bot",
            "website_url": "https://example.com",
            "business_type": "saas",
        },
    )
    chatbot_id = create.json()["id"]

    def fake_background(chatbot_id: str, mode: str = "full") -> None:
        from app.crud import chatbot as crud_chatbot
        from app.database import SessionLocal

        db = SessionLocal()
        try:
            bot = crud_chatbot.get_chatbot(db, chatbot_id)
            if bot:
                bot.ingest_status = "ready"
                bot.chunk_count = 3
                db.commit()
        finally:
            db.close()

    with patch("app.api.v1.chatbots.run_ingest_background", fake_background):
        client.post(f"/api/v1/chatbots/{chatbot_id}/ingest")

    status = client.get(f"/api/v1/chatbots/{chatbot_id}/ingest/status").json()
    assert status["ingest_status"] == "ready"
    assert status["chunk_count"] == 3


def test_ingest_incremental_mode_query(client):
    company = client.post("/api/v1/companies", json={"name": "CoInc"}).json()
    chatbot = client.post(
        f"/api/v1/companies/{company['id']}/chatbots",
        json={
            "name": "Bot",
            "website_url": "https://example.com",
            "business_type": "saas",
        },
    ).json()
    with patch("app.api.v1.chatbots.run_ingest_background"):
        resp = client.post(
            f"/api/v1/chatbots/{chatbot['id']}/ingest?mode=incremental"
        )
    assert resp.status_code == 202
    assert resp.json()["mode"] == "incremental"


def test_delete_chatbot_calls_chroma_delete(client, monkeypatch):
    with patch("app.services.chroma_store.ChromaStore.delete_chatbot_collection") as mock_del:
        company = client.post("/api/v1/companies", json={"name": "Del Co"}).json()
        chatbot = client.post(
            f"/api/v1/companies/{company['id']}/chatbots",
            json={
                "name": "Bot",
                "website_url": "https://example.com",
                "business_type": "retail",
            },
        ).json()
        client.delete(f"/api/v1/chatbots/{chatbot['id']}")
        mock_del.assert_called_once_with(chatbot["id"])
