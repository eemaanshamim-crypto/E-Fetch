# E-Fetch

AI-powered customer support chatbot platform.

| Folder | Status |
|--------|--------|
| [E-Fetch/E-Fetch-backend](E-Fetch/E-Fetch-backend/) | **Active** — FastAPI, SQLite, ChromaDB ingest |
| [E-Fetch/E-Fetch-Dashboard](E-Fetch/E-Fetch-Dashboard/) | Planned — React management UI |
| [E-Fetch/E-Fetch-Chatbot](E-Fetch/E-Fetch-Chatbot/) | Planned — embeddable chat widget |

---

## Prerequisites

- **Python 3.12+** (backend)
- **Git**
- Optional: **OpenAI API key** if you set `EMBEDDING_PROVIDER=openai` in `.env`

Node.js will be required later for Dashboard and Chatbot; not needed to run the backend today.

---

## Clone the repository

```bash
git clone https://github.com/eemaanshamim-crypto/E-Fetch.git
cd E-Fetch
```

---

## Run the backend (API)

All commands below are from the **repository root** unless noted.

### 1. Create a virtual environment

```bash
cd E-Fetch/E-Fetch-backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
```

If `python3 -m venv` fails on Linux, install the venv package (e.g. `sudo apt install python3-venv`) and run the commands again.

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure environment (optional)

```bash
cp .env.example .env
```

Edit `.env` if you need custom ports, CORS, Chroma path, or OpenAI embeddings.  
**Do not commit `.env`** — it is listed in `.gitignore`.

### 4. Apply database migrations

```bash
alembic upgrade head
```

This creates/updates the SQLite database (`efetch.db` by default).

### 5. Start the API server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8742
```

Keep this terminal open while developing.

**URLs:**

| Endpoint | URL |
|----------|-----|
| Health check | http://127.0.0.1:8742/health |
| Swagger UI (try the API) | http://127.0.0.1:8742/docs |
| API base | http://127.0.0.1:8742/api/v1 |

If you see **Address already in use** on port 8742:

```bash
kill $(lsof -t -i :8742)    # macOS / Linux
```

Or use another port: `--port 8743`

---

## Quick test (curl)

Run in a **second terminal** (with the venv activated and the server running).

**Create a company:**

```bash
curl -s -X POST http://127.0.0.1:8742/api/v1/companies \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Co"}'
```

Copy the `"id"` field → `COMPANY_ID`.

**Create a chatbot** (use a real public URL; plain URLs only, no Markdown):

```bash
curl -s -X POST "http://127.0.0.1:8742/api/v1/companies/COMPANY_ID/chatbots" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Bot",
    "website_url": "https://example.com",
    "business_type": "demo"
  }'
```

Copy the chatbot `"id"` → `CHATBOT_ID`.

**Ingest website content** (scrape → chunk → embed → ChromaDB):

```bash
curl -s -X POST "http://127.0.0.1:8742/api/v1/chatbots/CHATBOT_ID/ingest"
curl -s "http://127.0.0.1:8742/api/v1/chatbots/CHATBOT_ID/ingest/status"
```

Poll status until `"ingest_status":"ready"` and `"chunk_count"` is greater than 0.  
The first ingest may take a minute while Chroma downloads its default embedding model.

---

## Run automated tests

From `E-Fetch/E-Fetch-backend` with the venv activated:

```bash
pytest tests -q
```

---

## Project layout

```text
E-Fetch/
├── E-Fetch-backend/     # FastAPI app (run instructions above)
├── E-Fetch-Dashboard/   # placeholder
└── E-Fetch-Chatbot/     # placeholder
```

More API and environment details: [E-Fetch/E-Fetch-backend/README.md](E-Fetch/E-Fetch-backend/README.md).

---

## Troubleshooting

| Issue | What to do |
|-------|------------|
| `pip` / `activate` not found after moving folders | Delete `.venv`, recreate with `python3 -m venv .venv`, reinstall requirements |
| `alembic` errors on `CORS_ORIGINS` | Use comma-separated URLs in `.env` (see `.env.example`) or pull latest code |
| Browser `ERR_CONNECTION_REFUSED` on `127.0.0.1:8742` | Ensure `uvicorn` is running; in remote/cloud IDEs use **Ports** / **Preview**, not only your local machine’s browser |
| Ingest `failed` | Check `ingest_error` on `/ingest/status`; try another URL or increase `SCRAPE_TIMEOUT_SECONDS` |
