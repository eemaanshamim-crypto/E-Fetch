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
| [`src/assets/logo.png`](src/assets/logo.png) | **Source of truth** — circular mascot with pastel halo |
| [`public/logo.png`](public/logo.png) | Sidebar header + primary public path (`/logo.png`) |
| [`public/efetch-logo.png`](public/efetch-logo.png) | Legacy path (keep in sync with `logo.png`) |
| [`src/app/icon.png`](src/app/icon.png) | Browser tab favicon |

When updating the mark, replace `src/assets/efetch-logo.png` first, then copy to `public/efetch-logo.png`, `public/logo.png`, and `src/app/icon.png`. Components: [`src/components/brand/efetch-logo.tsx`](src/components/brand/efetch-logo.tsx), [`src/components/shared/logo-avatar.tsx`](src/components/shared/logo-avatar.tsx), [`src/components/layout/sidebar-header.tsx`](src/components/layout/sidebar-header.tsx).

## Environment

| Variable | Default |
|----------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | `http://127.0.0.1:8742/api/v1` |
| `NEXT_PUBLIC_API_ORIGIN` | `http://127.0.0.1:8742` (for `GET /health`) |
| `NEXT_PUBLIC_WIDGET_SCRIPT_URL` | `http://127.0.0.1:8742/static/efetch-widget.js` (Embed code dialog) |

If the browser blocks requests, ensure backend `CORS_ORIGINS` includes `http://localhost:3000` (default in backend config).

## Features

- **Overview** (`/`) — pastel iridescent Zenith grid: mascot halo header, KPI sparklines, query/token charts, tenant donut, pipeline goals, tenant table, and activity timeline (backed by `GET /api/v1/analytics/overview` when the backend is migrated)
- **Companies** — list, create, rename, set active filter for chatbots
- **Chatbots** — filtered list, create/edit, ingest trigger, live status polling
- **Test chat** — sheet UI calling `POST /api/v1/chatbots/{id}/chat` with source citations
- **Embed code** — copy script tag for ready chatbots (`E-Fetch-Chatbot` bundle served at `/static/efetch-widget.js`)
