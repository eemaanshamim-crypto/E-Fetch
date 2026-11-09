# E-Fetch monorepo layout

- **E-Fetch-backend** — Python FastAPI service
- **E-Fetch-Dashboard** — Business owner dashboard (React)
- **E-Fetch-Chatbot** — Customer-facing embeddable widget (React)

Each folder is an independent project with its own dependencies and README.

## Quick start (backend + dashboard)

**Backend** (from `E-Fetch-backend/`):

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env   # set LLM keys as needed
.venv/bin/alembic upgrade head
.venv/bin/uvicorn app.main:app --reload --host 0.0.0.0 --port 8742
```

**Dashboard** (from `E-Fetch-Dashboard/`):

```bash
cp .env.local.example .env.local
npm install && npm run dev
```

Dashboard: http://localhost:3000 — API docs: http://127.0.0.1:8742/docs

## Quick start (embed widget — Phase 5)

From `E-Fetch-Chatbot/`:

```bash
npm install && npm run build
```

From `E-Fetch-backend/` (with API running on port `8742`), the widget is at `/static/efetch-widget.js`. Use **Embed code** on a ready chatbot in the Dashboard, or see `E-Fetch-Chatbot/demo/embed-test.html`.

## Quick start (multi-page crawl — Phase 6)

Ingest uses sitemap + same-host link discovery (`CRAWL_MAX_PAGES`, `CRAWL_MAX_DEPTH` in backend `.env`). Dashboard: **Full crawl** vs **Sync** (incremental). Enable **Weekly automatic sync** per chatbot for APScheduler jobs while uvicorn is running.
