# E-Fetch

AI-powered customer support chatbot platform.

| Folder | Status |
|--------|--------|
| [E-Fetch/E-Fetch-backend](E-Fetch/E-Fetch-backend/) | **Active** — FastAPI, SQLite, Chroma ingest, RAG chat |
| [E-Fetch/E-Fetch-Dashboard](E-Fetch/E-Fetch-Dashboard/) | Planned — React management UI |
| [E-Fetch/E-Fetch-Chatbot](E-Fetch/E-Fetch-Chatbot/) | Planned — embeddable chat widget |

Phases 1–3 are implemented in **E-Fetch-backend** (CRUD, ingest, grounded chat). See [E-Fetch/E-Fetch-backend/README.md](E-Fetch/E-Fetch-backend/README.md).

**Chat:** set `LLM_PROVIDER` (`groq` or `openai`) and the matching API key in `.env`; chatbot `ingest_status` must be `ready`. Use `POST /api/v1/chatbots/{id}/chat` with `{"message":"..."}`.

---

## Prerequisites

- **Python 3.12+** (backend)
- **Git**
- **Groq** or **OpenAI** API key for chat (`EMBEDDING_PROVIDER=chromadb` needs no OpenAI key for ingest)

Node.js will be required later for Dashboard and Chatbot.

---

## Clone the repository

```bash
git clone https://github.com/eemaanshamim-crypto/E-Fetch.git
cd E-Fetch
```

---

## Run the backend (API)

From the **repository root**:

```bash
cd E-Fetch/E-Fetch-backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --host 0.0.0.0 --port 8742
```

- Health: http://127.0.0.1:8742/health
- Docs: http://127.0.0.1:8742/docs

---

## Quick test (curl)

Create company → chatbot → ingest → poll `/ingest/status` until `ready` → chat:

```bash
curl -s -X POST "http://127.0.0.1:8742/api/v1/chatbots/CHATBOT_ID/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"What does your site offer?"}'
```

---

## Tests

```bash
cd E-Fetch/E-Fetch-backend && pytest tests -q
```

---

## Troubleshooting

| Issue | What to do |
|-------|------------|
| Port 8742 in use | `kill $(lsof -t -i :8742)` or use `--port 8743` |
| Browser connection refused (cloud IDE) | Use Cursor **Ports** / **Preview** |
| Ingest failed | Check `ingest_error` on `/ingest/status` |
| Chat 503 | Set `GROQ_API_KEY` or `OPENAI_API_KEY` per `LLM_PROVIDER` |

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch + PR workflow.
