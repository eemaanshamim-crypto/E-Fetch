def _create_company(client, name: str = "Acme Support") -> str:
    resp = client.post("/api/v1/companies", json={"name": name})
    assert resp.status_code == 201
    return resp.json()["id"]


def test_chatbot_crud(client):
    company_id = _create_company(client)

    create_resp = client.post(
        f"/api/v1/companies/{company_id}/chatbots",
        json={
            "name": "Acme Bot",
            "website_url": "https://acme.example",
            "business_type": "ecommerce",
        },
    )
    assert create_resp.status_code == 201
    chatbot = create_resp.json()
    chatbot_id = chatbot["id"]
    assert chatbot["company_id"] == company_id

    list_resp = client.get(f"/api/v1/companies/{company_id}/chatbots")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    filter_resp = client.get(f"/api/v1/chatbots?company_id={company_id}")
    assert filter_resp.status_code == 200
    assert len(filter_resp.json()) == 1

    patch_resp = client.patch(
        f"/api/v1/chatbots/{chatbot_id}",
        json={"name": "Acme Assistant", "business_type": "saas"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["name"] == "Acme Assistant"
    assert patch_resp.json()["business_type"] == "saas"

    delete_resp = client.delete(f"/api/v1/chatbots/{chatbot_id}")
    assert delete_resp.status_code == 204

    missing_resp = client.get(f"/api/v1/chatbots/{chatbot_id}")
    assert missing_resp.status_code == 404


def test_delete_company_cascades_chatbots(client):
    company_id = _create_company(client)
    client.post(
        f"/api/v1/companies/{company_id}/chatbots",
        json={
            "name": "Bot",
            "website_url": "https://example.com",
            "business_type": "retail",
        },
    )

    delete_resp = client.delete(f"/api/v1/companies/{company_id}")
    assert delete_resp.status_code == 204

    list_resp = client.get(f"/api/v1/chatbots?company_id={company_id}")
    assert list_resp.status_code == 404


def test_create_chatbot_company_not_found(client):
    resp = client.post(
        "/api/v1/companies/missing-company/chatbots",
        json={
            "name": "Bot",
            "website_url": "https://example.com",
            "business_type": "retail",
        },
    )
    assert resp.status_code == 404


def test_chatbot_create_validation(client):
    company_id = _create_company(client)
    resp = client.post(
        f"/api/v1/companies/{company_id}/chatbots",
        json={
            "name": "",
            "website_url": "https://example.com",
            "business_type": "retail",
        },
    )
    assert resp.status_code == 422
