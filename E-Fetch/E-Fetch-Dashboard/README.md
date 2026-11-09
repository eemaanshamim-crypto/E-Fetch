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

## Environment

| Variable | Default |
|----------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | `http://127.0.0.1:8742/api/v1` |
| `NEXT_PUBLIC_API_ORIGIN` | `http://127.0.0.1:8742` (for `GET /health`) |

If the browser blocks requests, ensure backend `CORS_ORIGINS` includes `http://localhost:3000` (default in backend config).

## Theme

UI tokens follow the [Zenith Dashboard](https://zenith-shadcn.dashboardpack.com/dashboard) shadcn template style: achromatic surfaces, dark sidebar in light mode, teal primary, and light/dark toggle in the header.

## Features

- **Companies** — list, create, rename, set active filter for chatbots
- **Chatbots** — filtered list, create/edit, ingest trigger, live status polling
- **Test chat** — sheet UI calling `POST /api/v1/chatbots/{id}/chat` with source citations
