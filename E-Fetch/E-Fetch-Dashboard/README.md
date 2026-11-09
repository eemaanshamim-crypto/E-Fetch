# E-Fetch Dashboard

Management UI for E-Fetch companies and chatbots: create resources, trigger website ingestion, watch ingest status, and test RAG chat against the FastAPI backend.

## Prerequisites

- Node.js 20+
- [E-Fetch-backend](../E-Fetch-backend) running on port **8742** (default)

## Setup

```bash
cd E-Fetch-Dashboard
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Brand assets

| File | Purpose |
|------|---------|
| [`public/efetch-logo.png`](public/efetch-logo.png) | Official dog mark used in the UI (`logo.png` is a duplicate) |
| [`src/app/icon.png`](src/app/icon.png) | Browser tab favicon (Next.js App Router) |

## Brand assets

| File | Purpose |
|------|---------|
| [`public/efetch-logo.png`](public/efetch-logo.png) | Official square logo (primary path for `EFetchLogo*` components) |
| [`public/logo.png`](public/logo.png) | Same asset (alias for docs / external links) |
| [`src/app/icon.png`](src/app/icon.png) | Browser tab favicon (Next.js App Router auto-detects this file) |

To update branding: replace `public/efetch-logo.png` and copy the same file to `src/app/icon.png` (square, ≥256×256 recommended).

## Environment

| Variable | Default |
|----------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | `http://127.0.0.1:8742/api/v1` |
| `NEXT_PUBLIC_API_ORIGIN` | `http://127.0.0.1:8742` (for `GET /health`) |

If the browser blocks requests, ensure backend `CORS_ORIGINS` includes `http://localhost:3000` (default in backend config).

## Features

- **Companies** — list, create, rename, set active filter for chatbots
- **Chatbots** — filtered list, create/edit, ingest trigger, live status polling
- **Test chat** — sheet UI calling `POST /api/v1/chatbots/{id}/chat` with source citations
