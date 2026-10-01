def test_company_crud(client):
    create_resp = client.post("/api/v1/companies", json={"name": "Acme Support"})
    assert create_resp.status_code == 201
    company = create_resp.json()
    company_id = company["id"]
    assert company["name"] == "Acme Support"

    get_resp = client.get(f"/api/v1/companies/{company_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["id"] == company_id

    list_resp = client.get("/api/v1/companies")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    patch_resp = client.patch(
        f"/api/v1/companies/{company_id}", json={"name": "Acme Corp"}
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["name"] == "Acme Corp"

    delete_resp = client.delete(f"/api/v1/companies/{company_id}")
    assert delete_resp.status_code == 204

    missing_resp = client.get(f"/api/v1/companies/{company_id}")
    assert missing_resp.status_code == 404


def test_company_not_found(client):
    resp = client.get("/api/v1/companies/nonexistent-id")
    assert resp.status_code == 404
    assert resp.json()["detail"] == "Company not found"


def test_company_create_validation(client):
    resp = client.post("/api/v1/companies", json={"name": "   "})
    assert resp.status_code == 422
