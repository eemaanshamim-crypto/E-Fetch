# E-Fetch Backend (Phase 1)

FastAPI service with SQLite for **companies** and **chatbots** CRUD.

## Setup

```bash
cd E-Fetch/E-Fetch-backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # optional overrides
alembic upgrade head
```

## Run

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8742
```

- Health: `GET http://127.0.0.1:8742/health`
- OpenAPI: `http://127.0.0.1:8742/docs`

## Environment

| Variable | Default |
|----------|---------|
| `DATABASE_URL` | `sqlite:///./efetch.db` |
| `API_V1_PREFIX` | `/api/v1` |
| `CORS_ORIGINS` | comma-separated origins |

## API (v1)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/companies` | Create company |
| GET | `/api/v1/companies` | List companies (`skip`, `limit`) |
| GET | `/api/v1/companies/{company_id}` | Get company |
| PATCH | `/api/v1/companies/{company_id}` | Update company |
| DELETE | `/api/v1/companies/{company_id}` | Delete company (cascades chatbots) |
| POST | `/api/v1/companies/{company_id}/chatbots` | Create chatbot |
| GET | `/api/v1/companies/{company_id}/chatbots` | List chatbots for company |
| GET | `/api/v1/chatbots` | List all chatbots (`company_id` filter optional) |
| GET | `/api/v1/chatbots/{chatbot_id}` | Get chatbot |
| PATCH | `/api/v1/chatbots/{chatbot_id}` | Update chatbot |
| DELETE | `/api/v1/chatbots/{chatbot_id}` | Delete chatbot |

## Smoke test

```bash
curl -s -X POST http://127.0.0.1:8742/api/v1/companies \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Support"}'

# Replace COMPANY_ID from the response:
curl -s -X POST http://127.0.0.1:8742/api/v1/companies/COMPANY_ID/chatbots \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Bot","website_url":"https://acme.example","business_type":"ecommerce"}'

curl -s "http://127.0.0.1:8742/api/v1/companies/COMPANY_ID/chatbots"
```

## Tests

```bash
pytest tests -q
```

## Migrations

```bash
alembic revision --autogenerate -m "description"
alembic upgrade head
```
