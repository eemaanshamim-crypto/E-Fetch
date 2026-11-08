# E-Fetch

AI-powered customer support chatbot platform.

All application code lives under [`E-Fetch/`](E-Fetch/):

| Folder | Purpose |
|--------|---------|
| [E-Fetch-backend](E-Fetch/E-Fetch-backend/) | FastAPI API, SQLite, Chroma ingest, RAG chat |
| [E-Fetch-Dashboard](E-Fetch/E-Fetch-Dashboard/) | React management UI (future) |
| [E-Fetch-Chatbot](E-Fetch/E-Fetch-Chatbot/) | Embeddable React chat widget (future) |

Phases 1–3 are implemented in **E-Fetch-backend** (CRUD, ingest, grounded chat). See [E-Fetch/E-Fetch-backend/README.md](E-Fetch/E-Fetch-backend/README.md).

**Chat:** requires `OPENAI_API_KEY` in `.env` and a chatbot with `ingest_status: ready`. Use `POST /api/v1/chatbots/{id}/chat` with body `{"message":"..."}`.
