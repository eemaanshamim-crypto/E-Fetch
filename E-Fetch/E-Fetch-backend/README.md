# E-Fetch Backend

FastAPI service with SQLite for **companies** and **chatbots**, **website ingest** into ChromaDB (Phase 2), and **grounded RAG chat** via OpenAI (Phase 3).

## Setup

```bash
cd E-Fetch/E-Fetch-backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # optional overrides
alembic upgrade head
```

First ingest may download Chroma’s default embedding model (ONNX); allow a minute on cold start.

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
| `CHROMA_PERSIST_DIR` | `./chroma_data` |
| `EMBEDDING_PROVIDER` | `chromadb` (or `openai` + `OPENAI_API_KEY`) |
| `CHUNK_SIZE` / `CHUNK_OVERLAP` | `1000` / `150` |
| `SCRAPE_TIMEOUT_SECONDS` | `15.0` |
| `AUTO_INGEST_ON_CREATE` | `false` |
| `LLM_PROVIDER` | `openai` or `groq` (factory: `app/services/llm/`) |
| `OPENAI_API_KEY` | required when `LLM_PROVIDER=openai` |
| `OPENAI_CHAT_MODEL` | `gpt-4o-mini` |
| `GROQ_API_KEY` | required when `LLM_PROVIDER=groq` |
| `GROQ_CHAT_MODEL` | `openai/gpt-oss-20b` |
| `RAG_TOP_K` | `4` |
| `CHAT_MAX_TOKENS` / `CHAT_TEMPERATURE` | `512` / `0.2` |

## API (v1)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/companies` | Create company (`name` required; optional `phone`, `email`, `address`) |
| GET | `/api/v1/companies` | List companies |
| GET/PATCH/DELETE | `/api/v1/companies/{company_id}` | Company CRUD |
| POST | `/api/v1/companies/{company_id}/chatbots` | Create chatbot |
| GET | `/api/v1/companies/{company_id}/chatbots` | List chatbots for company |
| GET/PATCH/DELETE | `/api/v1/chatbots/{chatbot_id}` | Chatbot CRUD |
| POST | `/api/v1/chatbots/{chatbot_id}/ingest?mode=full\|incremental` | Multi-page crawl → chunk → embed (202) |
| GET | `/api/v1/chatbots/{chatbot_id}/ingest/status` | Ingest status, pages crawled & chunk count |
| POST | `/api/v1/chatbots/{chatbot_id}/chat` | RAG + LLM visitor Q&A (`reply`, `sources`); successful calls are logged to `chat_request_logs` |
| GET | `/api/v1/analytics/overview` | Dashboard aggregates: totals, 30-day series, queries by company, pipeline metrics, recent activity |

`ChatbotRead` includes `ingest_status` (`idle`, `pending`, `running`, `ready`, `failed`), `ingest_error`, `chunk_count`, `pages_crawled`, crawl settings (`crawl_max_pages`, `crawl_max_depth`, `crawl_mode`), `sync_enabled`, `last_ingested_at`.

### Multi-page crawl (Phase 6)

- Discovery: `sitemap.xml` (then child sitemaps) or same-host **link BFS** from `website_url`.
- **Full** ingest replaces the Chroma collection; **incremental** re-fetches discovered URLs and updates only changed pages.
- **APScheduler** runs incremental sync every `SYNC_INTERVAL_DAYS` for chatbots with `sync_enabled` (requires a long-running uvicorn process).

## Ingest smoke test

```bash
# Create company + chatbot, then replace CHATBOT_ID:
curl -s -X POST http://127.0.0.1:8742/api/v1/chatbots/CHATBOT_ID/ingest
curl -s http://127.0.0.1:8742/api/v1/chatbots/CHATBOT_ID/ingest/status
# Poll until ingest_status is "ready" and chunk_count > 0
```

Vectors are stored in one Chroma collection per chatbot: `efetch_bot_{chatbot_id}`.

## Chat smoke test (after ingest is `ready`)

Set chat credentials in `.env` (Groq example):

```env
LLM_PROVIDER=groq
GROQ_API_KEY=gsk_...
GROQ_CHAT_MODEL=openai/gpt-oss-20b
```

OpenAI example: `LLM_PROVIDER=openai` and `OPENAI_API_KEY=sk-...`.

Then:

```bash
curl -s -X POST "http://127.0.0.1:8742/api/v1/chatbots/CHATBOT_ID/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"What is your return policy?"}'
```

Response: `{"reply":"...","sources":[{"chunk_index":0,"source_url":"...","snippet":"..."}]}`.

## Tests

```bash
pytest tests -q
```

## Migrations

```bash
alembic revision --autogenerate -m "description"
alembic upgrade head
```
